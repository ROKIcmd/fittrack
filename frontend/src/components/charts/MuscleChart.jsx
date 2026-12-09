import { useId, useState } from "react";

/**
 * Unified Muscle Gain Line/Area Chart shared across:
 * - Member Dashboard
 * - Member Progress Page
 * - Trainer Body Metrics Page
 *
 * Accepts `points`: Array<{ x: number, y: number, label: string }>
 */
export default function MuscleChart({
  points = [],
  yLabel = "Muscle mass (kg)",
  unit = "kg",
  ariaLabel = "Muscle mass progress chart",
  height = 220,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [activeIndex, setActiveIndex] = useState(null);

  if (!points.length) return null;

  const W = 640;
  const H = height;
  const pad = { top: 28, right: 24, bottom: 34, left: 52 };

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => Number(p.y));
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);

  const rawMin = Math.min(...ys);
  const rawMax = Math.max(...ys);
  const yMin = Math.floor(rawMin) - 1;
  const yMax = Math.max(Math.ceil(rawMax) + 1, yMin + 3);
  const tickStep = Math.max(1, Math.ceil((yMax - yMin) / 4));
  const yTicks = [];
  for (let v = yMin; v <= yMax; v += tickStep) yTicks.push(v);

  const sx = (x) =>
    xMax === xMin
      ? (W + pad.left - pad.right) / 2
      : pad.left + ((x - xMin) / (xMax - xMin)) * (W - pad.left - pad.right);
  const sy = (y) =>
    H - pad.bottom - ((y - yMin) / (yMax - yMin || 1)) * (H - pad.top - pad.bottom);

  const plotted = points.map((p) => ({
    ...p,
    px: sx(p.x),
    py: sy(Number(p.y)),
  }));

  const line = plotted.map((p, i) => `${i === 0 ? "M" : "L"}${p.px},${p.py}`).join(" ");
  const baseline = H - pad.bottom;
  const area = `${line} L${plotted[plotted.length - 1].px},${baseline} L${plotted[0].px},${baseline} Z`;

  const xStep = Math.max(1, Math.ceil(plotted.length / 6));
  const xTicks = plotted.filter((_, i) => i % xStep === 0 || i === plotted.length - 1);

  const currentIdx = activeIndex ?? plotted.length - 1;
  const focused = plotted[currentIdx];
  const tipX = Math.min(Math.max(focused.px - 40, pad.left), W - pad.right - 80);
  const tipY = Math.max(focused.py - 50, 4);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y labels */}
        {yTicks.map((t) => (
          <g key={t}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={sy(t)}
              y2={sy(t)}
              stroke="rgba(148,163,184,0.14)"
            />
            <text
              x={pad.left - 10}
              y={sy(t) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="#94a3b8"
              className="font-mono"
            >
              {t}
            </text>
          </g>
        ))}

        {/* X axis ticks */}
        {xTicks.map((pt) => (
          <g key={`${pt.x}-${pt.label}`}>
            <line
              x1={pt.px}
              x2={pt.px}
              y1={pad.top}
              y2={baseline}
              stroke="rgba(148,163,184,0.08)"
            />
            <text
              x={pt.px}
              y={H - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#94a3b8"
            >
              {pt.label}
            </text>
          </g>
        ))}

        {yLabel && (
          <text
            transform={`translate(13 ${(pad.top + baseline) / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize="10"
            fill="#94a3b8"
          >
            {yLabel}
          </text>
        )}

        {/* Area & animated curve */}
        <path d={area} fill={`url(#${uid}-fill)`} className="animate-fade-in" />
        <path
          d={line}
          pathLength="1"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-draw"
          style={{ filter: "drop-shadow(0 0 6px rgba(59,130,246,0.55))" }}
        />

        {/* Focus vertical hairline */}
        <line
          x1={focused.px}
          x2={focused.px}
          y1={pad.top}
          y2={baseline}
          stroke="#3b82f6"
          strokeOpacity="0.35"
          strokeDasharray="3 3"
        />

        {/* Data points */}
        {plotted.map((pt, i) => {
          const isSelected = i === currentIdx;
          const isLast = i === plotted.length - 1;
          return (
            <g key={`${pt.x}-${pt.label}-${i}`}>
              {isLast && (
                <circle
                  cx={pt.px}
                  cy={pt.py}
                  r="4.5"
                  fill="#3b82f6"
                  className="animate-dot-pulse"
                />
              )}
              <circle
                cx={pt.px}
                cy={pt.py}
                r={isSelected ? 5 : 3}
                fill={isSelected ? "#ffffff" : "#93c5fd"}
                stroke={isSelected ? "#3b82f6" : "none"}
                strokeWidth="2"
              />
              <circle
                cx={pt.px}
                cy={pt.py}
                r="14"
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${pt.label}: ${pt.y} ${unit}`}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(i)}
                onBlur={() => setActiveIndex(null)}
                onClick={() => setActiveIndex(i)}
                className="cursor-pointer outline-none"
              />
            </g>
          );
        })}

        {/* Tooltip callout */}
        <g>
          <rect
            x={tipX}
            y={tipY}
            width="80"
            height="38"
            rx="8"
            fill="#0d1726"
            stroke="#3b82f6"
            strokeOpacity="0.7"
          />
          <text
            x={tipX + 40}
            y={tipY + 16}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#f8fafc"
            className="font-mono"
          >
            {focused.y} {unit}
          </text>
          <text
            x={tipX + 40}
            y={tipY + 30}
            textAnchor="middle"
            fontSize="9.5"
            fill="#94a3b8"
          >
            {focused.label}
          </text>
        </g>
      </svg>
    </div>
  );
}
