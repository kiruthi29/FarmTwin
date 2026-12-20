import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, FlaskConical, Loader2, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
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
import { generateInsights } from '../engine/insights';
import { CROPS } from '../data/crops';
import { SOILS } from '../data/soils';
import { PROTOTYPE_DISCLAIMER } from '../utils/constants';
import { formatDate, formatDateTime, formatDelta, getRiskMeta } from '../utils/formatters';
import EmptyState from '../components/EmptyState';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function ReportsPage() {
  const { latestSimulation, simulations, selectSimulationForAnalysis, showToast } = useFarm();
  const reportRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  if (!latestSimulation) {
    return (
      <div className="stack">
        <div className="section-header">
          <div>
            <h1 className="section-title">Report Generation (PDF)</h1>
            <p className="section-desc">
              Download a presentation-ready PDF report containing farm details, scenario inputs,
              stress charts, explanations, and prototype limitations.
            </p>
          </div>
        </div>
        <DisclaimerBanner />
        <EmptyState
          icon={FileDown}
          title="Run a simulation to generate a PDF report"
          description="Reports are built directly from a saved simulation snapshot using jsPDF and html2canvas in your browser."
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
  const farm = sim.farmSnapshot || {};
  const crop = CROPS[farm.crop] || CROPS.Rice;
  const soil = SOILS[farm.soil] || SOILS.Loamy;
  const insights = generateInsights(sim);

  const chartData = [
    {
      indicator: 'Water Stress',
      Baseline: sim.baseline.scores.waterStress,
      Modified: sim.modified.scores.waterStress
    },
    {
      indicator: 'Heat Stress',
      Baseline: sim.baseline.scores.heatStress,
      Modified: sim.modified.scores.heatStress
    },
    {
      indicator: 'Excess Moisture',
      Baseline: sim.baseline.scores.excessMoisture,
      Modified: sim.modified.scores.excessMoisture
    },
    {
      indicator: 'Overall Index',
      Baseline: sim.baseline.scores.overallStress,
      Modified: sim.modified.scores.overallStress
    }
  ];

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const usableWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * usableWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        pdf.addPage();
        position = margin - (imgHeight - heightLeft);
        pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
        heightLeft -= pageHeight - margin * 2;
      }

      const safeName = (farm.name || 'farm').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      pdf.save(`FarmTwin_Report_${safeName}.pdf`);
      showToast('PDF report downloaded successfully');
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast('Failed to generate PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="stack">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">Report Generation</h1>
          <p className="section-desc">
            Preview and download a PDF snapshot generated locally with jsPDF + html2canvas.
          </p>
        </div>
        <div className="row">
          {simulations.length > 1 && (
            <select
              className="form-select"
              style={{ width: 'auto', maxWidth: 250 }}
              value={sim.id}
              onChange={(e) => selectSimulationForAnalysis(e.target.value)}
            >
              {simulations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.farmSnapshot?.name} — {s.farmSnapshot?.crop} ({formatDateTime(s.createdAt)})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDownloadPDF}
            disabled={exporting}
          >
            {exporting ? <Loader2 size={16} className="spin" /> : <FileDown size={16} />}
            {exporting ? 'Generating PDF...' : 'Download PDF Report'}
          </button>
        </div>
      </div>

      {/* Printable Report Canvas */}
      <div
        ref={reportRef}
        style={{
          background: '#FFFFFF',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 32,
          color: '#16261E'
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '3px solid #1B4332',
            paddingBottom: 16,
            marginBottom: 20,
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: '#1B4332' }}>
              FarmTwin — Simulation Comparison Report
            </div>
            <div style={{ fontSize: '0.86rem', color: '#485B51', marginTop: 3 }}>
              Explore Before You Cultivate • Rule-Based Virtual Farming Lab Prototype
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#6C7D73' }}>
            <div>Generated: {formatDateTime(new Date().toISOString())}</div>
            <div>Run Saved: {formatDateTime(sim.createdAt)}</div>
            <div>Engine: {sim.engineVersion || 'rule-based-v1.0'}</div>
          </div>
        </div>

        {/* Honesty Banner */}
        <div
          style={{
            background: '#FEFAE0',
            border: '1px solid #D5CEB4',
            borderLeft: '4px solid #1B4332',
            padding: '10px 14px',
            borderRadius: 8,
            fontSize: '0.82rem',
            color: '#485B51',
            marginBottom: 20
          }}
        >
          <strong>Important Notice:</strong> {PROTOTYPE_DISCLAIMER} This report does not predict
          actual crop yield or replace professional agronomic consultation.
        </div>

        {/* Farm & Crop Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 22 }}>
          <div style={{ background: '#F7F5EC', padding: 14, borderRadius: 10, border: '1px solid #ECE8D8' }}>
            <h3 style={{ fontSize: '0.96rem', marginBottom: 8, color: '#1B4332' }}>Farm Details</h3>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Name</span><span className="kv-val">{farm.name}</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Location</span><span className="kv-val">{farm.location}</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Area</span><span className="kv-val">{farm.area} {farm.areaUnit}</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Soil</span><span className="kv-val">{soil.name} (Retention ×{soil.waterHoldingFactor}, Drainage ×{soil.drainageFactor})</span></div>
            <div className="kv-row" style={{ padding: '4px 0', border: 'none' }}><span className="kv-key">Irrigation</span><span className="kv-val">{farm.irrigationType}</span></div>
          </div>
          <div style={{ background: '#F7F5EC', padding: 14, borderRadius: 10, border: '1px solid #ECE8D8' }}>
            <h3 style={{ fontSize: '0.96rem', marginBottom: 8, color: '#1B4332' }}>Crop Reference Profile</h3>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Crop</span><span className="kv-val">{crop.name} ({crop.category})</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Growth Stage</span><span className="kv-val">{farm.growthStage}</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Planting Date</span><span className="kv-val">{formatDate(farm.plantingDate)}</span></div>
            <div className="kv-row" style={{ padding: '4px 0' }}><span className="kv-key">Optimal Temp</span><span className="kv-val">{crop.optimalTempMin}–{crop.optimalTempMax}°C (Heat ≥{crop.heatThreshold}°C)</span></div>
            <div className="kv-row" style={{ padding: '4px 0', border: 'none' }}><span className="kv-key">Ref. Moisture / Need</span><span className="kv-val">{crop.optimalMoistureMin}–{crop.optimalMoistureMax}% • ~{crop.weeklyWaterNeedMm} mm/wk</span></div>
          </div>
        </div>

        {/* Scenario Inputs */}
        <h3 style={{ fontSize: '1rem', color: '#1B4332', marginBottom: 8 }}>Scenario Inputs Comparison</h3>
        <table className="data-table" style={{ marginBottom: 22, border: '1px solid #ECE8D8' }}>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Baseline Scenario</th>
              <th>Modified Scenario</th>
              <th>Delta</th>
            </tr>
          </thead>
          <tbody>
            {[
              { k: 'temperature', l: 'Temperature', u: '°C' },
              { k: 'rainfall', l: 'Rainfall (weekly)', u: 'mm' },
              { k: 'soilMoisture', l: 'Soil Moisture', u: '%' },
              { k: 'irrigation', l: 'Irrigation (weekly)', u: 'mm' },
              { k: 'humidity', l: 'Relative Humidity', u: '%' }
            ].map((row) => (
              <tr key={row.k}>
                <td>{row.l}</td>
                <td>{sim.baseline.inputs[row.k]} {row.u}</td>
                <td>{sim.modified.inputs[row.k]} {row.u}</td>
                <td style={{ fontWeight: 700 }}>{formatDelta(sim.inputDeltas[row.k])} {row.u}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Risk Results */}
        <h3 style={{ fontSize: '1rem', color: '#1B4332', marginBottom: 10 }}>
          Risk Indicator Results (0–100 Illustrative Scale)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
          {[
            { k: 'waterStress', l: 'Water Stress' },
            { k: 'heatStress', l: 'Heat Stress' },
            { k: 'excessMoisture', l: 'Excess Moisture' },
            { k: 'overallStress', l: 'Overall Index' }
          ].map((m) => {
            const meta = getRiskMeta(sim.modified.levels[m.k]);
            return (
              <div
                key={m.k}
                style={{
                  border: '1px solid #DDD7C2',
                  borderTop: `3px solid ${meta.color}`,
                  borderRadius: 10,
                  padding: '10px 12px',
                  background: '#FFFFFF'
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6C7D73', textTransform: 'uppercase' }}>{m.l}</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#122E22', marginTop: 4 }}>
                  {sim.modified.scores[m.k]} <span style={{ fontSize: '0.76rem', color: '#6C7D73', fontWeight: 500 }}>(base {sim.baseline.scores[m.k]})</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: meta.color }}>
                  {sim.modified.levels[m.k]} • Δ {formatDelta(sim.deltas[m.k])}
                </div>
              </div>
            );
          })}
        </div>

        {/* Comparison Chart */}
        <div style={{ width: '100%', height: 240, marginBottom: 20, border: '1px solid #ECE8D8', borderRadius: 10, padding: '12px 8px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E4D0" />
              <XAxis dataKey="indicator" tick={{ fontSize: 11, fill: '#485B51' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#485B51' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Baseline" fill="#1B4332" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Modified" fill="#52B788" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Explanations */}
        <h3 style={{ fontSize: '1rem', color: '#1B4332', marginBottom: 8 }}>Input-Based Explanations</h3>
        <div style={{ background: '#F7F5EC', borderRadius: 10, padding: 14, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>{insights.headline}</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', color: '#485B51', lineHeight: 1.6 }}>
            {insights.summaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>

        {/* Limitations */}
        <h3 style={{ fontSize: '1rem', color: '#1B4332', marginBottom: 8 }}>Limitations &amp; Scientific Honesty</h3>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: '#485B51', lineHeight: 1.6 }}>
          <li>All scores are illustrative outputs from a transparent, rule-based JavaScript prototype—not scientifically validated agronomic predictions.</li>
          <li>Machine learning training status: Pending (requires a genuine labelled dataset from sources such as data.gov.in, Kaggle, NASA POWER, Open-Meteo historical, or FAO).</li>
          <li>No fabricated accuracy metrics, yield forecasts, or guaranteed farming prescriptions are included.</li>
          <li>Model excludes pests, diseases, soil NPK chemistry, cultivar genetics, microclimate wind effects, and market economics.</li>
        </ul>

        <div style={{ marginTop: 18, paddingTop: 10, borderTop: '1px solid #ECE8D8', fontSize: '0.74rem', color: '#6C7D73', display: 'flex', justifyContent: 'space-between' }}>
          <span>FarmTwin – AI-Powered Virtual Farming Lab</span>
          <span className="row" style={{ gap: 4 }}>
            <CheckCircle2 size={12} color="#52B788" /> Verified Browser-Generated Snapshot
          </span>
        </div>
      </div>
    </div>
  );
}
