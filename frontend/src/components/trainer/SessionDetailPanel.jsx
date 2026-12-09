import { useState } from "react";
import { Clock, Play, CheckCircle2, UserX } from "lucide-react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import ConfirmDialog from "../ui/ConfirmDialog";
import StatusBadge from "../ui/StatusBadge";
import { formatMediumDate, formatTimeRange } from "../../utils/scheduleDates";

export default function SessionDetailPanel({
  session,
  busy = false,
  onStart,
  onComplete,
  onMarkNoShow,
}) {
  const [confirmKind, setConfirmKind] = useState(null);

  if (!session) {
    return (
      <Card delay={90}>
        <CardHeader title="Session Details" subtitle="Select a session from the daily list" />
        <p className="py-10 text-center text-xs text-slate-400">
          Choose a scheduled client block on the left to start, complete, or mark attendance.
        </p>
      </Card>
    );
  }

  const status = String(session.status || "SCHEDULED").toUpperCase();
  const canStart = status === "SCHEDULED" || status === "RESCHEDULED";
  const canFinish = status === "SCHEDULED" || status === "STARTED" || status === "RESCHEDULED";

  return (
    <Card delay={90}>
      <CardHeader
        title={session.title}
        subtitle={`${formatMediumDate(session.date)} · ${session.focus || "Coaching Session"}`}
        right={<StatusBadge status={status} />}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#2b394c] bg-[#101826] p-4">
        <div className="flex items-center gap-3.5">
          <Avatar name={session.memberName} size="md" />
          <div>
            <p className="text-sm font-bold text-white">{session.memberName}</p>
            <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-slate-300">
              <Clock className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              {formatTimeRange(session.startTime, session.durationMinutes)}
            </p>
          </div>
        </div>
      </div>

      {session.note && (
        <div className="mb-5 rounded-xl border border-[#2b394c] bg-[#101826] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Session Focus & Notes
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{session.note}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-[#2b394c] pt-4">
        {canStart && (
          <Button
            variant="secondary"
            size="md"
            loading={busy}
            onClick={() => onStart(session.id)}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Start Session</span>
          </Button>
        )}

        {canFinish && (
          <>
            <Button
              variant="primary"
              size="md"
              loading={busy}
              onClick={() => setConfirmKind("complete")}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Mark Completed</span>
            </Button>

            <Button
              variant="danger"
              size="md"
              loading={busy}
              onClick={() => setConfirmKind("no-show")}
            >
              <UserX className="h-4 w-4" aria-hidden="true" />
              <span>Mark No-Show</span>
            </Button>
          </>
        )}

        {!canFinish && (
          <p className="text-xs text-slate-400">
            This session has been finalized ({status.toLowerCase().replace("_", " ")}).
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirmKind === "complete"}
        title="Complete Training Session?"
        subtitle={`${session.memberName} · ${session.title}`}
        confirmLabel="Mark Completed"
        busy={busy}
        onCancel={() => setConfirmKind(null)}
        onConfirm={async () => {
          await onComplete(session.id);
          setConfirmKind(null);
        }}
      >
        This will record the session as completed in {session.memberName}&apos;s workout log.
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmKind === "no-show"}
        title="Mark Client as No-Show?"
        subtitle={`${session.memberName} · ${session.title}`}
        confirmLabel="Mark No-Show"
        tone="danger"
        busy={busy}
        onCancel={() => setConfirmKind(null)}
        onConfirm={async () => {
          await onMarkNoShow(session.id);
          setConfirmKind(null);
        }}
      >
        This flags the session as a missed appointment on the client&apos;s attendance history.
      </ConfirmDialog>
    </Card>
  );
}
