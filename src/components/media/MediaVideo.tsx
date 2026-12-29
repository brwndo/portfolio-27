'use client';

import {useEffect, useRef, useState} from 'react';
import {PlayIcon} from '@/components/home/icons';
import {getVideo, mediaUrl} from '@/lib/media';
import {isFastConnection, loadHls, playsHlsNatively} from '@/lib/videoPreload';
import s from './media.module.css';

type Props = {
  mediaKey: string;
  title: string;
  className?: string;
  /** Start as soon as it can. Where the browser refuses, a play button shows instead. */
  autoPlay?: boolean;
};

type Status = 'loading' | 'ready' | 'blocked' | 'error';

/** Intro and case study films: HLS with an MP4 fallback, and one loading state for start, skips and stalls. */
export function MediaVideo({mediaKey, title, className = '', autoPlay = false}: Props) {
  const video = getVideo(mediaKey);
  const ref = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let gone = false;
    let destroy: (() => void) | undefined;
    const fail = () => !gone && setStatus('error');
    const start = () => {
      if (!autoPlay && attempt === 0) return;
      el.play().catch((err: DOMException) => {
        if (!gone && err.name === 'NotAllowedError') setStatus('blocked');
      });
    };
    const playFile = (url: string) => {
      el.src = url;
      start();
    };

    if (!video.hls) playFile(mediaUrl(video.mp4));
    else if (playsHlsNatively()) playFile(mediaUrl(video.hls));
    else {
      const src = mediaUrl(video.hls);
      loadHls()
        .then((Hls) => {
          if (gone) return;
          if (!Hls.isSupported()) return playFile(mediaUrl(video.mp4));
          const hls = new Hls({
            capLevelToPlayerSize: true,
            // Slow or unknown connections start at the lowest quality and step up.
            startLevel: isFastConnection() ? undefined : 0,
            // Stay about a minute ahead, so long films don't download in full.
            maxBufferLength: 30,
            maxMaxBufferLength: 60,
          });
          destroy = () => hls.destroy();
          hls.on(Hls.Events.MANIFEST_PARSED, start);
          hls.on(Hls.Events.ERROR, (_, data) => data.fatal && fail());
          hls.loadSource(src);
          hls.attachMedia(el);
        })
        .catch(fail);
    }

    return () => {
      gone = true;
      destroy?.();
      el.removeAttribute('src');
      el.load();
    };
  }, [video, autoPlay, attempt]);

  const ready = () => setStatus('ready');
  const busy = () => setStatus((now) => (now === 'ready' ? 'loading' : now));

  return (
    <div className={`${s.player} ${className}`} data-status={status} aria-busy={status === 'loading'}>
      <video
        ref={ref}
        controls={status !== 'blocked' && status !== 'error'}
        playsInline
        preload="metadata"
        poster={mediaUrl(video.poster)}
        width={video.width}
        height={video.height}
        aria-label={title}
        // Only captions from the media host need this; without it playback doesn't depend on the host's CORS headers.
        crossOrigin={video.captions ? 'anonymous' : undefined}
        onPlaying={ready}
        onSeeked={ready}
        onCanPlay={(e) => e.currentTarget.paused && setStatus((now) => (now === 'loading' ? 'ready' : now))}
        onWaiting={busy}
        onSeeking={busy}
        onError={(e) => e.currentTarget.getAttribute('src') && setStatus('error')}>
        {video.captions && <track kind="captions" src={mediaUrl(video.captions)} srcLang="en" label="English" default />}
      </video>

      <div className={s.loading} aria-hidden={status !== 'loading'}>
        <span className={s.ring} />
        <span className={s.note} role="status">
          {status === 'loading' ? 'Loading video' : ''}
        </span>
      </div>

      {status === 'blocked' && (
        <button type="button" className={s.start} aria-label={`Play ${title}`} onClick={() => ref.current?.play().catch(() => {})}>
          <PlayIcon />
        </button>
      )}
      {status === 'error' && (
        <div className={s.failed} role="alert">
          <p>The video didn’t load.</p>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              setAttempt((n) => n + 1);
            }}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
