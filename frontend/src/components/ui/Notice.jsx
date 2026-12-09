import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const TONES = {
  success: {
    cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-200",
    Icon: CheckCircle2,
  },
  error: {
    cls: "border-rose-500/35 bg-rose-500/15 text-rose-200",
    Icon: AlertCircle,
  },
  info: {
    cls: "border-blue-500/35 bg-blue-500/15 text-blue-200",
    Icon: Info,
  },
  warning: {
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-200",
    Icon: AlertCircle,
  },
};

export default function Notice({ tone = "info", children, className = "" }) {
  if (!children) return null;
  const entry = TONES[tone] ?? TONES.info;
  const Icon = entry.Icon;

  return (
    <div
      role="status"
      className={`animate-scale-in flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${entry.cls} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
