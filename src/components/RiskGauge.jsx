import React from 'react';
import { getRiskMeta } from '../utils/formatters';

export default function RiskGauge({ score = 0, level = 'Low', size = 128, label }) {
  const meta = getRiskMeta(level);
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = Math.PI * radius; // semicircle
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width={size} height={size * 0.62} viewBox={`0 0 ${size} ${size * 0.64}`} aria-label={`${label || 'Risk'} score ${clamped} out of 100`}>
        {/* Track */}
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="#E9E4D0"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Active arc */}
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke={meta.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1), stroke 260ms ease' }}
        />
        <text
          x={size / 2}
          y={size / 2 - 6}
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
          fontSize="26"
          fontWeight="800"
          fill="#122E22"
        >
          {clamped}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 11}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#6C7D73"
        >
          / 100
        </text>
      </svg>
      <span className={`badge ${meta.badgeClass}`}>{meta.label} Risk</span>
    </div>
  );
}
