import manifest from '../../media/manifest.json';

// Written by scripts/media/add.ts. Content refers to media by key, never by URL.
export type ImageEntry = {
  width: number;
  height: number;
  /** Tiny blurred preview as a data URL. */
  placeholder: string;
  /** Widths generated, smallest first. Files: <base>.<width>.<avif|webp> */
  widths: number[];
  base: string;
};

export type VideoEntry = {
  kind: 'film' | 'loop';
  width: number;
  height: number;
  durationSeconds: number;
  poster: string;
  /** HLS master playlist (films only). */
  hls?: string;
  mp4: string;
  captions?: string;
};

type Manifest = {
  baseUrl: string;
  images: Record<string, ImageEntry>;
  videos: Record<string, VideoEntry>;
};

const data = manifest as Manifest;

export const mediaUrl = (path: string) => `${data.baseUrl}/${path}`;

export function getImage(key: string): ImageEntry {
  const entry = data.images[key];
  if (!entry) throw new Error(`Unknown image key "${key}". Run pnpm media:add first.`);
  return entry;
}

export function getVideo(key: string): VideoEntry {
  const entry = data.videos[key];
  if (!entry) throw new Error(`Unknown video key "${key}". Run pnpm media:add first.`);
  return entry;
}

export function srcSet(entry: ImageEntry, format: 'avif' | 'webp'): string {
  return entry.widths.map((w) => `${mediaUrl(`${entry.base}.${w}.${format}`)} ${w}w`).join(', ');
}

export const hasImage = (key?: string): key is string => !!key && key in data.images;
export const hasVideo = (key?: string): key is string => !!key && key in data.videos;

/** Real length of an uploaded video as m:ss, or the fallback until there is one. */
export function videoLength(key: string | undefined, fallback: string): string {
  if (!hasVideo(key)) return fallback;
  const total = data.videos[key].durationSeconds;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
