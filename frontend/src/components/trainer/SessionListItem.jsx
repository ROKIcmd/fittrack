import Avatar from "../ui/Avatar";
import StatusBadge from "../ui/StatusBadge";
import { formatTimeSpan } from "../../utils/scheduleDates";

export default function SessionListItem({ session, selected = false, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(session.id)}
      className={[
        "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-150",
        selected
          ? "border-[#3b82f6] bg-[#3b82f6]/15"
          : "border-[#2b394c] bg-[#101826] hover:border-[#3b82f6]/50",
      ].join(" ")}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={session.memberName} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{session.memberName}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400">
            {session.title} ·{" "}
            <span className="font-mono text-slate-300">
              {formatTimeSpan(session.startTime, session.durationMinutes)}
            </span>
          </p>
        </div>
      </div>
      <StatusBadge status={session.status} />
    </button>
  );
}
