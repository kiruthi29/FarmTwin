import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ArrowRight,
  FlaskConical,
  ShieldAlert,
  CloudSun,
  FileDown,
  Sparkles,
  Eye,
  BrainCircuit,
  AlertTriangle,
  CheckCircle2,
  Layers,
  SlidersHorizontal,
  BarChart3
} from 'lucide-react';
import { CROP_LIST } from '../data/crops';

const FEATURES = [
  {
    icon: Eye,
    title: 'Interactive Digital Farm Twin',
    desc: 'Visualize soil texture, crop growth stage, irrigation method, and sky conditions in an animated 2D SVG field twin.'
  },
  {
    icon: FlaskConical,
    title: 'Baseline vs Modified Lab',
    desc: 'Adjust temperature, rainfall, soil moisture, irrigation, and humidity side-by-side to compare rule-based stress indicators.'
  },
  {
    icon: ShieldAlert,
    title: 'Three Stress Indicators',
    desc: 'Inspect Water Stress, Heat Stress, and Excess Moisture scores (0–100) with Low/Moderate/High risk gauges and deltas.'
  },
  {
    icon: Sparkles,
    title: 'Transparent Insights Engine',
    desc: 'Plain-language template explanations derived strictly from your entered inputs—zero hallucinated advice or yield claims.'
  },
  {
    icon: CloudSun,
    title: 'Live Open-Meteo Weather',
    desc: 'Geocode your farm location and fetch 7-day forecasts directly in the browser with no API keys required.'
  },
  {
    icon: FileDown,
    title: 'Downloadable PDF Reports',
    desc: 'Export complete scenario snapshots—inputs, charts, gauges, explanations, and prototype limitations—for presentations.'
  }
];

const STEPS = [
  {
    num: '01',
    icon: Layers,
    title: 'Create Your Virtual Farm',
    desc: 'Enter location, plot size, crop, soil type, planting date, irrigation method, and growth stage—or load a demo farm in one click.'
  },
  {
    num: '02',
    icon: SlidersHorizontal,
    title: 'Configure Baseline & What-If',
    desc: 'Pre-fill Baseline from live Open-Meteo weather, then adjust sliders in the Modified scenario to explore changing conditions.'
  },
  {
    num: '03',
    icon: BarChart3,
    title: 'Compare Indicators & Export',
    desc: 'Inspect side-by-side stress scores, charts, plain-language reasoning, and save every run to history or download a PDF report.'
  }
];

