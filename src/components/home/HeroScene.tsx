'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';
import type {HeroCloud} from '@/content/heroScenes';
import s from './home.module.css';

/** Point cloud behind the whole hero, composed around the `frame` element. */
export function HeroScene({cloud, frame}: {cloud: HeroCloud; frame: RefObject<HTMLElement | null>}) {
  const host = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'still'>('loading');

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const abort = new AbortController();
    let unmount: (() => void) | undefined;
    const saveData = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData;
    if (saveData) {
      setState('still');
      return;
    }
    // The cloud and three.js load side by side.
    const data = fetch(cloud.src, {signal: abort.signal}).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
    data.catch(() => {});
    // three.js loads on its own, so it never holds up the rest of the page.
    import('./heroPoints')
      .then(({mountHeroPoints}) =>
        mountHeroPoints(el, {
          frame: frame.current ?? el,
          data,
          view: cloud.view,
          reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          signal: abort.signal,
          onReady: () => setState('ready'),
        }),
      )
      .then((stop) => (abort.signal.aborted ? stop() : (unmount = stop)))
      .catch(() => !abort.signal.aborted && setState('still'));
    return () => {
      abort.abort();
      unmount?.();
    };
  }, [cloud, frame]);

  return (
    <span ref={host} className={s.scene} data-state={state} aria-hidden="true">
      <img className={s.scenePlaceholder} src={cloud.placeholder} alt="" />
      {state === 'still' && <img src={cloud.still} alt="" />}
    </span>
  );
}
