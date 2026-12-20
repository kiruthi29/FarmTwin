import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  FlaskConical,
  CloudSun,
  ShieldAlert,
  PlusCircle,
  ArrowRight,
  Droplets,
  Thermometer,
  Wind,
  History,
  Sparkles
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import EmptyState from '../components/EmptyState';
import DisclaimerBanner from '../components/DisclaimerBanner';
import VirtualFarmSVG from '../components/VirtualFarmSVG';
import { formatDateTime, getRiskMeta, formatDelta } from '../utils/formatters';

export default function DashboardPage() {
  const { farms, activeFarm, simulations, latestSimulation, weatherState, loadSampleFarm } = useFarm();

  if (farms.length === 0) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">Welcome to FarmTwin</h1>
            <p className="section-desc">
              Create your first digital farm twin or load a demo plot to start exploring live weather
              and rule-based what-if simulations.
            </p>
          </div>
        </div>

        <DisclaimerBanner />

        <EmptyState
          icon={Sprout}
          title="No virtual farms created yet"
          description="Set up a farm profile with your crop, soil type, location, and irrigation method—or jump straight in with our pre-filled Coimbatore Rice demo farm."
          action={
            <button type="button" className="btn btn-accent" onClick={loadSampleFarm}>
              <Sparkles size={16} /> Load Sample Farm
            </button>
          }
          secondaryAction={
            <Link to="/farms" className="btn btn-primary">
              <PlusCircle size={16} /> Create Custom Farm
            </Link>
          }
        />

        <div className="grid grid-3">
          {[
            { step: '1. Configure Plot', desc: 'Pick crop, soil, area, location, planting date & irrigation.' },
            { step: '2. Run What-If', desc: 'Compare Baseline vs Modified scenarios in the Simulation Lab.' },
            { step: '3. Review & Export', desc: 'Check stress gauges, insights, history & download a PDF report.' }
          ].map((c) => (
            <div className="card card-cream" key={c.step}>
              <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>{c.step}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const weatherCurrent = weatherState.data?.current;
  const recentSims = simulations.slice(0, 4);

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Dashboard Overview</h1>
          <p className="section-desc">
            Active workspace snapshot for <strong>{activeFarm?.name}</strong> ({activeFarm?.location}).
          </p>
        </div>
        <div className="row">
          <Link to="/farms" className="btn btn-secondary">
            <PlusCircle size={16} /> Manage Farms
          </Link>
          <Link to="/simulation" className="btn btn-primary">
            <FlaskConical size={16} /> Open Simulation Lab
          </Link>
        </div>
      </div>

      <DisclaimerBanner compact />

      {/* KPI Cards */}
      <div className="grid grid-4">
        <div className="card stat-card">
          <div>
            <div className="stat-label">Total Farms</div>
            <div className="stat-value">{farms.length}</div>
            <div className="stat-meta">Stored locally in browser</div>
          </div>
          <div className="stat-icon">
            <Sprout size={21} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Total Simulations</div>
            <div className="stat-value">{simulations.length}</div>
            <div className="stat-meta">Saved comparison runs</div>
          </div>
          <div className="stat-icon">
            <FlaskConical size={21} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Active Farm</div>
            <div className="stat-value" style={{ fontSize: '1.15rem', lineHeight: 1.25 }}>
              {activeFarm?.name}
            </div>
            <div className="stat-meta">
              {activeFarm?.area} {activeFarm?.areaUnit} • {activeFarm?.soil} soil
            </div>
          </div>
          <div className="stat-icon">
            <CloudSun size={21} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Selected Crop</div>
            <div className="stat-value" style={{ fontSize: '1.35rem' }}>
              {activeFarm?.crop}
            </div>
            <div className="stat-meta">
              {activeFarm?.growthStage} • {activeFarm?.irrigationType}
            </div>
          </div>
          <div className="stat-icon">
            <ShieldAlert size={21} />
          </div>
        </div>
      </div>

      {/* Main Split: Digital Twin + Weather & Risk Overview */}
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Active Digital Farm Preview</h2>
              <p className="card-subtitle">
                {activeFarm?.crop} • {activeFarm?.soil} soil • {activeFarm?.irrigationType}
              </p>
            </div>
            <Link to="/virtual-farm" className="btn btn-sm btn-secondary">
              Full View <ArrowRight size={14} />
            </Link>
          </div>
          <VirtualFarmSVG
            farm={activeFarm}
            compact
            conditions={{
              temperature: weatherCurrent?.temperature ?? 29,
              rainfall: weatherCurrent?.rainfall ?? 0,
              humidity: weatherCurrent?.humidity ?? 60,
              condition: weatherCurrent?.condition ?? 'partly-cloudy'
            }}
          />
        </div>

        <div className="stack">
          {/* Weather Overview */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Weather Overview</h2>
                <p className="card-subtitle">
                  {weatherState.data?.location?.displayName || activeFarm?.location}
                </p>
              </div>
              <Link to="/weather" className="btn btn-sm btn-secondary">
                7-Day Forecast
              </Link>
            </div>

            {weatherState.loading ? (
              <div className="grid grid-3" style={{ gap: 10 }}>
                <div className="skeleton" style={{ height: 64 }} />
                <div className="skeleton" style={{ height: 64 }} />
                <div className="skeleton" style={{ height: 64 }} />
              </div>
            ) : weatherState.error ? (
              <div style={{ fontSize: '0.86rem', color: 'var(--risk-high-text)', background: 'var(--risk-high-bg)', padding: 12, borderRadius: 10 }}>
                {weatherState.error}
              </div>
            ) : weatherCurrent ? (
              <div className="grid grid-3" style={{ gap: 12 }}>
                <div style={{ background: 'var(--color-surface-muted)', padding: 12, borderRadius: 12 }}>
                  <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <Thermometer size={14} /> Temp
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-forest-dark)', marginTop: 4 }}>
                    {weatherCurrent.temperature}°C
                  </div>
                </div>
                <div style={{ background: 'var(--color-surface-muted)', padding: 12, borderRadius: 12 }}>
                  <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <Droplets size={14} /> Humidity
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-forest-dark)', marginTop: 4 }}>
                    {weatherCurrent.humidity}%
                  </div>
                </div>
                <div style={{ background: 'var(--color-surface-muted)', padding: 12, borderRadius: 12 }}>
                  <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <Wind size={14} /> 7-Day Rain
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-forest-dark)', marginTop: 4 }}>
                    {weatherState.data?.weeklyRainfallMm ?? 0} mm
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                No weather data loaded yet. Open the Weather Dashboard to retry.
              </p>
            )}
          </div>

          {/* Risk Overview */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Latest Risk Indicator Overview</h2>
                <p className="card-subtitle">
                  {latestSimulation
                    ? `Modified scenario for ${latestSimulation.farmSnapshot?.name} (${latestSimulation.farmSnapshot?.crop})`
                    : 'No simulation executed yet'}
                </p>
              </div>
              <Link to="/risk-analysis" className="btn btn-sm btn-secondary">
                Details
              </Link>
            </div>

            {latestSimulation ? (
              <div className="stack" style={{ gap: 12 }}>
                {[
                  { key: 'waterStress', label: 'Water Stress' },
                  { key: 'heatStress', label: 'Heat Stress' },
                  { key: 'excessMoisture', label: 'Excess Moisture' }
                ].map(({ key, label }) => {
                  const score = latestSimulation.modified.scores[key];
                  const level = latestSimulation.modified.levels[key];
                  const delta = latestSimulation.deltas[key];
                  const meta = getRiskMeta(level);
                  return (
                    <div key={key}>
                      <div className="row-between" style={{ marginBottom: 5, fontSize: '0.85rem' }}>
                        <span style={{ fontWeight: 600 }}>{label}</span>
                        <div className="row" style={{ gap: 8 }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                            {formatDelta(delta)} vs base
                          </span>
                          <span className={`badge ${meta.badgeClass}`}>
                            {score}/100 • {level}
                          </span>
                        </div>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${score}%`, background: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  Run your first Baseline vs Modified comparison to see illustrative risk scores.
                </span>
                <Link to="/simulation" className="btn btn-sm btn-accent">
                  Run Simulation
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Simulation Activity */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Simulation Activity</h2>
            <p className="card-subtitle">Latest what-if comparisons saved in your browser</p>
          </div>
          <Link to="/history" className="btn btn-sm btn-secondary">
            <History size={14} /> View All History
          </Link>
        </div>

        {recentSims.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', padding: '12px 0' }}>
            No simulations saved yet. Head over to the{' '}
            <Link to="/simulation" style={{ color: 'var(--color-forest)', fontWeight: 600, textDecoration: 'underline' }}>
              Simulation Lab
            </Link>{' '}
            to run your first comparison.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Farm</th>
                  <th>Crop</th>
                  <th>Water Stress</th>
                  <th>Heat Stress</th>
                  <th>Excess Moisture</th>
                </tr>
              </thead>
              <tbody>
                {recentSims.map((sim) => (
                  <tr key={sim.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      {formatDateTime(sim.createdAt)}
                    </td>
                    <td style={{ fontWeight: 600 }}>{sim.farmSnapshot?.name}</td>
                    <td>{sim.farmSnapshot?.crop}</td>
                    <td>
                      <span className={`badge ${getRiskMeta(sim.modified.levels.waterStress).badgeClass}`}>
                        {sim.modified.scores.waterStress} ({formatDelta(sim.deltas.waterStress)})
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getRiskMeta(sim.modified.levels.heatStress).badgeClass}`}>
                        {sim.modified.scores.heatStress} ({formatDelta(sim.deltas.heatStress)})
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getRiskMeta(sim.modified.levels.excessMoisture).badgeClass}`}>
                        {sim.modified.scores.excessMoisture} ({formatDelta(sim.deltas.excessMoisture)})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
