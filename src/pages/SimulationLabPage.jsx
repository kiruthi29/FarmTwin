import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  Thermometer,
  CloudRain,
  Droplets,
  Waves,
  Wind,
  Play,
  RotateCcw,
  CloudSun,
  ArrowRight,
  Sprout,
  Sparkles,
  Copy
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useFarm } from '../context/FarmContext';
import { runComparisonSimulation } from '../engine/simulation';
import { DEFAULT_SCENARIO_INPUTS, SCENARIO_BOUNDS } from '../utils/constants';
import { formatDelta, getRiskMeta } from '../utils/formatters';
import ScenarioSlider from '../components/ScenarioSlider';
import DisclaimerBanner from '../components/DisclaimerBanner';
import EmptyState from '../components/EmptyState';

export default function SimulationLabPage() {
  const { activeFarm, weatherState, saveSimulation, latestSimulation, loadSampleFarm, showToast } =
    useFarm();

  const [baseline, setBaseline] = useState({ ...DEFAULT_SCENARIO_INPUTS });
  const [modified, setModified] = useState({
    ...DEFAULT_SCENARIO_INPUTS,
    temperature: DEFAULT_SCENARIO_INPUTS.temperature + 4,
    rainfall: Math.max(0, DEFAULT_SCENARIO_INPUTS.rainfall - 16),
    irrigation: Math.max(0, DEFAULT_SCENARIO_INPUTS.irrigation - 8),
    soilMoisture: Math.max(10, DEFAULT_SCENARIO_INPUTS.soilMoisture - 14)
  });

  const [result, setResult] = useState(
    latestSimulation && latestSimulation.farmSnapshot?.id === activeFarm?.id
      ? latestSimulation
      : null
  );

  // When active farm switches, clear stale run view unless matching
  useEffect(() => {
    if (latestSimulation && activeFarm && latestSimulation.farmSnapshot?.id === activeFarm.id) {
      setResult(latestSimulation);
      setBaseline({ ...latestSimulation.baseline.inputs });
      setModified({ ...latestSimulation.modified.inputs });
    }
  }, [activeFarm?.id, latestSimulation?.id]);

  if (!activeFarm) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">Simulation Lab</h1>
            <p className="section-desc">Compare Baseline vs Modified what-if scenarios.</p>
          </div>
        </div>
        <EmptyState
          icon={Sprout}
          title="Create a farm to unlock the Simulation Lab"
          description="The rule-based simulation engine uses your farm's crop, soil, irrigation type, and growth stage to calculate comparative stress indicators."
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

  const handlePrefillWeather = () => {
    const cur = weatherState.data?.current;
    if (!cur) {
      showToast('Live weather is not loaded yet. Visit the Weather page or retry.');
      return;
    }
    const weeklyRain = Math.min(140, Math.round(weatherState.data?.weeklyRainfallMm ?? cur.rainfall * 7));
    const nextBase = {
      ...baseline,
      temperature: Math.max(5, Math.min(48, Math.round(cur.temperature * 2) / 2)),
      rainfall: weeklyRain,
      humidity: Math.max(10, Math.min(100, Math.round(cur.humidity)))
    };
    setBaseline(nextBase);
    showToast(`Baseline pre-filled from live ${weatherState.data.location.name} weather`);
  };

  const handleCopyBaseToMod = () => {
    setModified({ ...baseline });
    showToast('Copied Baseline inputs to Modified scenario');
  };

  const handleReset = () => {
    setBaseline({ ...DEFAULT_SCENARIO_INPUTS });
    setModified({
      ...DEFAULT_SCENARIO_INPUTS,
      temperature: DEFAULT_SCENARIO_INPUTS.temperature + 4,
      rainfall: Math.max(0, DEFAULT_SCENARIO_INPUTS.rainfall - 16),
      irrigation: Math.max(0, DEFAULT_SCENARIO_INPUTS.irrigation - 8),
      soilMoisture: Math.max(10, DEFAULT_SCENARIO_INPUTS.soilMoisture - 14)
    });
  };

  const handleRunSimulation = () => {
    const output = runComparisonSimulation(baseline, modified, activeFarm);
    const farmSnapshot = {
      id: activeFarm.id,
      name: activeFarm.name,
      location: activeFarm.location,
      area: activeFarm.area,
      areaUnit: activeFarm.areaUnit,
      crop: activeFarm.crop,
      soil: activeFarm.soil,
      irrigationType: activeFarm.irrigationType,
      growthStage: activeFarm.growthStage,
      plantingDate: activeFarm.plantingDate
    };
    const saved = saveSimulation({
      farmSnapshot,
      ...output
    });
    setResult(saved);
  };

  const chartData = result
    ? [
        {
          indicator: 'Water Stress',
          Baseline: result.baseline.scores.waterStress,
          Modified: result.modified.scores.waterStress
        },
        {
          indicator: 'Heat Stress',
          Baseline: result.baseline.scores.heatStress,
          Modified: result.modified.scores.heatStress
        },
        {
          indicator: 'Excess Moisture',
          Baseline: result.baseline.scores.excessMoisture,
          Modified: result.modified.scores.excessMoisture
        },
        {
          indicator: 'Overall Index',
          Baseline: result.baseline.scores.overallStress,
          Modified: result.modified.scores.overallStress
        }
      ]
    : [];

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">What-If Simulation Lab</h1>
          <p className="section-desc">
            Active Farm: <strong>{activeFarm.name}</strong> • {activeFarm.crop} •{' '}
            {activeFarm.soil} soil • {activeFarm.irrigationType} • {activeFarm.growthStage}
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handlePrefillWeather}
            disabled={weatherState.loading}
          >
            <CloudSun size={15} />
            {weatherState.data ? 'Pre-fill from Live Weather' : 'Weather Loading...'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <DisclaimerBanner extraText="Adjust the sliders and press Run Simulation to calculate new scores using src/engine/simulation.js." />

      {/* Side-by-side Scenario Panels */}
      <div className="grid grid-2">
        {/* Baseline Panel */}
        <div className="card" style={{ borderTop: '4px solid var(--color-forest)' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Baseline Scenario</h2>
              <p className="card-subtitle">Current or reference field conditions</p>
            </div>
            <span className="badge badge-forest">Baseline</span>
          </div>
          <div className="stack" style={{ gap: 11 }}>
            <ScenarioSlider
              icon={Thermometer}
              label={SCENARIO_BOUNDS.temperature.label}
              value={baseline.temperature}
              {...SCENARIO_BOUNDS.temperature}
              onChange={(v) => setBaseline((p) => ({ ...p, temperature: v }))}
              variant="baseline"
            />
            <ScenarioSlider
              icon={CloudRain}
              label={SCENARIO_BOUNDS.rainfall.label}
              value={baseline.rainfall}
              {...SCENARIO_BOUNDS.rainfall}
              onChange={(v) => setBaseline((p) => ({ ...p, rainfall: v }))}
              variant="baseline"
            />
            <ScenarioSlider
              icon={Droplets}
              label={SCENARIO_BOUNDS.soilMoisture.label}
              value={baseline.soilMoisture}
              {...SCENARIO_BOUNDS.soilMoisture}
              onChange={(v) => setBaseline((p) => ({ ...p, soilMoisture: v }))}
              variant="baseline"
            />
            <ScenarioSlider
              icon={Waves}
              label={SCENARIO_BOUNDS.irrigation.label}
              value={baseline.irrigation}
              {...SCENARIO_BOUNDS.irrigation}
              onChange={(v) => setBaseline((p) => ({ ...p, irrigation: v }))}
              variant="baseline"
            />
            <ScenarioSlider
              icon={Wind}
              label={SCENARIO_BOUNDS.humidity.label}
              value={baseline.humidity}
              {...SCENARIO_BOUNDS.humidity}
              onChange={(v) => setBaseline((p) => ({ ...p, humidity: v }))}
              variant="baseline"
            />
          </div>
        </div>

        {/* Modified Panel */}
        <div className="card" style={{ borderTop: '4px solid var(--color-leaf)' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Modified (What-If) Scenario</h2>
              <p className="card-subtitle">Test hypothetical weather or irrigation changes</p>
            </div>
            <button type="button" className="btn btn-sm btn-ghost" onClick={handleCopyBaseToMod}>
              <Copy size={13} /> Copy Base
            </button>
          </div>
          <div className="stack" style={{ gap: 11 }}>
            <ScenarioSlider
              icon={Thermometer}
              label={SCENARIO_BOUNDS.temperature.label}
              value={modified.temperature}
              baselineValue={baseline.temperature}
              {...SCENARIO_BOUNDS.temperature}
              onChange={(v) => setModified((p) => ({ ...p, temperature: v }))}
              variant="modified"
            />
            <ScenarioSlider
              icon={CloudRain}
              label={SCENARIO_BOUNDS.rainfall.label}
              value={modified.rainfall}
              baselineValue={baseline.rainfall}
              {...SCENARIO_BOUNDS.rainfall}
              onChange={(v) => setModified((p) => ({ ...p, rainfall: v }))}
              variant="modified"
            />
            <ScenarioSlider
              icon={Droplets}
              label={SCENARIO_BOUNDS.soilMoisture.label}
              value={modified.soilMoisture}
              baselineValue={baseline.soilMoisture}
              {...SCENARIO_BOUNDS.soilMoisture}
              onChange={(v) => setModified((p) => ({ ...p, soilMoisture: v }))}
              variant="modified"
            />
            <ScenarioSlider
              icon={Waves}
              label={SCENARIO_BOUNDS.irrigation.label}
              value={modified.irrigation}
              baselineValue={baseline.irrigation}
              {...SCENARIO_BOUNDS.irrigation}
              onChange={(v) => setModified((p) => ({ ...p, irrigation: v }))}
              variant="modified"
            />
            <ScenarioSlider
              icon={Wind}
              label={SCENARIO_BOUNDS.humidity.label}
              value={modified.humidity}
              baselineValue={baseline.humidity}
              {...SCENARIO_BOUNDS.humidity}
              onChange={(v) => setModified((p) => ({ ...p, humidity: v }))}
              variant="modified"
            />
          </div>
        </div>
      </div>

      {/* Run Simulation Action Bar */}
      <div
        className="card card-cream"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: 'var(--color-forest-dark)' }}>
            Ready to compute illustrative comparison scores?
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
            Every run executes the transparent rule-based engine and saves the snapshot to Simulation History.
          </div>
        </div>
        <button type="button" className="btn btn-lg btn-primary" onClick={handleRunSimulation}>
          <Play size={18} fill="currentColor" /> Run Simulation
        </button>
      </div>

      {/* Results Area */}
      {result && (
        <div className="stack">
          <div className="row-between">
            <h2 style={{ fontSize: '1.35rem' }}>Side-by-Side Comparison Results</h2>
            <div className="row">
              <Link to="/risk-analysis" className="btn btn-sm btn-secondary">
                Risk Analysis <ArrowRight size={14} />
              </Link>
              <Link to="/insights" className="btn btn-sm btn-accent">
                AI Insights <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Score Comparison Cards */}
          <div className="grid grid-4">
            {[
              { key: 'waterStress', label: 'Water Stress' },
              { key: 'heatStress', label: 'Heat Stress' },
              { key: 'excessMoisture', label: 'Excess Moisture' },
              { key: 'overallStress', label: 'Overall Index' }
            ].map(({ key, label }) => {
              const baseScore = result.baseline.scores[key];
              const modScore = result.modified.scores[key];
              const delta = result.deltas[key];
              const meta = getRiskMeta(result.modified.levels[key]);
              return (
                <div className="card" key={key}>
                  <div className="row-between" style={{ marginBottom: 10 }}>
                    <span className="stat-label">{label}</span>
                    <span className={`badge ${meta.badgeClass}`}>{result.modified.levels[key]}</span>
                  </div>
                  <div className="row" style={{ alignItems: 'baseline', gap: 10 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: 'var(--color-forest-dark)' }}>
                      {modScore}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      vs {baseScore} base
                    </span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: '0.82rem', fontWeight: 700, color: delta > 0 ? '#A4262C' : delta < 0 ? '#1B6B44' : 'var(--color-text-muted)' }}>
                    Delta: {formatDelta(delta)} pts
                    {delta > 0 ? ' (higher indicator)' : delta < 0 ? ' (lower indicator)' : ' (no change)'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chart */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Baseline vs Modified Stress Indicators (0–100)</h3>
                <p className="card-subtitle">Lower score = lower modeled stress indicator under prototype rules</p>
              </div>
              <span className="badge badge-cream">Rule-Based v1.0</span>
            </div>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E4D0" />
                  <XAxis dataKey="indicator" tick={{ fill: '#485B51', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#485B51', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #DDD7C2',
                      boxShadow: '0 8px 20px rgba(27,67,50,0.12)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="Baseline" fill="#1B4332" radius={[8, 8, 0, 0]} maxBarSize={56} />
                  <Bar dataKey="Modified" fill="#52B788" radius={[8, 8, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Formula Transparency Table */}
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Intermediate Calculation Breakdown</h3>
                <p className="card-subtitle">
                  Shows the exact intermediate values computed by the prototype formulas
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Baseline</th>
                    <th>Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Crop Ref. Water Need (stage-adjusted)</td>
                    <td>{result.baseline.intermediate.targetWaterNeedMm} mm/wk</td>
                    <td>{result.modified.intermediate.targetWaterNeedMm} mm/wk</td>
                  </tr>
                  <tr>
                    <td>Effective Irrigation (efficiency ×{result.baseline.intermediate.irrigationEfficiency})</td>
                    <td>{result.baseline.intermediate.effectiveIrrigationMm} mm</td>
                    <td>{result.modified.intermediate.effectiveIrrigationMm} mm</td>
                  </tr>
                  <tr>
                    <td>Soil Moisture Buffer</td>
                    <td>{result.baseline.intermediate.moistureBufferMm} mm eq.</td>
                    <td>{result.modified.intermediate.moistureBufferMm} mm eq.</td>
                  </tr>
                  <tr>
                    <td>Effective Total Supply (soil retention ×{result.baseline.intermediate.waterHoldingFactor})</td>
                    <td>{result.baseline.intermediate.effectiveSupplyMm} mm eq.</td>
                    <td>{result.modified.intermediate.effectiveSupplyMm} mm eq.</td>
                  </tr>
                  <tr>
                    <td>Modeled Water Deficit</td>
                    <td>{result.baseline.intermediate.deficitMm} mm eq.</td>
                    <td>{result.modified.intermediate.deficitMm} mm eq.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
