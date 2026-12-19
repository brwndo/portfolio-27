'use client';

import {useEffect, useRef, useState} from 'react';
import {getVideo, mediaUrl} from '@/lib/media';

type Props = {mediaKey: string; alt: string; className?: string};

/** Muted gallery loops: play only while on screen; a still for reduced motion. */
export function LoopVideo({mediaKey, alt, className}: Props) {
  const video = getVideo(mediaKey);
  const ref = useRef<HTMLVideoElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(query.matches);
    const onChange = () => setReduceMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      {threshold: 0.25},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion]);

  if (reduceMotion) {
    return <img src={mediaUrl(video.poster)} alt={alt} width={video.width} height={video.height} className={className} style={{width: '100%', height: 'auto'}} />;
  }

  return (
    <video
      ref={ref}
      className={className}
      muted
      loop
      playsInline
      preload="none"
      poster={mediaUrl(video.poster)}
      width={video.width}
      height={video.height}
      aria-label={alt}
      style={{width: '100%', height: 'auto'}}>
      <source src={mediaUrl(video.mp4)} type="video/mp4" />
    </video>
  );
}
