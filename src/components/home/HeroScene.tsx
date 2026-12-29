'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';
import s from './home.module.css';

/** Point-cloud scan behind the whole hero, composed around the `frame` element. */
export function HeroScene({src, still, frame}: {src: string; still: string; frame: RefObject<HTMLElement | null>}) {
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
    // three.js loads on its own, so it never holds up the rest of the page.
    import('./heroPoints')
      .then(({mountHeroPoints}) =>
        mountHeroPoints(el, {
          frame: frame.current ?? el,
          url: src,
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
  }, [src, frame]);

  return (
    <span ref={host} className={s.scene} data-state={state} aria-hidden="true">
      {state === 'still' && <img src={still} alt="" />}
    </span>
  );
}
