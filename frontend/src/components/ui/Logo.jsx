import { Link } from "react-router-dom";

const SIZES = {
  sm: { icon: "h-7 w-7", text: "text-lg" },
  md: { icon: "h-9 w-9", text: "text-xl" },
  lg: { icon: "h-11 w-11", text: "text-2xl" },
};

export default function Logo({ to = "/", size = "md", subtitle, className = "" }) {
  const s = SIZES[size] ?? SIZES.md;
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex items-center justify-center rounded-xl bg-blue-500/15 p-1.5 ring-1 ring-blue-500/30">
        <svg viewBox="0 0 48 48" className={`${s.icon} shrink-0 text-[#3b82f6]`} aria-hidden="true">
          <path d="M8 12h16v8H16v5h9v8h-9v11H8z" fill="currentColor" />
          <path
            d="M27 26 40 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M30 9h12v12"
            fill="none"
            stroke="currentColor"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-sans font-bold tracking-tight text-slate-50 ${s.text}`}>
          Fit<span className="text-[#3b82f6]">Track</span>
        </span>
        {subtitle && (
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!to) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      to={to}
      aria-label="FitTrack home"
      className={`inline-flex items-center rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#3b82f6]/70 ${className}`}
    >
      {content}
    </Link>
  );
}
