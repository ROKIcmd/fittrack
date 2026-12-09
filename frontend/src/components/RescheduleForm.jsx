import { useState } from "react";
import { TIME_SLOTS, fmtDate } from "../data/workoutPlans";

const field = "h-8 w-full rounded-full bg-[#d9d9d9] px-4 text-sm text-black outline-none focus:ring-2 focus:ring-blue-400";

function Field({ label, children }) {
  return (
      <label className="block">
        <span className="mb-1 block text-base">{label}</span>
        {children}
      </label>
  );
}

const UPCOMING_STATUSES = new Set(["upcoming", "scheduled", "rescheduled"]);

/**
 * How rescheduling works:
 * 1. The member picks one of their upcoming sessions, a new date, a new time slot and a reason.
 * 2. Submitting creates a request with status "pending" (it shows on the calendar).
 * 3. The trainer approves or declines it on their Rescheduling page. If approved, the session
 *    moves to the new date and the old one is logged as "Rescheduled" in the Workout Log.
 */
export default function RescheduleForm({
                                         sessions = [],
                                         requests = [],
                                         selectedIso,
                                         todayIso,
                                         holidays = {},
                                         onSubmit,
                                       }) {
  const empty = { session: "", newDate: "", slot: "", reason: "" };
  const [form, setForm] = useState(empty);
  const [sent, setSent] = useState(false);

  // Supports todayIso passed either as a helper function () => "YYYY-MM-DD" or a string
  const minDate = typeof todayIso === "function" ? todayIso() : todayIso;

  const set = (k) => (e) => {
    setSent(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  // Include "rescheduled" sessions alongside "upcoming" / "scheduled"
  const upcoming = sessions.filter((s) =>
      UPCOMING_STATUSES.has(String(s.status ?? "upcoming").toLowerCase())
  );

  // Picking a session on the calendar pre-fills "Select Session"
  const preset = upcoming.some((s) => s.date === selectedIso) ? selectedIso : "";
  const session = form.session || preset;

  const error =
      form.newDate && form.newDate < minDate
          ? "Pick today or a later date."
          : form.newDate && form.newDate === session
              ? "Choose a different date from the original session."
              : "";
  const holiday = holidays[form.newDate];
  const valid = session && form.newDate && form.slot && form.reason.trim() && !error;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSubmit({ session, newDate: form.newDate, slot: form.slot, reason: form.reason.trim() });
    setForm(empty);
    setSent(true);
  };

  // Apply inputProps={{ min: minDate }} cleanly onto the native <input>
  const dateInputProps = { min: minDate };

  return (
      <div className="space-y-6">
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <Field label="Select Session">
              <select value={session} onChange={set("session")} className={field}>
                <option value="">Choose a session</option>
                {upcoming.map((s) => (
                    <option key={s.id ?? s.date} value={s.date}>
                      {fmtDate(s.date)} · {s.title} · {s.time}
                    </option>
                ))}
              </select>
            </Field>
            <Field label="New Date">
              <input
                  type="date"
                  {...dateInputProps}
                  value={form.newDate}
                  onChange={set("newDate")}
                  className={field}
              />
            </Field>
            <Field label="New Time Slot">
              <select value={form.slot} onChange={set("slot")} className={field}>
                <option value="">Choose a time</option>
                {TIME_SLOTS.map((t) => (
                    <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Reason for rescheduling">
              <input
                  value={form.reason}
                  onChange={set("reason")}
                  maxLength={120}
                  placeholder="e.g. Work meeting"
                  className={field}
              />
            </Field>
          </div>

          {error && <p className="animate-fade-up text-sm text-red-300">{error}</p>}
          {holiday && !error && (
              <p className="animate-fade-up text-sm text-yellow-200">
                {fmtDate(form.newDate)} is a public holiday ({holiday}). The gym may be closed.
              </p>
          )}
          {sent && (
              <p className="animate-pop-in rounded-xl bg-emerald-500/15 px-3 py-2 text-sm text-emerald-300">
                Request sent! Your trainer will review it and you'll see the update on your calendar.
              </p>
          )}

          <div className="flex justify-end">
            <button
                type="submit"
                disabled={!valid}
                className="rounded-full bg-blue-500 px-6 py-2 font-display text-lg transition hover:bg-blue-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Submit Request
            </button>
          </div>
        </form>

        {requests.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-4">
              <h3 className="font-display text-base text-white/80">Recent Requests</h3>
              <ul className="space-y-2 text-sm">
                {requests.map((r, i) => {
                  const status = String(r.status ?? "pending").toLowerCase();
                  const isSameDate = r.originalDate && r.originalDate === r.newDate;

                  return (
                      <li
                          key={r.id ?? `${r.sessionId ?? r.originalDate}-${i}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2"
                      >
                  <span>
                    {isSameDate
                        ? `Rescheduled to ${fmtDate(r.newDate)} (${r.slot})`
                        : `${fmtDate(r.originalDate)} → ${fmtDate(r.newDate)} (${r.slot})`}
                  </span>
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                status === "approved"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : status === "declined" || status === "rejected"
                                        ? "bg-red-500/20 text-red-300"
                                        : "bg-amber-400/20 text-amber-300"
                            }`}
                        >
                    {status}
                  </span>
                      </li>
                  );
                })}
              </ul>
            </div>
        )}
      </div>
  );
}