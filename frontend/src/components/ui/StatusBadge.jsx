const STATUS_CONFIG = {
  active: {
    label: "Active",
    cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    dot: "bg-emerald-400",
  },
  completed: {
    label: "Completed",
    cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
  approved: {
    label: "Approved",
    cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
  assigned: {
    label: "Assigned",
    cls: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
  started: {
    label: "In progress",
    cls: "border-blue-500/40 bg-blue-500/15 text-blue-300",
    dot: "bg-blue-400",
  },
  upcoming: {
    label: "Upcoming",
    cls: "border-blue-500/40 bg-blue-500/15 text-blue-300",
    dot: "bg-blue-400",
  },
  suggested: {
    label: "Time suggested",
    cls: "border-blue-500/40 bg-blue-500/15 text-blue-300",
  },
  rescheduled: {
    label: "Rescheduled",
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  pending: {
    label: "Pending",
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  draft: {
    label: "Draft",
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  "not-set": {
    label: "Not set",
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  warn: {
    label: "Pending",
    cls: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  },
  no_show: {
    label: "No show",
    cls: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  },
  "no-show": {
    label: "No show",
    cls: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  },
  expired: {
    label: "Expired",
    cls: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  },
  declined: {
    label: "Declined",
    cls: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  },
  scheduled: {
    label: "Scheduled",
    cls: "border-slate-500/35 bg-slate-500/15 text-slate-300",
  },
};

export default function StatusBadge({ status = "scheduled", children, className = "" }) {
  const key = String(status || "scheduled").toLowerCase().replace(/_/g, "-");
  const entry = STATUS_CONFIG[key] ?? {
    label: children || status,
    cls: "border-slate-500/35 bg-slate-500/15 text-slate-300",
  };

  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold ${entry.cls} ${className}`}
    >
      {entry.dot && <span className={`h-1.5 w-1.5 rounded-full ${entry.dot}`} aria-hidden="true" />}
      {children ?? entry.label}
    </span>
  );
}
