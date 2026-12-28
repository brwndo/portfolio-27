import {ArrowDown, ArrowRight, Cloud, CloudRain, CloudSnow, Contrast, Play, Sun, X, type LucideIcon} from 'lucide-react';

// All icons come from Lucide. These wrappers keep size and stroke consistent.
const icon = (Icon: LucideIcon, size = 14) =>
  function SiteIcon() {
    return <Icon size={size} strokeWidth={1.5} aria-hidden="true" />;
  };

export const ThemeIcon = icon(Contrast, 16);
export const PlayIcon = icon(Play, 24);
export const CloseIcon = icon(X);
export const ArrowDownIcon = icon(ArrowDown);
export const ArrowRightIcon = icon(ArrowRight, 16);

const SunIcon = icon(Sun);
const CloudIcon = icon(Cloud);
const RainIcon = icon(CloudRain);
const SnowIcon = icon(CloudSnow);

/** Clear, cloudy, rain or snow, from an Open-Meteo weather code. */
export function WeatherIcon({code}: {code: number | null}) {
  if (code == null || code <= 1) return <SunIcon />;
  // 80-82 are rain showers; 71-77 and 85-86 are snow.
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return <SnowIcon />;
  if (code >= 51) return <RainIcon />;
  return <CloudIcon />;
}