export default function LandingPage() {
  return (
    <div className="landing-root">
      {/* Top Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="row" style={{ gap: 10 }}>
            <div className="brand-mark" style={{ width: 38, height: 38 }}>
              <Sprout size={21} color="#122E22" strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--color-forest-dark)', lineHeight: 1 }}>
                FarmTwin
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                Explore Before You Cultivate.
              </div>
            </div>
          </Link>

          <div className="landing-links">
            <a href="#problem">Problem</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#crops">Supported Crops</a>
          </div>

          <div className="row" style={{ gap: 10 }}>
            <Link to="/simulation" className="btn btn-sm btn-secondary hide-xs">
              Simulation Lab
            </Link>
            <Link to="/dashboard" className="btn btn-sm btn-primary">
              Get Started <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="landing-hero">
        <div className="landing-container">
          <div className="landing-hero-grid">
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: 'rgba(82, 183, 136, 0.2)',
                  border: '1px solid rgba(116, 198, 157, 0.35)',
                  color: '#B7E4C7',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}
              >
                <Sprout size={14} /> Explore Before You Cultivate.
              </span>
              <h1>Your Farm. Your Digital Twin. Smarter Decisions.</h1>
              <p className="landing-hero-sub">
                FarmTwin is a browser-based agricultural virtual lab for college hackathons and
                education. Build a digital copy of a plot, pull live Open-Meteo weather, and run
                transparent Baseline vs What-If scenario comparisons—with zero backend and full
                scientific honesty.
              </p>

              <div className="row" style={{ marginTop: 28, gap: 12 }}>
                <Link to="/dashboard" className="btn btn-lg btn-accent">
                  Get Started <ArrowRight size={18} />
                </Link>
                <Link
                  to="/simulation"
                  className="btn btn-lg"
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#FEFAE0',
                    border: '1px solid rgba(254,250,224,0.28)'
                  }}
                >
                  <FlaskConical size={18} /> Try Simulation Lab
                </Link>
              </div>

              <div className="row" style={{ marginTop: 26, gap: 18, fontSize: '0.82rem', color: 'rgba(254,250,224,0.78)' }}>
                <span className="row" style={{ gap: 6 }}>
                  <CheckCircle2 size={15} color="#74C69D" /> 100% Browser-Side
                </span>
                <span className="row" style={{ gap: 6 }}>
                  <CheckCircle2 size={15} color="#74C69D" /> Free Open-Meteo API
                </span>
                <span className="row" style={{ gap: 6 }}>
                  <CheckCircle2 size={15} color="#74C69D" /> Transparent Rule Engine
                </span>
              </div>
            </div>

            {/* Hero Visual Preview */}
            <div className="hero-preview-card">
              <div className="row-between" style={{ marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#B7E4C7', fontWeight: 700 }}>
                    Live Twin Preview
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', marginTop: 2 }}>
                    Baseline vs What-If
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 99,
                    background: 'rgba(254,250,224,0.14)',
                    color: '#FEFAE0'
                  }}
                >
                  Illustrative Prototype
                </span>
              </div>

              {/* Mini SVG preview */}
              <svg viewBox="0 0 360 155" width="100%" style={{ borderRadius: 14, marginBottom: 14, background: '#E9E4D0' }}>
                <rect width="360" height="72" fill="#DCEEF5" />
                <circle cx="305" cy="34" r="18" fill="#F6C956" />
                <path d="M0 78 Q90 48 180 72 T360 66 L360 155 L0 155 Z" fill="#52B788" opacity="0.55" />
                <rect x="26" y="76" width="308" height="64" rx="10" fill="#7A5B43" stroke="#533E2E" strokeWidth="3" />
                {[0, 1, 2, 3].map((c) =>
                  [0, 1].map((r) => (
                    <g key={`${c}-${r}`} transform={`translate(${66 + c * 74}, ${106 + r * 24})`}>
                      <rect x="-28" y="-12" width="56" height="20" rx="4" fill="rgba(255,255,255,0.08)" />
                      <line x1="-12" y1="4" x2="-12" y2="-8" stroke="#52B788" strokeWidth="2.4" strokeLinecap="round" />
                      <line x1="0" y1="4" x2="0" y2="-10" stroke="#74C69D" strokeWidth="2.4" strokeLinecap="round" />
                      <line x1="12" y1="4" x2="12" y2="-7" stroke="#52B788" strokeWidth="2.4" strokeLinecap="round" />
                    </g>
                  ))
                )}
              </svg>

              <div className="grid grid-3" style={{ gap: 10 }}>
                {[
                  { label: 'Water Stress', val: '28', delta: '-14 vs base' },
                  { label: 'Heat Stress', val: '19', delta: '+4 vs base' },
                  { label: 'Excess Moist.', val: '12', delta: '-6 vs base' }
                ].map((m) => (
                  <div
                    key={m.label}
                    style={{
                      background: 'rgba(18,46,34,0.55)',
                      border: '1px solid rgba(254,250,224,0.14)',
                      borderRadius: 12,
                      padding: '10px 11px'
                    }}
                  >
                    <div style={{ fontSize: '0.68rem', color: 'rgba(254,250,224,0.72)' }}>{m.label}</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', marginTop: 2 }}>
                      {m.val}<span style={{ fontSize: '0.7rem', color: '#B7E4C7', fontWeight: 500 }}>/100</span>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#74C69D', marginTop: 2 }}>{m.delta}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'rgba(254,250,224,0.6)', marginTop: 10 }}>
                Sample visual values only. Actual scores are computed live in the Simulation Lab from your inputs.
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Introduction */}
      <section className="landing-section">
        <div className="landing-container" style={{ textAlign: 'center', maxWidth: 820 }}>
          <span className="landing-eyebrow">About FarmTwin</span>
          <h2 className="landing-h2">A Sandbox for Exploring Agricultural Scenarios</h2>
          <p className="landing-lead" style={{ margin: '14px auto 0' }}>
            FarmTwin combines an interactive 2D farm twin, live weather forecasting from Open-Meteo,
            and an open, editable rule-based stress engine. Instead of making black-box promises, it
            shows exactly how rainfall, temperature, irrigation, humidity, crop choice, and soil
            retention shift comparative risk indicators.
          </p>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem" className="landing-section landing-section-alt">
        <div className="landing-container">
          <div className="grid grid-2" style={{ gap: 28 }}>
            <div className="card" style={{ background: 'var(--cream-soft, #FCF9EC)', border: '1px solid var(--color-beige-dark)', padding: 30 }}>
              <span className="badge badge-moderate" style={{ marginBottom: 14 }}>
                <AlertTriangle size={13} /> The Problem
              </span>
              <h3 style={{ fontSize: '1.45rem', marginBottom: 12 }}>
                Real-World Decisions Carry Uncertainty
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
                Smallholder farmers and agri-tech students often lack accessible tools to test how a
                hotter week, reduced rainfall, or changed irrigation schedule could affect a specific
                crop-and-soil combination. Many demo apps also hide assumptions behind fake "99% AI
                accuracy" numbers instead of staying transparent about what is actually computed.
              </p>
            </div>

            <div className="card card-forest" style={{ padding: 30 }}>
              <span
                className="badge"
                style={{
                  background: 'rgba(82,183,136,0.22)',
                  color: '#B7E4C7',
                  border: '1px solid rgba(116,198,157,0.35)',
                  marginBottom: 14
                }}
              >
                <CheckCircle2 size={13} /> Our Solution
              </span>
              <h3 style={{ fontSize: '1.45rem', marginBottom: 12, color: '#FFFFFF' }}>
                Honest Digital Twin + Ready ML Architecture
              </h3>
              <p style={{ color: 'rgba(254,250,224,0.85)', lineHeight: 1.7 }}>
                FarmTwin runs entirely in the browser with clear, editable JavaScript formulas in{' '}
                <code style={{ background: 'rgba(255,255,255,0.12)', padding: '2px 6px', borderRadius: 6 }}>
                  simulation.js
                </code>
                . Users compare Baseline vs Modified scenarios side by side, inspect weather forecasts,
                export PDF reports, and see a dedicated ML Model page documenting where a genuine
                Random Forest model can later plug in via <code style={{ background: 'rgba(255,255,255,0.12)', padding: '2px 6px', borderRadius: 6 }}>predict()</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="landing-section">
        <div className="landing-container">
          <div style={{ marginBottom: 34 }}>
            <span className="landing-eyebrow">Key Features</span>
            <h2 className="landing-h2">Built Like a Modern Agri-SaaS Lab</h2>
            <p className="landing-lead">
              Every module runs locally in your browser with localStorage persistence behind a clean
              service wrapper.
            </p>
          </div>
          <div className="grid grid-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div className="card" key={f.title}>
                  <div className="stat-icon" style={{ marginBottom: 14 }}>
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="landing-section landing-section-alt">
        <div className="landing-container">
          <div style={{ marginBottom: 34, textAlign: 'center' }}>
            <span className="landing-eyebrow">How It Works</span>
            <h2 className="landing-h2">From Farm Profile to PDF Report in 3 Steps</h2>
          </div>
          <div className="grid grid-3">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  className="card"
                  key={s.num}
                  style={{ background: 'var(--color-cream-soft)', borderColor: 'var(--color-beige-dark)', position: 'relative' }}
                >
                  <div className="row-between" style={{ marginBottom: 16 }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: 'var(--color-leaf)'
                      }}
                    >
                      {s.num}
                    </span>
                    <div className="stat-icon">
                      <Icon size={20} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{s.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Crops */}
      <section id="crops" className="landing-section">
        <div className="landing-container">
          <div style={{ marginBottom: 32 }}>
            <span className="landing-eyebrow">Supported Crops</span>
            <h2 className="landing-h2">6 Pre-Configured Crop Profiles</h2>
            <p className="landing-lead">
              Illustrative temperature bands, weekly water reference needs, and moisture tolerance
              ranges editable inside <code style={{ fontWeight: 600 }}>src/data/crops.js</code>.
            </p>
          </div>

          <div className="grid grid-3">
            {CROP_LIST.map((crop) => (
              <div className="card" key={crop.name}>
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <div className="row" style={{ gap: 10 }}>
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: crop.accentColor
                      }}
                    />
                    <h3 style={{ fontSize: '1.08rem' }}>{crop.name}</h3>
                  </div>
                  <span className="badge badge-forest">{crop.category}</span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', marginBottom: 12 }}>
                  {crop.summary}
                </p>
                <div style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: 10, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  <div className="kv-row" style={{ padding: '4px 0', border: 'none' }}>
                    <span>Optimal Temp</span>
                    <strong style={{ color: 'var(--color-forest-dark)' }}>
                      {crop.optimalTempMin}–{crop.optimalTempMax}°C
                    </strong>
                  </div>
                  <div className="kv-row" style={{ padding: '4px 0', border: 'none' }}>
                    <span>Moisture Band</span>
                    <strong style={{ color: 'var(--color-forest-dark)' }}>
                      {crop.optimalMoistureMin}–{crop.optimalMoistureMax}%
                    </strong>
                  </div>
                  <div className="kv-row" style={{ padding: '4px 0', border: 'none' }}>
                    <span>Ref. Water Need</span>
                    <strong style={{ color: 'var(--color-forest-dark)' }}>
                      ~{crop.weeklyWaterNeedMm} mm/wk
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Banner */}
          <div
            className="card card-forest"
            style={{
              marginTop: 44,
              padding: '38px 34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20
            }}
          >
            <div>
              <div className="row" style={{ gap: 8, color: '#B7E4C7', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>
                <BrainCircuit size={16} /> Honest Prototype • Ready to Extend
              </div>
              <h3 style={{ fontSize: '1.6rem', color: '#FFFFFF' }}>
                Ready to explore your first virtual farm?
              </h3>
              <p style={{ color: 'rgba(254,250,224,0.8)', marginTop: 6 }}>
                Load the built-in sample farm or configure your own plot in under a minute.
              </p>
            </div>
            <Link to="/dashboard" className="btn btn-lg btn-accent">
              Open FarmTwin Lab <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="row-between" style={{ gap: 20, paddingBottom: 20, borderBottom: '1px solid rgba(254,250,224,0.12)' }}>
            <div className="row" style={{ gap: 10 }}>
              <div className="brand-mark" style={{ width: 34, height: 34 }}>
                <Sprout size={18} color="#122E22" />
              </div>
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                  FarmTwin – AI-Powered Virtual Farming Lab
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(254,250,224,0.65)' }}>
                  Explore Before You Cultivate.
                </div>
              </div>
            </div>
            <div className="row" style={{ gap: 18, fontSize: '0.85rem' }}>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/simulation">Simulation Lab</Link>
              <Link to="/ml-model">ML Model</Link>
              <Link to="/limitations">Limitations</Link>
            </div>
          </div>
          <div className="row-between" style={{ marginTop: 18, fontSize: '0.78rem', color: 'rgba(254,250,224,0.6)' }}>
            <span>College Hackathon Prototype • Browser-only with localStorage &amp; Open-Meteo API</span>
            <span>Illustrative rule-based scores — not scientifically validated predictions.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
