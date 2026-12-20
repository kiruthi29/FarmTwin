import React from 'react';
import { AlertCircle, ShieldCheck, BookOpen, FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SIMULATION_CONFIG } from '../engine/simulation';

const LIMITATIONS = [
  {
    title: 'Prototype Rule-Based Formulas',
    desc: 'All Water Stress, Heat Stress, and Excess Moisture scores (0–100) are calculated using transparent, editable linear heuristics in src/engine/simulation.js. They are illustrative comparison indicators, not peer-reviewed biophysical models.'
  },
  {
    title: 'No Yield Predictions or Guarantees',
    desc: 'FarmTwin does not estimate tonnes/hectare, harvest revenue, or guaranteed crop outcomes. Real-world agricultural outcomes depend heavily on cultivar, field management, soil biology, and unexpected weather events.'
  },
  {
    title: 'Simplified Agronomic Variables',
    desc: 'Current inputs cover temperature, weekly rainfall, soil moisture, irrigation, and humidity plus coarse crop/soil/stage presets. The prototype omits NPK nutrient levels, soil pH, salinity, pests, diseases, weeds, and solar radiation.'
  },
  {
    title: 'Unvalidated Threshold Constants',
    desc: 'Crop optimal temperature ranges, water-need benchmarks, and soil retention/drainage multipliers are generalized reference values meant for hackathon demonstrations and educational exploration.'
  },
  {
    title: 'Browser-Only Persistence',
    desc: 'Farms, simulation history, and weather cache are stored in your browser localStorage via src/services/storage.js. Clearing site data removes stored entries, and records do not sync across devices.'
  },
  {
    title: 'Weather Forecast Dependency',
    desc: 'Live forecasts depend on the free Open-Meteo geocoding and forecast APIs. City-level coordinates may differ from microclimate conditions on a specific farm plot.'
  }
];

export default function LimitationsPage() {
  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Scope, Assumptions &amp; Limitations</h1>
          <p className="section-desc">
            Scientific honesty is a core principle of FarmTwin. Review what this prototype does—and
            what it deliberately does not claim to do.
          </p>
        </div>
        <Link to="/simulation" className="btn btn-primary btn-sm">
          <FlaskConical size={15} /> Back to Simulation Lab
        </Link>
      </div>

      <div className="card card-cream" style={{ borderLeft: '4px solid var(--color-forest)' }}>
        <div className="row" style={{ gap: 10, marginBottom: 8, color: 'var(--color-forest-dark)', fontWeight: 700 }}>
          <ShieldCheck size={20} color="var(--color-forest)" />
          <span>Explicit Prototype Statement</span>
        </div>
        <p style={{ fontSize: '0.94rem', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
          FarmTwin outputs are <strong>illustrative scores from a rule-based prototype, not scientifically validated predictions</strong>. They should be used for scenario exploration, classroom learning, and hackathon demonstration—not as standalone operational advice for commercial farming decisions.
        </p>
      </div>

      <div className="grid grid-2">
        {LIMITATIONS.map((item) => (
          <div className="card" key={item.title}>
            <div className="row" style={{ gap: 8, marginBottom: 8 }}>
              <AlertCircle size={18} color="var(--color-forest)" />
              <h2 className="card-title">{item.title}</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Current Editable Formula Constants</h2>
            <p className="card-subtitle">
              Live snapshot of <code style={{ fontWeight: 600 }}>SIMULATION_CONFIG</code> in{' '}
              <code>src/engine/simulation.js</code>
            </p>
          </div>
          <BookOpen size={20} color="var(--color-forest)" />
        </div>
        <pre
          style={{
            background: '#122E22',
            color: '#FEFAE0',
            padding: 16,
            borderRadius: 12,
            fontSize: '0.8rem',
            lineHeight: 1.55,
            overflowX: 'auto',
            margin: 0
          }}
        >
          {JSON.stringify(SIMULATION_CONFIG, null, 2)}
        </pre>
      </div>
    </div>
  );
}
