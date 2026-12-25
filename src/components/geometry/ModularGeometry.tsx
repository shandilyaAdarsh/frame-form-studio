"use client";

/**
 * Movement C & D — Modular Transformation & Recomposition.
 * Bauhaus quarter-circle/square tile cluster, stepped diagonal cells,
 * 3x3 circular dot matrix, and orthogonal blocks that reorganize on scroll.
 */
export function ModularGeometry({ isLight }: { isLight: boolean }) {
  const fillPrimary = isLight ? "#172B28" : "#E9E2D4";
  const accent = "#C56A45";
  const stone = "#A9A99A";

  // Stepped diagonal squares (echoing Bauhaus reference #1)
  const stepCells = [
    { x: 180, y: 120 },
    { x: 210, y: 150 },
    { x: 240, y: 180 },
    { x: 270, y: 150 },
    { x: 300, y: 180 },
    { x: 270, y: 210 },
  ];

  // Bauhaus quarter-circle mosaic (echoing reference #2)
  const qTiles = [
    { x: 540, y: 540, rot: 0, fill: fillPrimary },
    { x: 600, y: 540, rot: 90, fill: accent },
    { x: 600, y: 600, rot: 180, fill: fillPrimary },
    { x: 660, y: 600, rot: 270, fill: stone },
  ];

  return (
    <g className="geo-modular-layer" opacity={isLight ? 0.22 : 0.2}>
      {/* Stepped diagonal square cells (upper-left) */}
      <g className="geo-step-cells">
        {stepCells.map((c, idx) => (
          <rect
            key={`sc-${idx}`}
            x={c.x}
            y={c.y}
            width="28"
            height="28"
            fill={idx === 2 ? accent : fillPrimary}
            opacity={idx === 2 ? 0.72 : 0.34}
            className="geo-cell"
          />
        ))}
      </g>

      {/* Bauhaus quarter-circle modular tiles */}
      <g className="geo-quarter-tiles">
        {qTiles.map((t, idx) => (
          <g
            key={`qt-${idx}`}
            transform={`translate(${t.x}, ${t.y}) rotate(${t.rot}, 30, 30)`}
          >
            <path
              d="M 0 0 L 60 0 A 60 60 0 0 1 0 60 Z"
              fill={t.fill}
              opacity={t.fill === accent ? 0.6 : 0.26}
            />
          </g>
        ))}
      </g>

      {/* 3x3 circular palette matrix (lower-left echoing reference #1) */}
      <g className="geo-circle-matrix" transform="translate(240, 580)">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const idx = r * 3 + c;
            const fill =
              idx === 3 || idx === 8
                ? accent
                : idx % 2 === 0
                ? fillPrimary
                : stone;
            return (
              <circle
                key={`cm-${r}-${c}`}
                cx={c * 32 + 16}
                cy={r * 32 + 16}
                r="13.5"
                fill={fill}
                opacity={fill === accent ? 0.52 : 0.22}
              />
            );
          })
        )}
      </g>

      {/* Compact halftone drafting dot matrix (upper-right echoing reference #2) */}
      <g className="geo-dot-matrix" transform="translate(1060, 140)" opacity="0.55">
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 10 }).map((__, c) => (
            <circle
              key={`dm-${r}-${c}`}
              cx={c * 14}
              cy={r * 14}
              r={(r + c) % 3 === 0 ? 2.1 : 1.15}
              fill={(r + c) % 5 === 0 ? accent : fillPrimary}
            />
          ))
        )}
      </g>
    </g>
  );
}
