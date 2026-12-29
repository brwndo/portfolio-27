# brawndo.xyz portfolio

Next.js 16 (App Router, static export) with the [Astryx](https://github.com/meta/astryx) design system. The site is served from S3 + CloudFront at www.brawndo.xyz; images and video come from media.brawndo.xyz.

## Develop

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static site in out/
pnpm astryx doctor --built .
```

Read `AGENTS.md` before writing UI: it is the Astryx guide written by `astryx init`.

## Media

Media never goes in git. Process and upload a file, then commit the updated manifest:

```sh
pnpm media:add ~/Exports/acme-hero.png work/acme/hero          # image -> AVIF/WebP widths
pnpm media:add ~/Exports/intro.mov intro --captions intro.vtt   # film -> HLS + MP4 + poster
pnpm media:add ~/Exports/tile-03.mov highlights/tile-03 --loop  # muted gallery loop
```

Then use the key in a page: `<MediaImage mediaKey="work/acme/hero" alt="..." />`, `<MediaVideo mediaKey="intro" title="..." />`, `<LoopVideo mediaKey="highlights/tile-03" alt="..." />`.

Add `--no-upload` to only encode into `media/_work`.

The script uses bundled ffmpeg and sharp, and AWS credentials from the standard `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` env vars or an `AWS_PROFILE`. It uploads to `s3://brawndo-media` with content-hashed names and immutable cache headers.

### Hero point cloud

The hero's background is a point cloud composed around the video tile. Two live in `public/scenes`, small enough for git, each with a `.webp` fallback for browsers without WebGL: `hallway`, a portrait made from a photo, and `hero`, the 3D scan. `profile.intro.scene` in `src/content/site.ts` picks one: `'hallway'` or `'scan'`. To convert a new ASCII PLY scan, where the last number turns the scan so its front faces the camera:

```sh
pnpm media:pointcloud ~/Scans/scan.ply public/scenes/hero.glb 136.2
```

Camera angle, framing and point size are set per cloud in `src/content/heroScenes.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: build, sync `out/` to `s3://brawndo-site`, invalidate CloudFront `E1878IY1655HZ7`. Pull requests build and typecheck only. The workflow needs repository secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.

## AWS

| Resource | Value |
| --- | --- |
| Media bucket | `brawndo-media` (us-east-1), CloudFront `E1HRKE7GQOBR27`, media.brawndo.xyz |
| Site bucket | `brawndo-site` (us-east-1), CloudFront `E1878IY1655HZ7`, www.brawndo.xyz + brawndo.xyz |
| DNS | Route 53 zone `Z068526128QWBMVTV52MO` |
