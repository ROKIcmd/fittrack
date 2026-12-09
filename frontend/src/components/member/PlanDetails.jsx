import { Clock, Dumbbell } from "lucide-react";
import Button from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import StatusBadge from "../ui/StatusBadge";
import { fmtDate } from "../../utils/scheduleDates";

export default function PlanDetails({ session, onOpenReschedule }) {
  if (!session) {
    return (
      <Card delay={80}>
        <CardHeader title="Session Plan" subtitle="Select a date from the calendar" />
        <p className="py-8 text-center text-xs text-slate-400">
          Rest day or no workout session assigned for this date.
        </p>
      </Card>
    );
  }

  const statusKey = String(session.status || "upcoming").toLowerCase();
  const canReschedule = statusKey === "upcoming" || statusKey === "scheduled";

  return (
    <Card delay={80}>
      <CardHeader
        title={session.title}
        subtitle={`${fmtDate(session.date)} · ${session.goal || "Workout Routine"}`}
        right={<StatusBadge status={statusKey} />}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2b394c] bg-[#101826] px-4 py-3 text-xs">
        <span className="inline-flex items-center gap-2 font-mono text-slate-200">
          <Clock className="h-4 w-4 text-blue-400" aria-hidden="true" />
          {session.time}
        </span>

        {canReschedule && onOpenReschedule && (
          <Button variant="secondary" size="sm" onClick={() => onOpenReschedule(session)}>
            Request reschedule
          </Button>
        )}
      </div>

      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Assigned Exercises
      </h3>

      {session.exercises?.length ? (
        <ul className="space-y-2">
          {session.exercises.map((ex, idx) => (
            <li
              key={`${ex.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#2b394c] bg-[#101826] px-3.5 py-2.5 text-xs"
            >
              <span className="flex items-center gap-2.5 font-medium text-slate-100">
                <Dumbbell className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                {ex.name}
              </span>
              <span className="font-mono text-slate-300">
                {ex.sets} sets × {ex.reps}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-400">No individual exercises listed for this session.</p>
      )}
    </Card>
  );
}
