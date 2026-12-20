export const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <circle cx="8" cy="8" r="3" />
    <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3" />
  </svg>
);

export const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z" />
  </svg>
);

export const PlayIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5l11 7-11 7z" fill="currentColor" />
  </svg>
);

export const CloseIcon = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/** Clear, cloudy, rain or snow, from an Open-Meteo weather code. */
export function WeatherIcon({code}: {code: number | null}) {
  const common = {width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, 'aria-hidden': true};
  if (code == null || code <= 1) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  const cloud = <path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 11.2 3.5 3.5 0 0 0 7 18z" />;
  if (code >= 71 && code <= 86) {
    return (
      <svg {...common}>
        {cloud}
        <path d="M9 21h.01M13 21h.01M17 21h.01" />
      </svg>
    );
  }
  if (code >= 51) {
    return (
      <svg {...common}>
        {cloud}
        <path d="M9 20l-1 2M13 20l-1 2M17 20l-1 2" />
      </svg>
    );
  }
  return <svg {...common}>{cloud}</svg>;
}
