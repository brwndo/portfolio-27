'use client';

import {createContext, useCallback, useContext, useEffect, useState} from 'react';

export type ColorMode = 'dark' | 'light';
export const COLOR_MODE_KEY = 'color-mode';

type Ctx = {mode: ColorMode; setMode: (mode: ColorMode) => void};
const ColorModeContext = createContext<Ctx | null>(null);

// Runs before paint (see layout.tsx) so the page never flashes the wrong mode.
// The homepage design (D8) is dark-first, so dark is the default.
export const colorModeScript = `(function(){try{var m=localStorage.getItem('${COLOR_MODE_KEY}');if(m!=='light'&&m!=='dark'){m='dark';}document.documentElement.setAttribute('data-theme',m);}catch(e){}})();`;

export function ColorModeProvider({children}: {children: React.ReactNode}) {
  const [mode, setModeState] = useState<ColorMode>('dark');

  useEffect(() => {
    const initial = document.documentElement.getAttribute('data-theme');
    if (initial === 'light' || initial === 'dark') setModeState(initial);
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
