'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';
import s from './home.module.css';

// The still at 40px wide, blurred up: it holds the picture's place while the scan loads.
const PLACEHOLDER =
  'data:image/webp;base64,UklGRlwCAABXRUJQVlA4WAoAAAAQAAAAJwAAFgAAQUxQSOUAAAART6CobSM2Vgi99dsXEYHI6Z/hAXJtu3Eb8KQBg0r2Fk4a8GyvqVTgoQKNFQgqIMJ3BRHr1ZQSIvo/AZyKOFrLzOLdDLObcMTi3YhFZIooDcXzKMz7w2HBLhTWalU+s4QXZEVvCujPjJswwNDOMdEuPAFoHNGEozQ8WwOGf1CLdZa4ZVCL3XEFTLFsswuFmlrsTn6OJBTaKmJ3TBbsQ4E1PGGmsT56XvQGEN/fvEAOj784vvkFqcgvYBFNQjMsLDkwxK5e4jaHZ/nqY+zOnt0E0TaUZXXqdfhkGrMj2t5b4OvxkdI0AFZQOCBQAQAA8AYAnQEqKAAXAD7taKtOKaYkIiqsATAdiWwAx/X6pd/EnbOIdG/6RPH/rmFiDezOJqgbSbpIUylnc5GuR0vGmAD4PqtQjnTr2yHWWlIsf4QYxpt7VYzKl+p8hsoy+oUVwLd3+ZaTBs2Nwi/q5uQDeUDTs4atCd+ANZyu+v3Q/myN+mmAfnY0gxY18jXciMLCfITdagSvq9rinYW9hReiQAx4h09uBKKEKIRSIUKu4t4EccO2CAex95LB3Ovspl+z6s9KqoypyLACBIRhb2awr9pXibeXQ8H8LNogj1741pCnIs5FjLyWhJ0QdrAupA3kn0av9g84ED0NnC3VxXEJwasSV0MG2JHzpFeitFW79looxf4dDDtcbGDOS/Y/hqF37hSX5ozchYmg6QJAZ8b7Ys+OGEHmr/LF7HRoCnKj8ROwrmdahk3lb0jyeLC6gAAA';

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
    // The scan and three.js load side by side.
    const data = fetch(src, {signal: abort.signal}).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
    data.catch(() => {});
    // three.js loads on its own, so it never holds up the rest of the page.
    import('./heroPoints')
      .then(({mountHeroPoints}) =>
        mountHeroPoints(el, {
          frame: frame.current ?? el,
          data,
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
      <img className={s.scenePlaceholder} src={PLACEHOLDER} alt="" />
      {state === 'still' && <img src={still} alt="" />}
    </span>
  );
}
