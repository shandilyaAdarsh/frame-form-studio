"use client";

/**
 * Architectural modular drafting grid & graduated vertical rhythm lines.
 * Inspired by Swiss editorial drafting sheets & Bauhaus construction grids.
 */
export function GridSystem({ isLight }: { isLight: boolean }) {
  const stroke = isLight ? "#172B28" : "#E9E2D4";
  const accent = "#C56A45";

  // Graduated vertical drafting lines on left edge (echoing rhythmic Swiss spacing)
  const graduatedX = [28, 40, 56, 76, 102, 134, 174, 224, 286, 360, 448, 550];
  // Main 6-column x 4-row modular coordinates
  const colX = [240, 480, 720, 960, 1200];
  const rowY = [225, 450, 675];

  return (
    <g className="geo-grid-layer" opacity={isLight ? 0.14 : 0.13}>
      {/* Graduated left-hand vertical drafting bars */}
      <g className="geo-graduated-lines" opacity="0.65">
        {graduatedX.map((x, idx) => (
          <line
            key={`gv-${idx}`}
            x1={x}
            y1="0"
            x2={x}
            y2="900"
            stroke={stroke}
            strokeWidth={idx % 3 === 0 ? 0.9 : 0.5}
          />
        ))}
      </g>

      {/* Primary modular structural grid */}
      {colX.map((x) => (
        <line
          key={`col-${x}`}
          x1={x}
          y1="0"
          x2={x}
          y2="900"
          stroke={stroke}
          strokeWidth="0.7"
          strokeDasharray="6 6"
          className="geo-grid-line"
        />
      ))}
      {rowY.map((y) => (
        <line
          key={`row-${y}`}
          x1="0"
          y1={y}
          x2="1440"
          y2={y}
          stroke={stroke}
          strokeWidth="0.7"
          className="geo-grid-line"
        />
      ))}

      {/* Precision crosshair ticks at grid intersections */}
      {colX.map((x) =>
        rowY.map((y) => (
          <g key={`ix-${x}-${y}`} opacity="0.75">
            <line x1={x - 6} y1={y} x2={x + 6} y2={y} stroke={stroke} strokeWidth="0.85" />
            <line x1={x} y1={y - 6} x2={x} y2={y + 6} stroke={stroke} strokeWidth="0.85" />
          </g>
        ))
      )}

      {/* Subtle architectural coordinate labels */}
      <g
        fill={isLight ? "#172B28" : "#A9A99A"}
        fontFamily="var(--font-jetbrains-mono), monospace"
        fontSize="8.5"
        letterSpacing="1.6"
        opacity="0.7"
      >
        <text x="248" y="218">B-01</text>
        <text x="728" y="218">D-01</text>
        <text x="1208" y="218">F-01</text>
        <text x="488" y="443">C-02</text>
        <text x="968" y="443">E-02</text>
        <text x="248" y="668">B-03</text>
        <text x="728" y="668">D-03</text>
      </g>

      {/* Single terracotta drafting index tick */}
      <circle cx="960" cy="450" r="3" fill={accent} opacity="0.9" />
    </g>
  );
}
