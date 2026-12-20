import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Droplets, Flame, Waves, FlaskConical, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useFarm } from '../context/FarmContext';
import RiskGauge from '../components/RiskGauge';
import DisclaimerBanner from '../components/DisclaimerBanner';
import EmptyState from '../components/EmptyState';
import { formatDelta, formatDateTime, getRiskMeta } from '../utils/formatters';

export default function RiskAnalysisPage() {
  const { latestSimulation, simulations, selectSimulationForAnalysis } = useFarm();

  if (!latestSimulation) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">Risk Analysis</h1>
            <p className="section-desc">
              Detailed breakdown of Water Stress, Heat Stress, and Excess Moisture indicators.
            </p>
          </div>
        </div>
        <DisclaimerBanner />
        <EmptyState
          icon={ShieldAlert}
          title="No simulation results to analyze yet"
          description="Run a Baseline vs Modified scenario in the Simulation Lab to inspect risk gauges and comparison charts."
          action={
            <Link to="/simulation" className="btn btn-primary">
              <FlaskConical size={16} /> Go to Simulation Lab
            </Link>
          }
        />
      </div>
    );
  }

  const sim = latestSimulation;

  const cards = [
    {
      key: 'waterStress',
      title: 'Water Stress',
      icon: Droplets,
      explanation: sim.modified.explanations.water,
      baselineScore: sim.baseline.scores.waterStress,
      modifiedScore: sim.modified.scores.waterStress,
      level: sim.modified.levels.waterStress,
      delta: sim.deltas.waterStress
    },
    {
      key: 'heatStress',
      title: 'Heat Stress',
      icon: Flame,
      explanation: sim.modified.explanations.heat,
      baselineScore: sim.baseline.scores.heatStress,
      modifiedScore: sim.modified.scores.heatStress,
      level: sim.modified.levels.heatStress,
      delta: sim.deltas.heatStress
    },
    {
      key: 'excessMoisture',
      title: 'Excess Moisture',
      icon: Waves,
      explanation: sim.modified.explanations.excessMoisture,
      baselineScore: sim.baseline.scores.excessMoisture,
      modifiedScore: sim.modified.scores.excessMoisture,
      level: sim.modified.levels.excessMoisture,
      delta: sim.deltas.excessMoisture
    }
  ];

  const chartData = [
    {
      name: 'Water Stress',
      Baseline: sim.baseline.scores.waterStress,
      Modified: sim.modified.scores.waterStress
    },
    {
      name: 'Heat Stress',
      Baseline: sim.baseline.scores.heatStress,
      Modified: sim.modified.scores.heatStress
    },
    {
      name: 'Excess Moisture',
      Baseline: sim.baseline.scores.excessMoisture,
      Modified: sim.modified.scores.excessMoisture
    }
  ];

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Risk Indicator Analysis</h1>
          <p className="section-desc">
            Viewing run for <strong>{sim.farmSnapshot?.name}</strong> ({sim.farmSnapshot?.crop} •{' '}
            {sim.farmSnapshot?.soil} soil) saved on {formatDateTime(sim.createdAt)}.
          </p>
        </div>
        <div className="row">
          {simulations.length > 1 && (
            <select
              className="form-select"
              style={{ width: 'auto', maxWidth: 260 }}
              value={sim.id}
              onChange={(e) => selectSimulationForAnalysis(e.target.value)}
              aria-label="Choose simulation snapshot"
            >
              {simulations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.farmSnapshot?.name} — {s.farmSnapshot?.crop} ({formatDateTime(s.createdAt)})
                </option>
              ))}
            </select>
          )}
          <Link to="/insights" className="btn btn-primary btn-sm">
            AI Insights <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <DisclaimerBanner extraText="Risk bands: Low (0–33), Moderate (34–66), High (67–100)." />

      {/* Three Separate Risk Cards */}
      <div className="grid grid-3">
        {cards.map((c) => {
          const Icon = c.icon;
          const meta = getRiskMeta(c.level);
          return (
            <div className="card" key={c.key} style={{ borderTop: `4px solid ${meta.color}` }}>
              <div className="row-between" style={{ marginBottom: 14 }}>
                <div className="row" style={{ gap: 8 }}>
                  <div className="stat-icon" style={{ width: 36, height: 36, background: meta.softBg, color: meta.color }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h2 className="card-title">{c.title}</h2>
                    <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                      Modified scenario
                    </span>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: c.delta > 0 ? '#A4262C' : c.delta < 0 ? '#1B6B44' : 'var(--color-text-muted)'
                  }}
                >
                  {formatDelta(c.delta)} vs base
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0 14px' }}>
                <RiskGauge score={c.modifiedScore} level={c.level} label={c.title} />
              </div>

              <div className="kv-row" style={{ padding: '7px 0', fontSize: '0.82rem' }}>
                <span className="kv-key">Baseline Score</span>
                <span className="kv-val">
                  {c.baselineScore} / 100 ({sim.baseline.levels[c.key]})
                </span>
              </div>
              <div className="kv-row" style={{ padding: '7px 0', fontSize: '0.82rem', border: 'none' }}>
                <span className="kv-key">Modified Score</span>
                <span className="kv-val">
                  {c.modifiedScore} / 100 ({c.level})
                </span>
              </div>

              <div
                style={{
                  marginTop: 12,
                  padding: '11px 12px',
                  borderRadius: 10,
                  background: 'var(--color-surface-muted)',
                  fontSize: '0.82rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.5
                }}
              >
                {c.explanation}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bar & Radar Charts */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Baseline vs Modified (Bar Chart)</h3>
              <p className="card-subtitle">Direct indicator comparison on 0–100 scale</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9E4D0" />
                <XAxis dataKey="name" tick={{ fill: '#485B51', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#485B51', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #DDD7C2' }} />
                <Legend />
                <Bar dataKey="Baseline" fill="#1B4332" radius={[8, 8, 0, 0]} maxBarSize={54} />
                <Bar dataKey="Modified" fill="#52B788" radius={[8, 8, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Stress Profile (Radar Chart)</h3>
              <p className="card-subtitle">Shape comparison across the three stress dimensions</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData} outerRadius="72%">
                <PolarGrid stroke="#DDD7C2" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#485B51', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar
                  name="Baseline"
                  dataKey="Baseline"
                  stroke="#1B4332"
                  fill="#1B4332"
                  fillOpacity={0.28}
                />
                <Radar
                  name="Modified"
                  dataKey="Modified"
                  stroke="#52B788"
                  fill="#52B788"
                  fillOpacity={0.34}
                />
                <Legend />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #DDD7C2' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
