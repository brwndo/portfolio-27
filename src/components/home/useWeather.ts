'use client';

import {useEffect, useState} from 'react';

type Weather = {tempF: number; code: number};

/** Current conditions from Open-Meteo (no key needed). Hidden if the request fails. */
export function useWeather(lat: number, lon: number): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`;
    fetch(url, {signal: controller.signal})
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const current = json?.current;
        if (current && typeof current.temperature_2m === 'number') {
          setWeather({tempF: Math.round(current.temperature_2m), code: current.weather_code ?? 0});
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [lat, lon]);
  return weather;
}
