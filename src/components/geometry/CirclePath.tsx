"use client";

/**
 * Movement B — Circular Geometry.
 * Concentric semicircle arc stacks, intersecting large circular outlines,
 * and a restrained terracotta disc intersected by architectural grid geometry.
 */
export function CirclePath({ isLight }: { isLight: boolean }) {
  const stroke = isLight ? "#172B28" : "#E9E2D4";
  const accent = "#C56A45";

  const concentricRadii = [56, 78, 100, 122, 144, 166, 188, 210];

  return (
    <g className="geo-circles-layer" opacity={isLight ? 0.25 : 0.23}>
      {/* Concentric right-side semicircle arc stack (echoing Bauhaus reference #1) */}
      <g className="geo-arc-stack" style={{ transformOrigin: "1200px 450px" }}>
        {concentricRadii.map((r, idx) => (
          <path
            key={`arc-r-${r}`}
            d={`M 1200 ${450 - r} A ${r} ${r} 0 0 0 1200 ${450 + r}`}
            fill="none"
            stroke={idx === 2 || idx === 5 ? accent : stroke}
            strokeWidth={idx % 2 === 0 ? 1.15 : 0.7}
            pathLength={1}
            className="geo-draw geo-arc-line"
          />
        ))}
      </g>

      {/* Secondary lower-right quarter-arc stack intersecting at grid edge */}
      <g className="geo-arc-stack-b" style={{ transformOrigin: "960px 675px" }}>
        {[64, 92, 120, 148, 176].map((r, idx) => (
          <path
            key={`arc-b-${r}`}
            d={`M ${960 - r} 675 A ${r} ${r} 0 0 1 960 ${675 - r}`}
            fill="none"
            stroke={idx === 4 ? accent : stroke}
            strokeWidth="0.85"
          />
        ))}
      </g>

      {/* Large center circle intersecting wireframe square */}
      <g className="geo-main-circle" style={{ transformOrigin: "720px 450px" }}>
        <circle
          cx="720"
          cy="450"
          r="158"
          fill="none"
          stroke={stroke}
          strokeWidth="1.15"
          pathLength={1}
          className="geo-draw"
        />
        <path
          d="M 720 292 A 158 158 0 0 1 878 450 L 720 450 Z"
          fill={isLight ? "#172B28" : "#E9E2D4"}
          opacity="0.06"
        />
      </g>

      {/* Restrained terracotta focal disc sliding smoothly along grid axis */}
      <g className="geo-terracotta-disc" style={{ transformOrigin: "340px 250px" }}>
        <circle cx="340" cy="250" r="88" fill={accent} opacity={isLight ? 0.22 : 0.28} />
        <circle
          cx="340"
          cy="250"
          r="88"
          fill="none"
          stroke={accent}
          strokeWidth="1"
          opacity="0.7"
        />
      </g>

      {/* Traveling precision orbit ring */}
      <g className="geo-orbit-ring" style={{ transformOrigin: "480px 675px" }}>
        <circle
          cx="480"
          cy="675"
          r="105"
          fill="none"
          stroke={stroke}
          strokeWidth="0.8"
          strokeDasharray="14 8"
        />
        <circle cx="585" cy="675" r="4" fill={accent} opacity="0.95" />
      </g>
    </g>
  );
}
