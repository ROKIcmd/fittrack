import { useState } from "react";
import Button from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import Notice from "../ui/Notice";
import StatusBadge from "../ui/StatusBadge";
import { SelectField, TextArea, TextField } from "../ui/FormFields";
import { TIME_SLOTS, fmtDate } from "../../utils/scheduleDates";

export default function RescheduleForm({
  sessions = [],
  requests = [],
  defaultSessionId = "",
  onSubmit,
}) {
  const upcoming = sessions.filter((s) =>
    ["upcoming", "scheduled"].includes(String(s.status || "").toLowerCase()),
  );

  const [sessionId, setSessionId] = useState(defaultSessionId || upcoming[0]?.id || "");
  const [newDate, setNewDate] = useState("");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSavedNotice("");

    if (!sessionId) return setError("Choose a session to reschedule.");
    if (!newDate) return setError("Choose a new target date.");
    if (!reason.trim()) return setError("Briefly explain why you want to reschedule.");

    setBusy(true);
    try {
      await onSubmit({
        sessionId: Number(sessionId) || sessionId,
        newDate,
        slot,
        reason: reason.trim(),
      });
      setNewDate("");
      setReason("");
      setSavedNotice("Reschedule request sent to your trainer.");
    } catch (err) {
      setError(err.message || "Could not submit reschedule request.");
    } finally {
      setBusy(false);
    }
  }

  const sessionOptions = upcoming.map((s) => ({
    value: String(s.id),
    label: `${fmtDate(s.date)} · ${s.title} (${s.time})`,
  }));

  return (
    <Card delay={150}>
      <CardHeader
        title="Reschedule Requests"
        subtitle="Propose an alternate date and time to your trainer"
      />

      {error && (
        <Notice tone="error" className="mb-3">
          {error}
        </Notice>
      )}
      {savedNotice && (
        <Notice tone="success" className="mb-3">
          {savedNotice}
        </Notice>
      )}

      {upcoming.length > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <SelectField
            label="Session to reschedule"
            value={String(sessionId)}
            onChange={(e) => setSessionId(e.target.value)}
            options={sessionOptions}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Preferred date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
            <SelectField
              label="Preferred time"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              options={TIME_SLOTS}
            />
          </div>

          <TextArea
            label="Reason"
            placeholder="Share scheduling conflict or preference…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />

          <Button type="submit" variant="primary" size="md" loading={busy}>
            Send Reschedule Request
          </Button>
        </form>
      ) : (
        <p className="text-xs text-slate-400">No upcoming sessions available to reschedule.</p>
      )}

      {requests.length > 0 && (
        <div className="mt-5 border-t border-[#2b394c] pt-4">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recent Requests
          </h3>
          <ul className="space-y-2">
            {requests.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2b394c] bg-[#101826] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-100">
                    {fmtDate(r.originalDate)} → {fmtDate(r.newDate)} ({r.slot})
                  </p>
                  <p className="mt-0.5 truncate text-slate-400">{r.reason}</p>
                </div>
                <StatusBadge status={String(r.status || "Pending").toLowerCase()}>
                  {r.status || "Pending"}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
