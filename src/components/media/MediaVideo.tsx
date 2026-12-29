'use client';

import {useEffect, useRef} from 'react';
import {getVideo, mediaUrl} from '@/lib/media';

type Props = {
  mediaKey: string;
  title: string;
  className?: string;
};

/** Intro and case study films: HLS with an MP4 fallback. */
export function MediaVideo({mediaKey, title, className}: Props) {
  const video = getVideo(mediaKey);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !video.hls) return;
    const src = mediaUrl(video.hls);
    // Safari and iOS play HLS natively.
    if (el.canPlayType('application/vnd.apple.mpegurl')) {
      el.src = src;
      return;
    }
    let destroyed = false;
    let hls: import('hls.js').default | null = null;
    import('hls.js').then(({default: Hls}) => {
      if (destroyed) return;
      if (!Hls.isSupported()) {
        el.src = mediaUrl(video.mp4);
        return;
      }
      // Stay about a minute ahead, so long films don't download in full.
      hls = new Hls({capLevelToPlayerSize: true, maxBufferLength: 30, maxMaxBufferLength: 60});
      hls.loadSource(src);
      hls.attachMedia(el);
    });
    return () => {
      destroyed = true;
      hls?.destroy();
    };
  }, [video]);

  return (
    <video
      ref={ref}
      className={className}
      controls
      playsInline
      preload="metadata"
      poster={mediaUrl(video.poster)}
      width={video.width}
      height={video.height}
      aria-label={title}
      crossOrigin="anonymous"
      style={{width: '100%', height: 'auto'}}>
      {!video.hls && <source src={mediaUrl(video.mp4)} type="video/mp4" />}
      {video.captions && <track kind="captions" src={mediaUrl(video.captions)} srcLang="en" label="English" default />}
    </video>
  );
}
