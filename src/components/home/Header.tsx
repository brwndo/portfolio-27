'use client';

import {useEffect, useRef, useState} from 'react';
import {profile} from '@/content/site';
import {useColorMode} from '@/components/site/colorMode';
import {MoonIcon, SunIcon, WeatherIcon} from './icons';
import {useWeather} from './useWeather';
import s from './home.module.css';

const NAV = [
  {id: 'top', label: 'Work'},
  {id: 'highlights', label: 'Highlights'},
  {id: 'about', label: 'About'},
  {id: 'contact', label: 'Contact'},
];

function useActiveSection() {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      {threshold: [0.25, 0.5, 0.75]},
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return active;
}

export function Header() {
  const {mode, setMode} = useColorMode();
  const weather = useWeather(profile.location.lat, profile.location.lon);
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const links = NAV.map((n) => (
    <a key={n.id} className={s.navLink} href={`#${n.id}`} aria-current={active === n.id ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
      {n.label}
    </a>
  ));

  return (
    <header className={`${s.hd} ${s.mono}`}>
      <a className={s.name} href="#top">
        {profile.name}
      </a>
      <span className={s.role}>{profile.role}</span>
      <span className={s.wx} title="Current weather in Boulder" style={{visibility: weather ? 'visible' : 'hidden'}}>
        <WeatherIcon code={weather?.code ?? null} />
        {weather ? `${weather.tempF}°F` : '--°F'}
      </span>
      <div className={s.pill} role="radiogroup" aria-label="Theme">
        <button type="button" className={s.themeBtn} role="radio" aria-checked={mode === 'light'} aria-label="Light" onClick={() => setMode('light')}>
          <SunIcon />
        </button>
        <button type="button" className={s.themeBtn} role="radio" aria-checked={mode === 'dark'} aria-label="Dark" onClick={() => setMode('dark')}>
          <MoonIcon />
        </button>
      </div>
      <nav aria-label="Main" className={`${s.pill} ${s.navPill}`}>
        {links}
      </nav>
      <div ref={menuRef} className={s.menuWrap}>
        <button type="button" className={`${s.menuBtn} ${s.mono}`} aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((o) => !o)}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        {menuOpen && (
          <nav aria-label="Main" className={s.menuSheet}>
            {links}
          </nav>
        )}
      </div>
    </header>
  );
}
