import React, { useState } from 'react';
import {
  CloudSun,
  CloudRain,
  Sun,
  Cloud,
  RefreshCw,
  Search,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useFarm } from '../context/FarmContext';
import { formatDate, formatDateTime } from '../utils/formatters';

function WeatherIcon({ condition, size = 22 }) {
  if (condition === 'rainy') return <CloudRain size={size} color="#3A7CA5" />;
  if (condition === 'sunny') return <Sun size={size} color="#E0A800" />;
  if (condition === 'cloudy') return <Cloud size={size} color="#6C7D73" />;
  return <CloudSun size={size} color="#52B788" />;
}

export default function WeatherPage() {
  const { activeFarm, weatherState, loadWeather } = useFarm();
  const [searchInput, setSearchInput] = useState(activeFarm?.location || '');

  const handleLookup = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    loadWeather(searchInput.trim(), { forceRefresh: true });
  };

  const handleRefresh = () => {
    const loc = weatherState.data?.location?.name || searchInput.trim() || activeFarm?.location;
    if (loc) loadWeather(loc, { forceRefresh: true });
  };

  const { data, loading, error } = weatherState;

  const chartData = (data?.forecast || []).map((day) => ({
    day: new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
    MaxTemp: day.tempMax,
    MinTemp: day.tempMin,
    Rainfall: day.rainfall
  }));

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Weather Dashboard</h1>
          <p className="section-desc">
            Free live geocoding and 7-day forecast fetched directly from the Open-Meteo API with
            browser caching.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {/* Location Search Bar */}
      <form className="card" onSubmit={handleLookup} style={{ padding: 16 }}>
        <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)'
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Enter city or district (e.g., Coimbatore, Pune, Thanjavur)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search weather location"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            Lookup Forecast
          </button>
          {activeFarm?.location && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchInput(activeFarm.location);
                loadWeather(activeFarm.location, { forceRefresh: false });
              }}
            >
              Use Active Farm ({activeFarm.location})
            </button>
          )}
        </div>
      </form>

      {/* Loading Skeletons */}
      {loading && (
        <div className="stack">
          <div className="grid grid-4">
            {[1, 2, 3, 4].map((i) => (
              <div className="skeleton" key={i} style={{ height: 110, borderRadius: 18 }} />
            ))}
          </div>
          <div className="skeleton" style={{ height: 300, borderRadius: 18 }} />
          <div className="grid grid-3">
            {[1, 2, 3].map((i) => (
              <div className="skeleton" key={i} style={{ height: 110, borderRadius: 18 }} />
            ))}
          </div>
        </div>
      )}

      {/* Error State with Retry */}
      {!loading && error && (
        <div className="error-card">
          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <AlertCircle size={22} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Unable to load weather forecast</div>
              <div style={{ fontSize: '0.88rem' }}>{error}</div>
              <div style={{ fontSize: '0.8rem', marginTop: 6, opacity: 0.85 }}>
                Check your internet connection or try searching with just a major city name.
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm btn-danger" onClick={handleRefresh}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Empty prompt if nothing searched yet */}
      {!loading && !error && !data && (
        <div className="empty-state">
          <div className="empty-icon">
            <CloudSun size={28} />
          </div>
          <h3>Enter a location to load live weather</h3>
          <p>
            Open-Meteo geocodes city, district, or town names into latitude/longitude and returns a
            7-day forecast with zero API key needed.
          </p>
        </div>
      )}

      {/* Loaded Data */}
      {!loading && !error && data && (
        <div className="stack">
          <div className="card card-forest">
            <div className="row-between">
              <div>
                <div className="row" style={{ gap: 6, color: '#B7E4C7', fontSize: '0.82rem', fontWeight: 600 }}>
                  <MapPin size={15} /> {data.location.displayName}
                  <span style={{ opacity: 0.7 }}>
                    ({data.location.latitude.toFixed(2)}°, {data.location.longitude.toFixed(2)}°)
                  </span>
                </div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#FFFFFF', marginTop: 6, fontFamily: 'var(--font-display)' }}>
                  {data.current.temperature}°C
                </div>
                <div style={{ color: 'rgba(254,250,224,0.82)', fontSize: '0.92rem' }}>
                  {data.current.label} • Updated {formatDateTime(data.fetchedAt)}
                  {data.fromCache ? ' (cached)' : ' (live)'}
                </div>
              </div>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.12)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <WeatherIcon condition={data.current.condition} size={38} />
              </div>
            </div>
          </div>

          {/* Current metrics */}
          <div className="grid grid-4">
            <div className="card stat-card">
              <div>
                <div className="stat-label">Temperature</div>
                <div className="stat-value">{data.current.temperature}°C</div>
                <div className="stat-meta">Current air temp</div>
              </div>
              <div className="stat-icon">
                <Thermometer size={20} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Humidity</div>
                <div className="stat-value">{data.current.humidity}%</div>
                <div className="stat-meta">Relative humidity</div>
              </div>
              <div className="stat-icon">
                <Droplets size={20} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Current Rain</div>
                <div className="stat-value">{data.current.rainfall} mm</div>
                <div className="stat-meta">7-day sum: {data.weeklyRainfallMm} mm</div>
              </div>
              <div className="stat-icon">
                <CloudRain size={20} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Wind Speed</div>
                <div className="stat-value">{data.current.windSpeed}</div>
                <div className="stat-meta">km/h at 10m</div>
              </div>
              <div className="stat-icon">
                <Wind size={20} />
              </div>
            </div>
          </div>

          {/* 7-day chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">7-Day Temperature &amp; Rainfall Forecast</h2>
                <p className="card-subtitle">Source: Open-Meteo Forecast API</p>
              </div>
            </div>
            <div style={{ width: '100%', height: 310 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: -6, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E4D0" />
                  <XAxis dataKey="day" tick={{ fill: '#485B51', fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fill: '#485B51', fontSize: 12 }} unit="°C" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: '#3A7CA5', fontSize: 12 }} unit="mm" />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #DDD7C2' }} />
                  <Legend />
                  <Bar yAxisId="right" dataKey="Rainfall" name="Rainfall (mm)" fill="#62B6CB" radius={[6, 6, 0, 0]} maxBarSize={38} />
                  <Line yAxisId="left" type="monotone" dataKey="MaxTemp" name="Max Temp (°C)" stroke="#1B4332" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line yAxisId="left" type="monotone" dataKey="MinTemp" name="Min Temp (°C)" stroke="#52B788" strokeWidth={2.5} dot={{ r: 4 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7-day daily cards */}
          <div className="grid grid-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))' }}>
            {data.forecast.map((day) => (
              <div className="card" key={day.date} style={{ padding: 16 }}>
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{formatDate(day.date)}</span>
                  <WeatherIcon condition={day.condition} size={20} />
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-forest-dark)' }}>
                  {day.tempMax}° <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>/ {day.tempMin}°</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                  {day.label}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#3A7CA5', fontWeight: 600, marginTop: 8 }}>
                  Rain: {day.rainfall} mm • RH {day.humidity}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
