export default function ProgressBar({ value = 0, className = "" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className={`relative h-3 w-full overflow-hidden rounded-full border border-white/10 bg-[#101826] ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="relative h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#60a5fa] transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ width: `${clamped}%` }}
      >
        <span className="animate-shimmer absolute inset-0 rounded-full" />
      </div>
    </div>
  );
}
