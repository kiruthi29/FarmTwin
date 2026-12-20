import React from 'react';
import { clamp } from '../utils/formatters';

export default function ScenarioSlider({
  icon: Icon,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  variant = 'baseline',
  baselineValue
}) {
  const numericVal = Number(value);
  const pct = max > min ? clamp(((numericVal - min) / (max - min)) * 100, 0, 100) : 0;
  const fillColor = variant === 'modified' ? '#52B788' : '#1B4332';
  const showDiff =
    variant === 'modified' &&
    baselineValue !== undefined &&
    Math.abs(numericVal - Number(baselineValue)) >= 0.05;
  const diff = showDiff ? Math.round((numericVal - Number(baselineValue)) * 10) / 10 : 0;

  const handleNumberChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange(min);
      return;
    }
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed)) {
      onChange(clamp(parsed, min, max));
    }
  };

  return (
    <div className="slider-row">
      <div className="slider-top">
        <label className="slider-label">
          {Icon && <Icon size={15} style={{ color: fillColor }} />}
          <span>{label}</span>
          {showDiff && (
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 99,
                background: diff > 0 ? '#E8F5EE' : '#FFF6E0',
                color: diff > 0 ? '#1B6B44' : '#946200'
              }}
            >
              {diff > 0 ? `+${diff}` : diff}
            </span>
          )}
        </label>
        <div className="slider-num-wrap">
          <input
            type="number"
            className="slider-num"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={handleNumberChange}
            aria-label={`${label} numeric input`}
          />
          <span className="slider-unit">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        className={`ft-slider ${variant === 'modified' ? 'modified' : ''}`}
        min={min}
        max={max}
        step={step}
        value={numericVal}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          background: `linear-gradient(to right, ${fillColor} 0%, ${fillColor} ${pct}%, #DDD7C2 ${pct}%, #DDD7C2 100%)`
        }}
        aria-label={`${label} slider`}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--color-text-muted)' }}>
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
