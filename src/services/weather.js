/**
 * Open-Meteo Free Weather & Geocoding Service
 * Called directly from the browser with no API key required.
 * Includes localStorage caching with staleness awareness.
 */

import { storage } from './storage';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const WMO_CODES = {
  0: { label: 'Clear sky', condition: 'sunny' },
  1: { label: 'Mainly clear', condition: 'sunny' },
  2: { label: 'Partly cloudy', condition: 'partly-cloudy' },
  3: { label: 'Overcast', condition: 'cloudy' },
  45: { label: 'Foggy', condition: 'cloudy' },
  48: { label: 'Rime fog', condition: 'cloudy' },
  51: { label: 'Light drizzle', condition: 'rainy' },
  53: { label: 'Moderate drizzle', condition: 'rainy' },
  55: { label: 'Dense drizzle', condition: 'rainy' },
  61: { label: 'Slight rain', condition: 'rainy' },
  63: { label: 'Moderate rain', condition: 'rainy' },
  65: { label: 'Heavy rain', condition: 'rainy' },
  80: { label: 'Light rain showers', condition: 'rainy' },
  81: { label: 'Moderate showers', condition: 'rainy' },
  82: { label: 'Violent showers', condition: 'rainy' },
  95: { label: 'Thunderstorm', condition: 'rainy' },
  96: { label: 'Thunderstorm with hail', condition: 'rainy' },
  99: { label: 'Severe thunderstorm', condition: 'rainy' }
};

export function describeWeatherCode(code) {
  return WMO_CODES[code] || { label: 'Variable conditions', condition: 'partly-cloudy' };
}

export async function geocodeLocation(query) {
  const trimmed = (query || '').trim();
  if (!trimmed) {
    throw new Error('Please provide a location name to look up weather.');
  }

  // Try full query first, then fallback to first segment (e.g. "Coimbatore" from "Coimbatore, India")
  const candidates = [trimmed];
  if (trimmed.includes(',')) {
    const cityPart = trimmed.split(',')[0].trim();
    if (cityPart) candidates.push(cityPart);
  }

  for (const name of candidates) {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Geocoding request failed (HTTP ${res.status}).`);
    }
    const json = await res.json();
    if (json.results && json.results.length > 0) {
      const r = json.results[0];
      return {
        name: r.name,
        admin1: r.admin1 || '',
        country: r.country || '',
        latitude: r.latitude,
        longitude: r.longitude,
        timezone: r.timezone || 'auto',
        displayName: [r.name, r.admin1, r.country].filter(Boolean).join(', ')
      };
    }
  }

  throw new Error(`Could not find coordinates for "${trimmed}". Try a nearby city name.`);
}

export async function fetchWeatherForLocation(locationName, { forceRefresh = false } = {}) {
  const cacheKey = (locationName || '').trim().toLowerCase();
  if (!cacheKey) {
    throw new Error('No location specified for weather lookup.');
  }

  if (!forceRefresh) {
    const cached = storage.getCachedWeather(cacheKey);
    if (cached && !cached.isStale) {
      return { ...cached.data, fromCache: true, fetchedAt: cached.fetchedAt };
    }
  }

  const place = await geocodeLocation(locationName);

  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean',
    forecast_days: '7',
    timezone: 'auto'
  });

  const res = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Weather forecast request failed (HTTP ${res.status}).`);
  }

  const json = await res.json();
  const current = json.current || {};
  const daily = json.daily || {};

  const forecast = (daily.time || []).map((date, idx) => {
    const code = daily.weather_code?.[idx] ?? 2;
    const desc = describeWeatherCode(code);
    return {
      date,
      tempMax: Math.round((daily.temperature_2m_max?.[idx] ?? 0) * 10) / 10,
      tempMin: Math.round((daily.temperature_2m_min?.[idx] ?? 0) * 10) / 10,
      tempAvg:
        Math.round(
          (((daily.temperature_2m_max?.[idx] ?? 0) + (daily.temperature_2m_min?.[idx] ?? 0)) / 2) *
            10
        ) / 10,
      rainfall: Math.round((daily.precipitation_sum?.[idx] ?? 0) * 10) / 10,
      humidity: Math.round(daily.relative_humidity_2m_mean?.[idx] ?? current.relative_humidity_2m ?? 60),
      weatherCode: code,
      label: desc.label,
      condition: desc.condition
    };
  });

  const weeklyRainSum = Math.round(
    forecast.reduce((sum, day) => sum + (Number(day.rainfall) || 0), 0) * 10
  ) / 10;

  const currentDesc = describeWeatherCode(current.weather_code ?? 2);

  const payload = {
    location: place,
    current: {
      temperature: Math.round((current.temperature_2m ?? 0) * 10) / 10,
      humidity: Math.round(current.relative_humidity_2m ?? 60),
      rainfall: Math.round((current.precipitation ?? 0) * 10) / 10,
      windSpeed: Math.round((current.wind_speed_10m ?? 0) * 10) / 10,
      weatherCode: current.weather_code ?? 2,
      label: currentDesc.label,
      condition: currentDesc.condition
    },
    weeklyRainfallMm: weeklyRainSum,
    forecast,
    fetchedAt: new Date().toISOString()
  };

  storage.setCachedWeather(cacheKey, payload);
  return { ...payload, fromCache: false };
}
