import React from 'react';

export const GlazeWordmark: React.FC<{ color?: string; className?: string }> = ({
  color = 'currentColor',
  className = '',
}) => (
  <span className={`glaze-wordmark ${className}`} style={{ color }}>
    <span className="glaze-wordmark-text">GLAZE</span>
    <svg
      className="glaze-drop-icon"
      width="11"
      height="15"
      viewBox="0 0 11 15"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 0.5C5.5 0.5 10.5 6.4 10.5 9.8C10.5 12.56 8.26 14.8 5.5 14.8C2.74 14.8 0.5 12.56 0.5 9.8C0.5 6.4 5.5 0.5 5.5 0.5Z"
        fill="currentColor"
      />
    </svg>
  </span>
);

export const HeroDripDivider: React.FC<{ color: string }> = ({ color }) => {
  // Oversized glossy sculptural vertical drips matching CHURN's iconic hero-to-menu divider
  const drips = [
    { x: 18, w: 36, h: 122 },
    { x: 54, w: 28, h: 72 },
    { x: 90, w: 30, h: 148 },
    { x: 132, w: 46, h: 98 },
    { x: 190, w: 32, h: 162 },
    { x: 236, w: 24, h: 86 },
    { x: 274, w: 44, h: 130 },
    { x: 332, w: 30, h: 196 },
    { x: 374, w: 26, h: 92 },
    { x: 416, w: 48, h: 144 },
    { x: 478, w: 28, h: 112 },
    { x: 520, w: 40, h: 168 },
    { x: 576, w: 30, h: 126 },
    { x: 622, w: 42, h: 158 },
    { x: 678, w: 24, h: 94 },
    { x: 716, w: 48, h: 136 },
    { x: 778, w: 34, h: 174 },
    { x: 826, w: 28, h: 104 },
    { x: 870, w: 46, h: 142 },
    { x: 930, w: 30, h: 214 },
    { x: 974, w: 26, h: 98 },
    { x: 1016, w: 44, h: 146 },
    { x: 1074, w: 32, h: 118 },
    { x: 1120, w: 48, h: 178 },
    { x: 1182, w: 30, h: 196 },
    { x: 1226, w: 26, h: 110 },
    { x: 1268, w: 44, h: 148 },
    { x: 1326, w: 34, h: 132 },
    { x: 1376, w: 44, h: 176 },
  ];

  return (
    <div className="hero-drip-divider" aria-hidden="true">
      <svg
        viewBox="0 0 1440 230"
        preserveAspectRatio="none"
        className="hero-drip-svg"
      >
        <defs>
          <linearGradient id="dripGloss" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="80%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        {/* Solid top band seamlessly attached to hero */}
        <rect x="0" y="0" width="1440" height="44" fill={color} />
        {/* Smooth scalloped bridge */}
        <path
          d="M0 36 Q72 68 144 40 T288 46 T432 42 T576 48 T720 42 T864 50 T1008 42 T1152 48 T1296 42 T1440 46 L1440 0 L0 0 Z"
          fill={color}
        />
        {drips.map((d, i) => (
          <g key={i}>
            <rect
              x={d.x}
              y={12}
              width={d.w}
              height={d.h}
              rx={d.w / 2}
              fill={color}
            />
            <rect
              x={d.x}
              y={12}
              width={d.w}
              height={d.h}
              rx={d.w / 2}
              fill="url(#dripGloss)"
            />
            {/* Crisp vertical studio specular highlight */}
            <rect
              x={d.x + d.w * 0.2}
              y={26}
              width={Math.max(3, d.w * 0.14)}
              height={Math.max(16, d.h - d.w * 0.9 - 14)}
              rx={4}
              fill="#FFFFFF"
              fillOpacity="0.22"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const DripTransitionCurtain: React.FC<{ color: string; active: boolean }> = ({
  color,
  active,
}) => {
  if (!active) return null;
  return (
    <div className="drip-curtain-overlay" aria-hidden="true">
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="drip-curtain-svg"
      >
        <path
          fill={color}
          d="M0,0 L1440,0 L1440,210 C1380,290 1320,180 1260,260 C1200,340 1140,220 1060,310 C980,400 920,210 840,290 C760,370 700,200 620,315 C540,420 470,210 390,295 C310,380 240,220 160,320 C90,400 40,240 0,290 Z"
        />
      </svg>
    </div>
  );
};

export const MeltingFooterWordmark: React.FC = () => (
  <div className="melting-wordmark-wrap" aria-label="GLAZE">
    <svg
      viewBox="0 0 1000 315"
      className="melting-wordmark-svg"
      role="img"
      aria-label="GLAZE melting frosting wordmark"
    >
      <g fill="#F0E7D5">
        {/* Bold chunky geometric display letters */}
        <text
          x="500"
          y="222"
          textAnchor="middle"
          fontFamily="'Bricolage Grotesque', sans-serif"
          fontWeight="800"
          fontSize="274"
          letterSpacing="-8"
        >
          GLAZE
        </text>
        {/* Sculpted hanging cream drips anchored directly to the bottoms of G, L, A, Z, E */}
        <rect x="206" y="198" width="18" height="62" rx="9" className="melt-drip melt-drip-1" />
        <rect x="312" y="204" width="16" height="48" rx="8" className="melt-drip melt-drip-2" />
        <rect x="444" y="202" width="18" height="72" rx="9" className="melt-drip melt-drip-3" />
        <rect x="540" y="204" width="16" height="46" rx="8" className="melt-drip melt-drip-2" />
        <rect x="634" y="202" width="20" height="84" rx="10" className="melt-drip melt-drip-4" />
        <rect x="782" y="204" width="18" height="58" rx="9" className="melt-drip melt-drip-1" />
      </g>
    </svg>
  </div>
);
