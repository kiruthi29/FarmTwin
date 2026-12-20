import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FlaskConical,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  AlertTriangle,
  FileDown,
  MessageSquareText
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { generateInsights } from '../engine/insights';
import DisclaimerBanner from '../components/DisclaimerBanner';
import EmptyState from '../components/EmptyState';
import { formatDateTime, formatDelta, getRiskMeta } from '../utils/formatters';

export default function InsightsPage() {
  const { latestSimulation, simulations, selectSimulationForAnalysis } = useFarm();

  if (!latestSimulation) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">AI Insights (Decision Assistant)</h1>
            <p className="section-desc">
              Plain-language explanations generated strictly from your simulation numbers via
              transparent template logic.
            </p>
          </div>
        </div>
        <DisclaimerBanner />
        <EmptyState
          icon={Sparkles}
          title="No simulation selected for explanation"
          description="Run a scenario comparison in the Simulation Lab to generate transparent, input-based observations."
          action={
            <Link to="/simulation" className="btn btn-primary">
              <FlaskConical size={16} /> Open Simulation Lab
            </Link>
          }
        />
      </div>
    );
  }

  const insights = generateInsights(latestSimulation);

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">AI Insights — Decision Assistant</h1>
          <p className="section-desc">
            Template-based reasoning derived ONLY from your entered inputs and computed scores for{' '}
            <strong>{latestSimulation.farmSnapshot?.name}</strong> ({formatDateTime(latestSimulation.createdAt)}).
          </p>
        </div>
        <div className="row">
          {simulations.length > 1 && (
            <select
              className="form-select"
              style={{ width: 'auto', maxWidth: 260 }}
              value={latestSimulation.id}
              onChange={(e) => selectSimulationForAnalysis(e.target.value)}
            >
              {simulations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.farmSnapshot?.name} — {s.farmSnapshot?.crop} ({formatDateTime(s.createdAt)})
                </option>
              ))}
            </select>
          )}
          <Link to="/reports" className="btn btn-primary btn-sm">
            <FileDown size={14} /> Export PDF
          </Link>
        </div>
      </div>

      <DisclaimerBanner extraText="Explanations are deterministic template summaries of your scenario inputs—no generative AI hallucinations, no guaranteed yield claims, and no unsupported agronomic prescriptions." />

      {/* Headline Card */}
      <div className="card card-forest">
        <div className="row" style={{ gap: 8, color: '#B7E4C7', fontSize: '0.8rem', fontWeight: 700, marginBottom: 10 }}>
          <Sparkles size={16} /> Executive Comparison Summary
        </div>
        <h2 style={{ fontSize: '1.35rem', color: '#FFFFFF', lineHeight: 1.4 }}>{insights.headline}</h2>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {insights.summaryBullets.map((bullet, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: '0.9rem',
                color: 'rgba(254,250,224,0.92)'
              }}
            >
              <MessageSquareText size={16} style={{ color: '#74C69D', flexShrink: 0, marginTop: 3 }} />
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Indicator Drivers */}
      <div>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Indicator-by-Indicator Drivers</h2>
        <div className="grid grid-3">
          {insights.driverCards.map((d) => {
            const meta = getRiskMeta(d.level);
            const Icon =
              d.direction === 'increased'
                ? ArrowUpRight
                : d.direction === 'decreased'
                ? ArrowDownRight
                : Minus;
            return (
              <div className="card" key={d.metric}>
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <h3 style={{ fontSize: '1.02rem' }}>{d.metric}</h3>
                  <span className={`badge ${meta.badgeClass}`}>{d.level}</span>
                </div>
                <div className="row" style={{ gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: '1.55rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--color-forest-dark)' }}>
                    {d.modified}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                    (base {d.baseline})
                  </span>
                  <span
                    className="row"
                    style={{
                      gap: 2,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: d.delta > 0 ? '#A4262C' : d.delta < 0 ? '#1B6B44' : 'var(--color-text-muted)'
                    }}
                  >
                    <Icon size={15} /> {formatDelta(d.delta)}
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                  {d.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Watchouts */}
      {insights.watchouts.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid #D48806', background: '#FFFDF5' }}>
          <div className="row" style={{ gap: 8, marginBottom: 12, color: '#946200', fontWeight: 700 }}>
            <AlertTriangle size={18} />
            <span>Model Threshold Notes (High-Band Indicators &amp; Config Warnings)</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
            {insights.watchouts.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Entered Inputs Comparison */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Exact Inputs Behind These Observations</h3>
            <p className="card-subtitle">Every explanation above is computed from these values</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Input Variable</th>
                <th>Baseline</th>
                <th>Modified</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {[
                { key: 'temperature', label: 'Temperature', unit: '°C' },
                { key: 'rainfall', label: 'Rainfall (weekly)', unit: 'mm' },
                { key: 'soilMoisture', label: 'Soil Moisture', unit: '%' },
                { key: 'irrigation', label: 'Irrigation (weekly)', unit: 'mm' },
                { key: 'humidity', label: 'Relative Humidity', unit: '%' }
              ].map((row) => (
                <tr key={row.key}>
                  <td style={{ fontWeight: 600 }}>{row.label}</td>
                  <td>
                    {latestSimulation.baseline.inputs[row.key]} {row.unit}
                  </td>
                  <td>
                    {latestSimulation.modified.inputs[row.key]} {row.unit}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--color-forest)' }}>
                    {formatDelta(latestSimulation.inputDeltas[row.key])} {row.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
