import {getVideo, hasVideo, mediaUrl} from './media';

const HLS_TYPE = 'application/vnd.apple.mpegurl';

/**
 * Safari streams HLS itself. Chrome can too, but hls.js starts and skips faster
 * there on slow connections, so every other browser uses hls.js.
 */
export const playsHlsNatively = () => navigator.vendor.startsWith('Apple') && document.createElement('video').canPlayType(HLS_TYPE) !== '';

export const loadHls = () => import('hls.js/light').then((m) => m.default);

type Connection = {saveData?: boolean; downlink?: number};
const connection = () => (navigator as Navigator & {connection?: Connection}).connection;

/** Best speed seen while this page loaded its own larger files, in Mbps. 0 if they all came from the cache. */
const measuredMbps = () =>
  Math.max(
    0,
    ...(performance.getEntriesByType('resource') as PerformanceResourceTiming[])
      .filter((r) => r.transferSize > 80_000 && r.responseEnd > r.responseStart)
      .map((r) => (r.transferSize * 8) / (r.responseEnd - r.responseStart) / 1000),
  );

/** Fast enough to start at full quality. Unknown counts as slow; playback steps up by itself. */
export const isFastConnection = () => (measuredMbps() || (connection()?.downlink ?? 0)) >= 6;

const text = (url: string) => fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
/** The lines of a playlist that are file names, resolved against the playlist's own URL. */
const entries = (playlist: string, base: string) =>
  playlist
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .map((line) => new URL(line.trim(), base).href);

const playlists = new Map<string, Promise<{base: string; body: string}[]>>();
const started = new Set<string>();

/**
 * Loads what a film needs before its first frame, except the video itself: the
 * player code and the playlists, a few KB each. Files are immutable, so the
 * player finds them in the browser cache.
 */
export function warmVideo(key: string | undefined) {
  if (!hasVideo(key) || connection()?.saveData) return Promise.resolve([]);
  const cached = playlists.get(key);
  if (cached) return cached;
  const {hls} = getVideo(key);
  if (!hls) return Promise.resolve([]);
  if (!playsHlsNatively()) loadHls().catch(() => {});
  const master = mediaUrl(hls);
  const loading = text(master)
    .then((body) => Promise.all(entries(body, master).map(async (base) => ({base, body: await text(base)}))))
    .catch(() => {
      playlists.delete(key);
      return [];
    });
  playlists.set(key, loading);
  return loading;
}

/** Also fetches the first seconds of video. Called when someone points at or touches a play control. */
export async function warmVideoStart(key: string | undefined) {
  if (!key || started.has(key)) return;
  started.add(key);
  const levels = await warmVideo(key);
  // The ladder is written highest quality first.
  const level = !playsHlsNatively() && isFastConnection() ? levels[0] : levels.at(-1);
  const first = level && entries(level.body, level.base)[0];
  if (first) await fetch(first).then((r) => r.arrayBuffer()).catch(() => started.delete(key));
}

/** Handlers that start loading a film at the first sign someone will open it. */
export const videoIntent = (key: string | undefined) => {
  const warm = () => void warmVideoStart(key);
  return {onPointerEnter: warm, onPointerDown: warm, onFocus: warm};
};
