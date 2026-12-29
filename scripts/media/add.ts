/**
 * Process a media file and upload it to the brawndo-media bucket.
 *
 *   pnpm media:add <file> <key> [--loop] [--captions file.vtt] [--no-upload]
 *
 *   pnpm media:add ~/Exports/acme-hero.png work/acme/hero
 *   pnpm media:add ~/Exports/intro.mov intro
 *   pnpm media:add ~/Exports/tile-03.mov highlights/tile-03 --loop
 *
 * Images  -> AVIF + WebP at several widths, plus a tiny blurred placeholder.
 * Films   -> HLS ladder (1080/720/480), 1080p MP4 fallback, poster.
 * Loops   -> 720p muted MP4, poster.
 *
 * Every file name carries a content hash, is uploaded with an immutable cache
 * header, and is recorded in media/manifest.json, which the site reads at build.
 * --no-upload only encodes: files stay in media/_work and the manifest is unchanged.
 * AWS credentials come from the usual AWS env vars or profile (AWS_PROFILE).
 */
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createReadStream, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {basename, extname, join, relative, resolve} from 'node:path';
import {pipeline} from 'node:stream/promises';
import ffmpegPath from 'ffmpeg-static';
import ffprobe from 'ffprobe-static';
import sharp from 'sharp';
import mime from 'mime-types';
import {S3Client, PutObjectCommand} from '@aws-sdk/client-s3';

const BUCKET = process.env.MEDIA_BUCKET ?? 'brawndo-media';
const REGION = process.env.AWS_REGION ?? 'us-east-1';
const ROOT = resolve(import.meta.dirname, '../..');
const MANIFEST = join(ROOT, 'media/manifest.json');
const WORK = join(ROOT, 'media/_work');
const IMAGE_WIDTHS = [640, 1080, 1600, 2400];
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff', '.heic']);
// Quality decides the size, so still screen recordings stay small. `maxKbps` caps busy footage.
const FILM_CRF = 21;
const HLS_LADDER = [
  {height: 1080, maxKbps: 6000},
  {height: 720, maxKbps: 3400},
  {height: 480, maxKbps: 1500},
];
// Some exports store stretched pixels; make them square so posters and pages get the true shape.
const SQUARE = 'scale=trunc(iw*sar/2)*2:ih,setsar=1';
const PARALLEL_UPLOADS = 8;

const s3 = new S3Client({region: REGION});

function parseArgs() {
  const args = process.argv.slice(2);
  const loop = args.includes('--loop');
  const noUpload = args.includes('--no-upload');
  const capIdx = args.indexOf('--captions');
  const captions = capIdx >= 0 ? args[capIdx + 1] : undefined;
  const positional = args.filter((a, i) => !a.startsWith('--') && (capIdx < 0 || i !== capIdx + 1));
  const [file, key] = positional;
  if (!file || !key || !/^[a-z0-9][a-z0-9/_-]*$/.test(key)) {
    console.error('Usage: pnpm media:add <file> <key> [--loop] [--captions file.vtt] [--no-upload]');
    console.error('Keys are lowercase paths like work/acme/hero');
    process.exit(1);
  }
  return {file: resolve(file), key, loop, noUpload, captions: captions ? resolve(captions) : undefined};
}

// Streamed, because Node can't read files over 2 GB in one go.
async function hashOf(path: string) {
  const hash = createHash('sha256');
  await pipeline(createReadStream(path), hash);
  return hash.digest('hex').slice(0, 8);
}

const ffmpeg = (args: string[]) => execFileSync(ffmpegPath as unknown as string, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {stdio: 'inherit'});

function probe(file: string) {
  const out = execFileSync(ffprobe.path, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,sample_aspect_ratio:format=duration', '-of', 'json', file]);
  const data = JSON.parse(out.toString());
  const [w, h] = String(data.streams[0].sample_aspect_ratio ?? '1:1').split(':').map(Number);
  const stretch = w && h ? w / h : 1;
  return {width: Math.round(data.streams[0].width * stretch), height: data.streams[0].height as number, duration: Number(data.format.duration)};
}

async function upload(localPath: string, s3Key: string) {
  const type = s3Key.endsWith('.m3u8') ? 'application/vnd.apple.mpegurl' : s3Key.endsWith('.ts') ? 'video/mp2t' : mime.lookup(s3Key) || 'application/octet-stream';
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: s3Key,
      Body: createReadStream(localPath),
      ContentLength: statSync(localPath).size,
      ContentType: type,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
}

async function uploadDir(dir: string, prefix: string) {
  const files = readdirSync(dir, {recursive: true, withFileTypes: true})
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name));
  const next = files.values();
  const worker = async () => {
    for (const file of next) await upload(file, `${prefix}/${relative(dir, file)}`);
  };
  await Promise.all(Array.from({length: PARALLEL_UPLOADS}, worker));
}

