import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  FlaskConical,
  Sun,
  CloudRain,
  Cloud,
  Droplets,
  MapPin,
  Sparkles,
  Calendar
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { CROPS } from '../data/crops';
import { SOILS, IRRIGATION_TYPES, STAGE_MODIFIERS } from '../data/soils';
import VirtualFarmSVG from '../components/VirtualFarmSVG';
import EmptyState from '../components/EmptyState';
import { formatDate, daysSince } from '../utils/formatters';

export default function VirtualFarmPage() {
  const { activeFarm, weatherState, loadSampleFarm } = useFarm();
  const [previewMode, setPreviewMode] = useState('live'); // 'live' | 'sunny' | 'rainy'

  if (!activeFarm) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">Virtual Farm View</h1>
            <p className="section-desc">Interactive 2D digital twin of your active farm plot.</p>
          </div>
        </div>
        <EmptyState
          icon={Sprout}
          title="Select or create a farm first"
          description="Your animated SVG digital farm reflects the selected crop, soil color, irrigation system, growth stage, and weather conditions."
          action={
            <button type="button" className="btn btn-accent" onClick={loadSampleFarm}>
              <Sparkles size={16} /> Load Sample Farm
            </button>
          }
          secondaryAction={
            <Link to="/farms" className="btn btn-primary">
              Create Farm
            </Link>
          }
        />
      </div>
    );
  }

  const crop = CROPS[activeFarm.crop] || CROPS.Rice;
  const soil = SOILS[activeFarm.soil] || SOILS.Loamy;
  const irr = IRRIGATION_TYPES[activeFarm.irrigationType] || IRRIGATION_TYPES.Drip;
  const stageMod = STAGE_MODIFIERS[activeFarm.growthStage] || STAGE_MODIFIERS.Vegetative;
  const days = daysSince(activeFarm.plantingDate);

  const liveWeather = weatherState.data?.current;

  const activeConditions =
    previewMode === 'rainy'
      ? { temperature: 25, rainfall: 22, humidity: 86, condition: 'rainy' }
      : previewMode === 'sunny'
      ? { temperature: 36, rainfall: 0, humidity: 38, condition: 'sunny' }
      : {
          temperature: liveWeather?.temperature ?? 29,
          rainfall: liveWeather?.rainfall ?? 0,
          humidity: liveWeather?.humidity ?? 62,
          condition: liveWeather?.condition ?? 'partly-cloudy'
        };

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">{activeFarm.name}</h1>
          <p className="section-desc">
            <span className="row" style={{ gap: 6, display: 'inline-flex' }}>
              <MapPin size={15} /> {activeFarm.location} • {activeFarm.area} {activeFarm.areaUnit}
            </span>
          </p>
        </div>
        <div className="row">
          <div className="pill-tabs" role="group" aria-label="Preview weather mode">
            <button
              type="button"
              className={`pill-tab ${previewMode === 'live' ? 'active' : ''}`}
              onClick={() => setPreviewMode('live')}
            >
              <Cloud size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
              Live
            </button>
            <button
              type="button"
              className={`pill-tab ${previewMode === 'sunny' ? 'active' : ''}`}
              onClick={() => setPreviewMode('sunny')}
            >
              <Sun size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
              Hot/Sun
            </button>
            <button
              type="button"
              className={`pill-tab ${previewMode === 'rainy' ? 'active' : ''}`}
              onClick={() => setPreviewMode('rainy')}
            >
              <CloudRain size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
              Rain
            </button>
          </div>
          <Link to="/simulation" className="btn btn-primary">
            <FlaskConical size={16} /> Simulate Scenarios
          </Link>
        </div>
      </div>

      {/* Animated SVG Twin */}
      <VirtualFarmSVG farm={activeFarm} conditions={activeConditions} />

      {/* Profile Specs */}
      <div className="grid grid-3">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Crop Profile</h2>
              <p className="card-subtitle">{crop.category}</p>
            </div>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: crop.accentColor,
                border: '2px solid #fff',
                boxShadow: '0 0 0 2px var(--color-border)'
              }}
            />
          </div>
          <div className="kv-row">
            <span className="kv-key">Crop</span>
            <span className="kv-val">{crop.name}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Optimal Temp</span>
            <span className="kv-val">
              {crop.optimalTempMin}–{crop.optimalTempMax}°C
            </span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Heat Threshold</span>
            <span className="kv-val">{crop.heatThreshold}°C</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Moisture Band</span>
            <span className="kv-val">
              {crop.optimalMoistureMin}–{crop.optimalMoistureMax}%
            </span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Ref. Water Need</span>
            <span className="kv-val">~{crop.weeklyWaterNeedMm} mm/wk</span>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Soil Configuration</h2>
              <p className="card-subtitle">{soil.texture}</p>
            </div>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                background: soil.color,
                border: '2px solid #fff',
                boxShadow: '0 0 0 1px var(--color-border)'
              }}
            />
          </div>
          <div className="kv-row">
            <span className="kv-key">Soil Type</span>
            <span className="kv-val">{soil.name}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Water Holding Factor</span>
            <span className="kv-val">×{soil.waterHoldingFactor}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Drainage Factor</span>
            <span className="kv-val">×{soil.drainageFactor}</span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: 12 }}>
            {soil.description}
          </p>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Stage &amp; Irrigation</h2>
              <p className="card-subtitle">{stageMod.label}</p>
            </div>
            <div className="stat-icon" style={{ width: 36, height: 36 }}>
              <Droplets size={18} />
            </div>
          </div>
          <div className="kv-row">
            <span className="kv-key">Growth Stage</span>
            <span className="kv-val">{activeFarm.growthStage}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Planting Date</span>
            <span className="kv-val">
              <span className="row" style={{ gap: 5, display: 'inline-flex' }}>
                <Calendar size={13} /> {formatDate(activeFarm.plantingDate)}
              </span>
            </span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Days Since Planting</span>
            <span className="kv-val">{days !== null && days >= 0 ? `${days} days` : 'Upcoming'}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Irrigation Type</span>
            <span className="kv-val">{irr.name}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Model Efficiency</span>
            <span className="kv-val">{Math.round(irr.efficiency * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Growth Stage Timeline */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Crop Growth Stage Visual</h2>
            <p className="card-subtitle">Active stage highlighted in dark forest green</p>
          </div>
          <Link to="/farms" className="btn btn-sm btn-secondary">
            Change Stage
          </Link>
        </div>
        <div className="grid grid-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {Object.keys(STAGE_MODIFIERS).map((stage) => {
            const isCurrent = activeFarm.growthStage === stage;
            const mod = STAGE_MODIFIERS[stage];
            return (
              <div
                key={stage}
                style={{
                  padding: '14px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: isCurrent ? 'var(--color-forest)' : 'var(--color-surface-muted)',
                  color: isCurrent ? '#FFFFFF' : 'var(--color-text)',
                  border: `1px solid ${isCurrent ? 'var(--color-forest)' : 'var(--color-border-light)'}`
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{stage}</div>
                <div style={{ fontSize: '0.75rem', opacity: isCurrent ? 0.8 : 0.7, marginTop: 4 }}>
                  Water ×{mod.waterNeedMult} • Heat ×{mod.heatSensMult}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
