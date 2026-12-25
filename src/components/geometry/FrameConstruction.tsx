"use client";

/**
 * Movement A — Frame Construction.
 * Incomplete rectangular architectural frames and diagonal drafting beams
 * that construct, extend, and resize smoothly as scroll progresses.
 */
export function FrameConstruction({ isLight }: { isLight: boolean }) {
  const stroke = isLight ? "#172B28" : "#E9E2D4";
  const accent = "#C56A45";

  return (
    <g className="geo-frames-layer" opacity={isLight ? 0.24 : 0.22}>
      {/* Primary incomplete architectural frame spanning center-left */}
      <path
        d="M 240 225 L 720 225 L 720 560 M 640 675 L 240 675 L 240 310"
        fill="none"
        stroke={stroke}
        strokeWidth="1.25"
        pathLength={1}
        className="geo-draw geo-frame-primary"
      />

      {/* Secondary vertical framing rectangle (right column) */}
      <rect
        x="960"
        y="120"
        width="280"
        height="480"
        fill="none"
        stroke={stroke}
        strokeWidth="0.9"
        pathLength={1}
        className="geo-draw geo-frame-tall"
      />

      {/* Intersecting fine wireframe square overlapping circle center */}
      <rect
        x="560"
        y="225"
        width="240"
        height="240"
        fill="none"
        stroke={accent}
        strokeWidth="1.05"
        pathLength={1}
        className="geo-draw geo-frame-square"
      />

      {/* Extended horizontal & vertical datum planes */}
      <line
        x1="120"
        y1="340"
        x2="1340"
        y2="340"
        stroke={stroke}
        strokeWidth="0.7"
        pathLength={1}
        className="geo-draw geo-datum-h"
      />
      <line
        x1="720"
        y1="60"
        x2="720"
        y2="840"
        stroke={stroke}
        strokeWidth="0.7"
        pathLength={1}
        className="geo-draw geo-datum-v"
      />

      {/* Diagonal construction axis rotating into alignment with scroll */}
      <line
        x1="240"
        y1="675"
        x2="1200"
        y2="225"
        stroke={accent}
        strokeWidth="0.9"
        strokeDasharray="10 8"
        className="geo-diagonal-axis"
        opacity="0.75"
      />

      {/* Fine orthogonal drafting mesh overlay (inspired by layered Swiss poster ref) */}
      <g className="geo-fine-mesh" opacity="0.38">
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={`mx-${i}`}
            x1={780 + i * 24}
            y1="260"
            x2={780 + i * 24}
            y2="470"
            stroke={stroke}
            strokeWidth="0.55"
          />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={`my-${i}`}
            x1="780"
            y1={260 + i * 24}
            x2={948}
            y2={260 + i * 24}
            stroke={stroke}
            strokeWidth="0.55"
          />
        ))}
      </g>
    </g>
  );
}
