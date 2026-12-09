import { useEffect, useRef, useState } from "react";

export function CountUp({ value, decimals = 0, duration = 700 }) {
  const numeric = Number(value);
  const valid = Number.isFinite(numeric);
  const [shown, setShown] = useState(valid ? numeric : 0);
  const firstRef = useRef(true);
  const latestRef = useRef(shown);
  latestRef.current = shown;

  useEffect(() => {
    if (!valid) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(numeric);
      return undefined;
    }
    const from = firstRef.current ? 0 : latestRef.current;
    firstRef.current = false;
    const started = performance.now();
    let frame = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (numeric - from) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric, valid, duration]);

  if (!valid) return <>—</>;
  return <>{Number(shown).toFixed(decimals)}</>;
}

export function StatTile({
  label,
  value,
  unit = "",
  decimals = 1,
  note = "",
  tone = "muted",
  delay = 0,
  className = "",
}) {
  return (
    <div
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={`animate-fade-up flex flex-col justify-between rounded-2xl border border-[#2b394c] bg-[#161f2d] px-4 py-3.5 ${className}`}
    >
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-bold leading-none tabular-nums text-slate-50">
          {value === null || value === undefined ? (
            "—"
          ) : (
            <CountUp value={value} decimals={decimals} />
          )}
          {unit && <span className="ml-1 font-sans text-xs font-medium text-slate-400">{unit}</span>}
        </span>
        {note && (
          <span
            className={`truncate text-[11px] font-medium ${
              tone === "warn" ? "text-amber-300" : "text-slate-400"
            }`}
          >
            {note}
          </span>
        )}
      </div>
    </div>
  );
}
