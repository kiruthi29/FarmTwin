import React from 'react';
import { BrainCircuit, Database, Clock, Code2, ShieldCheck } from 'lucide-react';
import { ML_MODEL_STATUS } from '../engine/mlModel';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function MLModelPage() {
  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">ML Model &amp; Planned Pipeline</h1>
          <p className="section-desc">
            Transparent engineering roadmap showing how a genuine trained Random Forest model can
            later plug into FarmTwin via <code style={{ fontWeight: 700 }}>src/engine/mlModel.js</code>.
          </p>
        </div>
        <span className="badge badge-moderate" style={{ fontSize: '0.84rem', padding: '7px 14px' }}>
          <Clock size={14} /> {ML_MODEL_STATUS.label}
        </span>
      </div>

      <DisclaimerBanner extraText="FarmTwin intentionally reports NO fabricated ML accuracy, training data counts, or synthetic model scores." />

      {/* Current Status Card */}
      <div className="card card-forest">
        <div className="row" style={{ gap: 10, color: '#B7E4C7', fontSize: '0.82rem', fontWeight: 700, marginBottom: 10 }}>
          <BrainCircuit size={18} /> CURRENT MODEL STATUS
        </div>
        <h2 style={{ fontSize: '1.35rem', color: '#FFFFFF', lineHeight: 1.4 }}>
          {ML_MODEL_STATUS.message}
        </h2>
        <div className="grid grid-3" style={{ marginTop: 22, gap: 12 }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: '0.72rem', color: '#B7E4C7', textTransform: 'uppercase', fontWeight: 700 }}>
              Planned Algorithm
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>
              Random Forest
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: '0.72rem', color: '#B7E4C7', textTransform: 'uppercase', fontWeight: 700 }}>
              Reported Accuracy
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#FEFAE0', marginTop: 4 }}>
              Not yet evaluated (N/A)
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: '0.72rem', color: '#B7E4C7', textTransform: 'uppercase', fontWeight: 700 }}>
              Active Fallback Engine
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#74C69D', marginTop: 4 }}>
              Rule-Based Prototype (v1.0)
            </div>
          </div>
        </div>
      </div>

      {/* Planned Pipeline */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Planned Random Forest ML Pipeline</h2>
            <p className="card-subtitle">
              End-to-end steps once a real, licensed, labelled agricultural dataset is curated
            </p>
          </div>
        </div>
        <div className="grid grid-3">
          {ML_MODEL_STATUS.pipelineStages.map((stage) => (
            <div
              key={stage.step}
              style={{
                background: 'var(--color-surface-muted)',
                border: '1px solid var(--color-border-light)',
                borderRadius: 'var(--radius-md)',
                padding: 16
              }}
            >
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--color-leaf)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {stage.step}
              </div>
              <h3 style={{ fontSize: '1rem', marginTop: 4, marginBottom: 6 }}>{stage.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Candidate Datasets + Adapter Architecture */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Candidate Real-World Data Sources</h2>
              <p className="card-subtitle">Recommended datasets for genuine model training</p>
            </div>
            <Database size={20} color="var(--color-forest)" />
          </div>
          <div className="stack" style={{ gap: 10 }}>
            {ML_MODEL_STATUS.candidateSources.map((src) => (
              <div
                key={src.name}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border-light)'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-forest-dark)' }}>
                  {src.name}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  {src.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pluggable <code style={{ fontSize: '0.95rem' }}>predict()</code> Interface</h2>
              <p className="card-subtitle">Ready to swap in ONNX, TF.js, or REST API inference later</p>
            </div>
            <Code2 size={20} color="var(--color-forest)" />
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
{`// src/engine/mlModel.js
export async function predict(features) {
  // Currently returns explicit pending status:
  return {
    available: false,
    status: 'training_pending',
    engine: 'none',
    message: 'Requires genuine labelled dataset',
    predictions: null
  };
}

// Future drop-in replacement:
// const model = await loadRandomForestModel();
// return { available: true, predictions: model.run(features) };`}
          </pre>
          <div className="row" style={{ gap: 8, marginTop: 14, fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
            <ShieldCheck size={16} color="var(--color-leaf)" />
            <span>Keeps UI decoupled from whether inference runs locally or on a backend server.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
