'use client';

import {createContext, useCallback, useContext, useLayoutEffect, useState} from 'react';

export type ColorMode = 'dark' | 'light';
export const COLOR_MODE_KEY = 'color-mode';

type Ctx = {mode: ColorMode; setMode: (mode: ColorMode) => void};
const ColorModeContext = createContext<Ctx | null>(null);

// Runs before paint (see layout.tsx) so the page never flashes the wrong mode.
// The homepage design (D8) is dark-first, so dark is the default.
export const colorModeScript = `(function(){try{var m=localStorage.getItem('${COLOR_MODE_KEY}');if(m!=='light'&&m!=='dark'){m='dark';}document.documentElement.setAttribute('data-theme',m);}catch(e){}})();`;

export function ColorModeProvider({children}: {children: React.ReactNode}) {
  const [mode, setModeState] = useState<ColorMode>('dark');

  // Layout effect: runs before paint, after Astryx's <Theme> has synced the
  // default, so the saved mode wins without a visible flash.
  useLayoutEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(COLOR_MODE_KEY);
    } catch {}
    if (saved === 'light' || saved === 'dark') setModeState(saved);
  }, []);

  const setMode = useCallback((next: ColorMode) => {
    setModeState(next);
    try {
      localStorage.setItem(COLOR_MODE_KEY, next);
    } catch {}
  }, []);

  return <ColorModeContext.Provider value={{mode, setMode}}>{children}</ColorModeContext.Provider>;
}

export function useColorMode(): Ctx {
  const ctx = useContext(ColorModeContext);
  if (!ctx) throw new Error('useColorMode must be used inside ColorModeProvider');
  return ctx;
}