async function processImage(file: string, key: string, hash: string, noUpload: boolean) {
  const out = join(WORK, key);
  mkdirSync(out, {recursive: true});
  const meta = await sharp(file).rotate().metadata();
  const width = meta.autoOrient?.width ?? meta.width!;
  const height = meta.autoOrient?.height ?? meta.height!;
  const widths = IMAGE_WIDTHS.filter((w) => w < width).concat(Math.min(width, IMAGE_WIDTHS.at(-1)!));
  const unique = [...new Set(widths)].sort((a, b) => a - b);
  const base = `${key}.${hash}`;
  for (const w of unique) {
    const resized = sharp(file).rotate().resize({width: w});
    await resized.clone().avif({quality: 55}).toFile(join(out, `${basename(key)}.${hash}.${w}.avif`));
    await resized.clone().webp({quality: 78}).toFile(join(out, `${basename(key)}.${hash}.${w}.webp`));
  }
  const tiny = await sharp(file).rotate().resize({width: 16}).blur().webp({quality: 40}).toBuffer();
  if (!noUpload) for (const name of readdirSync(out)) await upload(join(out, name), `${key.split('/').slice(0, -1).concat(name).join('/')}`);
  return {width, height, widths: unique, base, placeholder: `data:image/webp;base64,${tiny.toString('base64')}`};
}

async function processVideo(file: string, key: string, hash: string, loop: boolean, noUpload: boolean, captions?: string) {
  const dir = `${key}.${hash}`;
  const out = join(WORK, dir);
  rmSync(out, {recursive: true, force: true});
  mkdirSync(out, {recursive: true});
  const {width, height, duration} = probe(file);

  ffmpeg(['-ss', String(Math.min(1, duration / 2)), '-i', file, '-frames:v', '1', '-vf', `${SQUARE},scale=-2:min(1080\\,ih)`, '-q:v', '3', join(out, 'poster.jpg')]);

  if (loop) {
    ffmpeg(['-i', file, '-an', '-vf', `${SQUARE},scale=-2:min(720\\,ih)`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(out, 'loop.mp4')]);
  } else {
    ffmpeg(['-i', file, '-vf', `${SQUARE},scale=-2:min(1080\\,ih)`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(FILM_CRF), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', join(out, 'film.mp4')]);
    const rungs = HLS_LADDER.filter((r) => r.height <= height);
    if (rungs.length === 0) rungs.push({height, maxKbps: 1500});
    const filter = `[0:v]${SQUARE},split=${rungs.length}${rungs.map((_, i) => `[v${i}]`).join('')};` + rungs.map((r, i) => `[v${i}]scale=-2:${r.height}[o${i}]`).join(';');
    const maps = rungs.flatMap((r, i) => ['-map', `[o${i}]`, '-map', '0:a?', `-c:v:${i}`, 'libx264', `-crf:v:${i}`, String(FILM_CRF), `-maxrate:v:${i}`, `${r.maxKbps}k`, `-bufsize:v:${i}`, `${r.maxKbps * 2}k`]);
    mkdirSync(join(out, 'hls'), {recursive: true});
    ffmpeg([
      '-i', file, '-filter_complex', filter, ...maps,
      '-c:a', 'aac', '-b:a', '128k', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-g', '48', '-keyint_min', '48', '-sc_threshold', '0',
      '-f', 'hls', '-hls_time', '3', '-hls_playlist_type', 'vod', '-hls_segment_filename', join(out, 'hls/%v_%03d.ts'),
      '-master_pl_name', 'master.m3u8', '-var_stream_map', rungs.map((_, i) => `v:${i},a:${i}`).join(' '),
      join(out, 'hls/%v.m3u8'),
    ]);
  }
  if (captions) writeFileSync(join(out, 'captions.vtt'), readFileSync(captions));

  if (!noUpload) await uploadDir(out, dir);
  return {
    kind: loop ? ('loop' as const) : ('film' as const),
    width,
    height,
    durationSeconds: Math.round(duration),
    poster: `${dir}/poster.jpg`,
    mp4: `${dir}/${loop ? 'loop' : 'film'}.mp4`,
    ...(loop ? {} : {hls: `${dir}/hls/master.m3u8`}),
    ...(captions ? {captions: `${dir}/captions.vtt`} : {}),
  };
}

async function main() {
  const {file, key, loop, noUpload, captions} = parseArgs();
  const hash = await hashOf(file);
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const isImage = IMAGE_EXT.has(extname(file).toLowerCase());
  console.log(`Processing ${relative(process.cwd(), file)} as ${isImage ? 'image' : loop ? 'loop' : 'film'} "${key}"...`);

  if (isImage) manifest.images[key] = await processImage(file, key, hash, noUpload);
  else manifest.videos[key] = await processVideo(file, key, hash, loop, noUpload, captions);

  if (noUpload) {
    console.log(`Encoded into ${relative(process.cwd(), WORK)}. Manifest entry for "${key}", to add once it is uploaded:`);
    console.log(JSON.stringify((isImage ? manifest.images : manifest.videos)[key], null, 2));
    return;
  }

  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Uploaded to s3://${BUCKET} and recorded "${key}" in media/manifest.json. Commit the manifest.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
