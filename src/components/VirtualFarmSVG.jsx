import React from 'react';
import { SOILS } from '../data/soils';
import { CROPS } from '../data/crops';

/**
 * Interactive 2D animated SVG Digital Farm Twin.
 * Reflects soil color, crop type, growth stage, irrigation system,
 * and current/simulated sun or rain conditions.
 */
export default function VirtualFarmSVG({
  farm,
  conditions = { temperature: 29, rainfall: 10, humidity: 60, condition: 'partly-cloudy' },
  compact = false
}) {
  const soil = SOILS[farm?.soil] || SOILS.Loamy;
  const crop = CROPS[farm?.crop] || CROPS.Rice;
  const stage = farm?.growthStage || 'Vegetative';
  const irrigation = farm?.irrigationType || 'Drip';

  const rainfall = Number(conditions?.rainfall) || 0;
  const temp = Number(conditions?.temperature) || 28;
  const isRaining = conditions?.condition === 'rainy' || rainfall >= 8;
  const isHot = temp >= 33 && !isRaining;
  const isCloudy = conditions?.condition === 'cloudy' || conditions?.condition === 'partly-cloudy';

  // Growth stage visual scale
  const stageScaleMap = {
    Seedling: 0.45,
    Vegetative: 0.78,
    Flowering: 0.98,
    Fruiting: 1.05,
    Harvest: 1.0
  };
  const scale = stageScaleMap[stage] || 0.78;

  const isHarvest = stage === 'Harvest';
  const isFlowering = stage === 'Flowering';
  const isFruiting = stage === 'Fruiting';

  // 4x3 grid coordinates inside isometric/tilted field view
  const cols = 4;
  const rows = 3;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ r, c, key: `${r}-${c}` });
    }
  }

  const skyTop = isRaining ? '#8BA6B8' : isHot ? '#F8DFB4' : '#DCEEF5';
  const skyBottom = isRaining ? '#CAD7DF' : isHot ? '#FEFAE0' : '#F4F8EC';

  const leafColor = isHarvest ? '#C9A23F' : '#2D8A57';
  const leafHighlight = isHarvest ? '#E0BC5E' : crop.accentColor;

  return (
    <div
      style={{
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
        background: skyBottom,
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <svg
        viewBox="0 0 760 390"
        width="100%"
        height={compact ? '230' : 'auto'}
        role="img"
        aria-label={`Digital twin view of ${farm?.name || 'farm'} growing ${crop.name} in ${soil.name} soil`}
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#52B788" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1B4332" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="fieldShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={soil.color} />
            <stop offset="100%" stopColor={soil.gridTint} />
          </linearGradient>
          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#122E22" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="760" height="390" fill="url(#skyGrad)" />

        {/* Sun */}
        {!isRaining && (
          <g style={{ transformOrigin: '648px 74px', animation: 'sunPulse 4s ease-in-out infinite' }}>
            <circle cx="648" cy="74" r={isHot ? 46 : 38} fill={isHot ? '#F7B731' : '#F6C956'} opacity="0.24" />
            <circle cx="648" cy="74" r={isHot ? 30 : 25} fill={isHot ? '#F59E0B' : '#F6C956'} />
          </g>
        )}

        {/* Clouds */}
        {(isRaining || isCloudy) && (
          <g style={{ animation: 'cloudDrift 9s ease-in-out infinite' }}>
            <g transform="translate(115, 42)" fill={isRaining ? '#8899A6' : '#FFFFFF'} opacity={isRaining ? 0.92 : 0.88}>
              <ellipse cx="42" cy="28" rx="38" ry="18" />
              <circle cx="32" cy="18" r="18" />
              <circle cx="58" cy="16" r="16" />
              <ellipse cx="78" cy="28" rx="22" ry="13" />
            </g>
            <g transform="translate(420, 28)" fill={isRaining ? '#7C8E9B' : '#FFFFFF'} opacity={isRaining ? 0.88 : 0.82}>
              <ellipse cx="52" cy="30" rx="44" ry="19" />
              <circle cx="38" cy="18" r="20" />
              <circle cx="68" cy="16" r="18" />
              <circle cx="90" cy="25" r="13" />
            </g>
          </g>
        )}

        {/* Distant Rolling Hills */}
        <path
          d="M0 205 Q170 128 360 185 T760 175 L760 390 L0 390 Z"
          fill="#74C69D"
          opacity="0.45"
        />
        <path
          d="M0 225 Q240 165 490 212 T760 198 L760 390 L0 390 Z"
          fill="url(#hillGrad)"
        />

        {/* Ground Base */}
        <rect x="0" y="218" width="760" height="172" fill="#E9E4D0" />
        <path d="M0 218 Q380 206 760 218 L760 245 L0 245 Z" fill="#DDE8D2" />

        {/* Small wooden barn/shed accent */}
        <g transform="translate(46, 152)">
          <rect x="8" y="34" width="66" height="44" rx="3" fill="#FEFAE0" stroke="#1B4332" strokeWidth="2" />
          <polygon points="0,36 41,8 82,36" fill="#1B4332" />
          <rect x="30" y="48" width="22" height="30" rx="2" fill="#52B788" stroke="#1B4332" strokeWidth="1.5" />
          <rect x="15" y="46" width="10" height="10" fill="#DDEEF5" stroke="#1B4332" strokeWidth="1.2" />
          <rect x="57" y="46" width="10" height="10" fill="#DDEEF5" stroke="#1B4332" strokeWidth="1.2" />
        </g>

        {/* Field Frame (Soil Grid) */}
        <g filter="url(#softShadow)">
          <rect
            x="104"
            y="188"
            width="552"
            height="172"
            rx="16"
            fill="url(#fieldShade)"
            stroke="#5D4635"
            strokeWidth="4"
          />
          {/* Flood irrigation water shimmer */}
          {irrigation === 'Flood' && (
            <rect
              x="110"
              y="194"
              width="540"
              height="160"
              rx="12"
              fill="#4EA8DE"
              opacity="0.28"
              style={{ animation: 'waterPulse 3.5s ease-in-out infinite' }}
            />
          )}
        </g>

        {/* Field Plot Grid Cells */}
        {cells.map(({ r, c, key }) => {
          const padX = 118;
          const padY = 200;
          const cellW = 128;
          const cellH = 46;
          const gapX = 4;
          const gapY = 5;
          const x = padX + c * (cellW + gapX);
          const y = padY + r * (cellH + gapY);

          return (
            <g key={key}>
              <rect
                x={x}
                y={y}
                width={cellW}
                height={cellH}
                rx="7"
                fill={(r + c) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'}
                stroke="rgba(254,250,224,0.18)"
                strokeWidth="1"
              />
              {/* Drip irrigation line per row */}
              {irrigation === 'Drip' && (
                <g>
                  <line
                    x1={x + 6}
                    y1={y + cellH - 8}
                    x2={x + cellW - 6}
                    y2={y + cellH - 8}
                    stroke="#2A4C5E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {[0.25, 0.5, 0.75].map((p) => (
                    <circle
                      key={p}
                      cx={x + cellW * p}
                      cy={y + cellH - 5}
                      r="3"
                      fill="#56CCF2"
                      style={{
                        transformOrigin: `${x + cellW * p}px ${y + cellH - 5}px`,
                        animation: `waterPulse 2.4s ease-in-out ${p}s infinite`
                      }}
                    />
                  ))}
                </g>
              )}

              {/* Crop icons inside each plot cell */}
              {[0.24, 0.52, 0.8].map((px, i) => {
                const cx = x + cellW * px;
                const cy = y + cellH - 12;
                return (
                  <g
                    key={i}
                    transform={`translate(${cx}, ${cy}) scale(${scale})`}
                    style={{ transformOrigin: `${cx}px ${cy}px` }}
                  >
                    <g style={{ animation: `sway ${3.2 + (i % 2) * 0.6}s ease-in-out infinite`, transformOrigin: '0px 0px' }}>
                      {/* Stem */}
                      <line x1="0" y1="0" x2="0" y2="-22" stroke={leafColor} strokeWidth="2.6" strokeLinecap="round" />
                      {/* Leaves */}
                      <path d="M0 -8 Q-11 -13 -12 -22 Q-3 -19 0 -11" fill={leafHighlight} />
                      <path d="M0 -10 Q11 -15 12 -24 Q3 -20 0 -12" fill={leafColor} />
                      {scale > 0.6 && (
                        <path d="M0 -18 Q-7 -26 -2 -32 Q3 -26 0 -18" fill={leafHighlight} />
                      )}
                      {/* Stage-specific flowering / fruiting accents */}
                      {isFlowering && (
                        <circle cx="0" cy="-28" r="3.6" fill="#FEFAE0" stroke="#E0A800" strokeWidth="1.2" />
                      )}
                      {isFruiting && (
                        <>
                          <circle cx="-4" cy="-20" r="3.2" fill={crop.name === 'Banana' ? '#F4D35E' : '#E07A5F'} />
                          <circle cx="5" cy="-16" r="2.8" fill={crop.name === 'Groundnut' ? '#D4A373' : '#F2CC8F'} />
                        </>
                      )}
                      {isHarvest && (
                        <ellipse cx="0" cy="-27" rx="4.5" ry="7" fill="#E9C46A" stroke="#9C7A26" strokeWidth="0.8" />
                      )}
                    </g>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Sprinkler Irrigation Heads & Mist */}
        {irrigation === 'Sprinkler' &&
          [220, 380, 540].map((sx, idx) => (
            <g key={sx} transform={`translate(${sx}, 270)`}>
              <rect x="-3" y="-12" width="6" height="16" fill="#2A4C5E" rx="2" />
              <circle
                cx="0"
                cy="-14"
                r="26"
                fill="none"
                stroke="#56CCF2"
                strokeWidth="2"
                strokeDasharray="4 6"
                style={{
                  transformOrigin: '0px -14px',
                  animation: `waterPulse 1.8s ease-in-out ${idx * 0.3}s infinite`
                }}
              />
              <circle
                cx="0"
                cy="-14"
                r="14"
                fill="#56CCF2"
                opacity="0.18"
                style={{
                  transformOrigin: '0px -14px',
                  animation: `waterPulse 1.8s ease-in-out ${idx * 0.3}s infinite`
                }}
              />
            </g>
          ))}

        {/* Animated Rain Drops */}
        {isRaining &&
          Array.from({ length: 18 }).map((_, idx) => {
            const rx = 80 + idx * 36;
            const ry = 60 + (idx % 4) * 32;
            const delay = (idx % 5) * 0.22;
            return (
              <line
                key={idx}
                x1={rx}
                y1={ry}
                x2={rx - 6}
                y2={ry + 18}
                stroke="#4A90B8"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{
                  animation: `rainDrop 1.15s linear ${delay}s infinite`
                }}
              />
            );
          })}

        {/* Corner Telemetry Overlay Badge */}
        <g transform="translate(20, 18)">
          <rect width="218" height="58" rx="12" fill="rgba(27,67,50,0.88)" />
          <text x="14" y="23" fill="#FEFAE0" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">
            {crop.name} • {stage}
          </text>
          <text x="14" y="42" fill="#B7E4C7" fontFamily="Inter, sans-serif" fontSize="11">
            {soil.name} soil • {irrigation} • {temp}°C
          </text>
        </g>

        {/* Weather Condition Pill */}
        <g transform="translate(570, 326)">
          <rect width="170" height="40" rx="20" fill="rgba(255,255,255,0.92)" stroke="#DDD7C2" />
          <text
            x="85"
            y="24"
            textAnchor="middle"
            fill="#1B4332"
            fontFamily="Inter, sans-serif"
            fontSize="11.5"
            fontWeight="700"
          >
            {isRaining ? `Rainy • ${rainfall} mm` : isHot ? `Warm/Sun • ${temp}°C` : `Clear/Mild • ${temp}°C`}
          </text>
        </g>
      </svg>
    </div>
  );
}
