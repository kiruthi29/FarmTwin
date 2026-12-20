import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { History, Trash2, Eye, FlaskConical, X, FileDown, ShieldAlert } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import EmptyState from '../components/EmptyState';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { formatDateTime, formatDelta, getRiskMeta } from '../utils/formatters';

export default function HistoryPage() {
  const { simulations, deleteSimulation, selectSimulationForAnalysis } = useFarm();
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete this simulation record for "${name}"?`)) {
      deleteSimulation(id);
      if (selected?.id === id) setSelected(null);
    }
  };

  const openInPage = (sim, path) => {
    selectSimulationForAnalysis(sim.id);
    setSelected(null);
    navigate(path);
  };

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Simulation History</h1>
          <p className="section-desc">
            Every Baseline vs Modified run is stored locally in your browser. Click any entry to
            inspect inputs, scores, and deltas.
          </p>
        </div>
        <Link to="/simulation" className="btn btn-primary btn-sm">
          <FlaskConical size={15} /> New Simulation
        </Link>
      </div>

      <DisclaimerBanner compact />

      {simulations.length === 0 ? (
        <EmptyState
          icon={History}
          title="No saved simulations yet"
          description="Run your first scenario comparison in the Simulation Lab and it will automatically appear here."
          action={
            <Link to="/simulation" className="btn btn-primary">
              <FlaskConical size={16} /> Go to Simulation Lab
            </Link>
          }
        />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Farm</th>
                  <th>Crop / Soil</th>
                  <th>Temp (Base → Mod)</th>
                  <th>Rain (Base → Mod)</th>
                  <th>Water Stress</th>
                  <th>Heat Stress</th>
                  <th>Excess Moist.</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {simulations.map((sim) => (
                  <tr key={sim.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(sim)}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {formatDateTime(sim.createdAt)}
                    </td>
                    <td style={{ fontWeight: 600 }}>{sim.farmSnapshot?.name}</td>
                    <td style={{ fontSize: '0.84rem' }}>
                      {sim.farmSnapshot?.crop} / {sim.farmSnapshot?.soil}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                      {sim.baseline.inputs.temperature}° → {sim.modified.inputs.temperature}°C
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                      {sim.baseline.inputs.rainfall} → {sim.modified.inputs.rainfall} mm
                    </td>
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
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setSelected(sim)}
                          title="Inspect run"
                          aria-label="Inspect run"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => handleDelete(sim.id, sim.farmSnapshot?.name)}
                          title="Delete run"
                          aria-label="Delete run"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h2 className="card-title">{selected.farmSnapshot?.name} — Simulation Snapshot</h2>
                <p className="card-subtitle">
                  {selected.farmSnapshot?.crop} • {selected.farmSnapshot?.soil} soil •{' '}
                  {selected.farmSnapshot?.irrigationType} • {formatDateTime(selected.createdAt)}
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSelected(null)}>
                <X size={17} />
              </button>
            </div>

            <DisclaimerBanner compact />

            <div className="table-wrap" style={{ marginBottom: 18 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Input</th>
                    <th>Baseline</th>
                    <th>Modified</th>
                    <th>Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { k: 'temperature', l: 'Temperature', u: '°C' },
                    { k: 'rainfall', l: 'Rainfall', u: 'mm' },
                    { k: 'soilMoisture', l: 'Soil Moisture', u: '%' },
                    { k: 'irrigation', l: 'Irrigation', u: 'mm' },
                    { k: 'humidity', l: 'Humidity', u: '%' }
                  ].map((r) => (
                    <tr key={r.k}>
                      <td style={{ fontWeight: 600 }}>{r.l}</td>
                      <td>
                        {selected.baseline.inputs[r.k]} {r.u}
                      </td>
                      <td>
                        {selected.modified.inputs[r.k]} {r.u}
                      </td>
                      <td>
                        {formatDelta(selected.inputDeltas[r.k])} {r.u}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-3" style={{ gap: 12, marginBottom: 20 }}>
              {[
                { k: 'waterStress', l: 'Water Stress' },
                { k: 'heatStress', l: 'Heat Stress' },
                { k: 'excessMoisture', l: 'Excess Moisture' }
              ].map((m) => (
                <div
                  key={m.k}
                  style={{
                    background: 'var(--color-surface-muted)',
                    borderRadius: 12,
                    padding: 14,
                    border: '1px solid var(--color-border-light)'
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                    {m.l}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, margin: '4px 0' }}>
                    {selected.modified.scores[m.k]}
                    <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                      {' '}
                      (base {selected.baseline.scores[m.k]})
                    </span>
                  </div>
                  <span className={`badge ${getRiskMeta(selected.modified.levels[m.k]).badgeClass}`}>
                    {selected.modified.levels[m.k]} • {formatDelta(selected.deltas[m.k])}
                  </span>
                </div>
              ))}
            </div>

            <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openInPage(selected, '/risk-analysis')}
              >
                <ShieldAlert size={14} /> View in Risk Analysis
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openInPage(selected, '/reports')}
              >
                <FileDown size={14} /> Open in PDF Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
