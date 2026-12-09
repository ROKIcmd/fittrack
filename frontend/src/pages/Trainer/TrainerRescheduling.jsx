import { useEffect, useState } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { TextArea, TextField } from "../../components/ui/FormFields";
import StatusBadge from "../../components/ui/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { trainerService } from "../../services/trainerService";
import { formatIsoDateTimeShort } from "../../utils/scheduleDates";

export default function TrainerRescheduling() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [reply, setReply] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    trainerService
      .getReschedules(user.id)
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res) ? res : [];
        setRequests(rows);
        if (rows[0]?.id) setSelectedId(rows[0].id);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load reschedule requests.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const active = requests.find((r) => r.id === selectedId) || requests[0] || null;

  async function respond(status) {
    if (!active) return;
    setNotice(null);
    if (status === "Suggested" && !suggestion.trim()) {
      return setNotice({ tone: "error", text: "Enter a suggested date/time first." });
    }
    setBusy(true);
    try {
      const updated = await trainerService.respondReschedule(user.id, active.id, {
        status,
        reply: reply.trim(),
        suggestion: suggestion.trim(),
      });
      setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      window.dispatchEvent(new Event("fittrack:reschedules-updated"));
      setReply("");
      setSuggestion("");
      setNotice({ tone: "success", text: `Request marked as ${updated.status}.` });
    } catch (err) {
      setNotice({ tone: "error", text: err.message || "Could not send response." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <TrainerLayout
      sectionLabel="Schedule Requests"
      pageTitle="Rescheduling"
      subtitle="Approve, decline, or propose alternate coaching slots for member requests."
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Request Queue */}
          <Card delay={40} className="lg:col-span-5">
            <CardHeader
              title="Member Requests"
              subtitle={`${requests.filter((r) => String(r.status).toLowerCase() === "pending").length} pending review`}
            />

            {requests.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No reschedule requests in your inbox.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {requests.map((req) => {
                  const isSelected = active?.id === req.id;
                  return (
                    <li key={req.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(req.id);
                          setNotice(null);
                        }}
                        className={[
                          "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-150",
                          isSelected
                            ? "border-[#3b82f6] bg-[#3b82f6]/15"
                            : "border-[#2b394c] bg-[#101826] hover:border-[#3b82f6]/50",
                        ].join(" ")}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={req.clientName} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {req.clientName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-400">
                              {req.title} · {req.minutes || 60} min
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={String(req.status || "Pending").toLowerCase()} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Active Request Inspector */}
          <Card delay={90} className="lg:col-span-7">
            {active ? (
              <>
                <CardHeader
                  title={active.title}
                  subtitle={`${active.clientName} · Requested ${active.receivedMin || 5} min ago`}
                  right={<StatusBadge status={String(active.status || "Pending").toLowerCase()} />}
                />

                {notice && (
                  <Notice tone={notice.tone} className="mb-4">
                    {notice.text}
                  </Notice>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Original Time
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-200">
                      {formatIsoDateTimeShort(active.from) || active.from}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#3b82f6]/40 bg-[#3b82f6]/10 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                      Requested Time
                    </p>
                    <p className="mt-1 font-mono text-xs text-white">
                      {formatIsoDateTimeShort(active.to) || active.to}
                    </p>
                  </div>
                </div>

                {active.reason && (
                  <div className="mt-4 rounded-xl border border-[#2b394c] bg-[#101826] p-3.5 text-xs">
                    <p className="font-semibold text-slate-300">Member Reason</p>
                    <p className="mt-1 text-slate-400">{active.reason}</p>
                  </div>
                )}

                {active.reply && (
                  <div className="mt-4 rounded-xl border border-[#2b394c] bg-[#101826] p-3.5 text-xs">
                    <p className="font-semibold text-blue-300">Your Previous Reply</p>
                    <p className="mt-1 text-slate-200">{active.reply}</p>
                  </div>
                )}

                <div className="mt-5 space-y-3 border-t border-[#2b394c] pt-4">
                  <TextField
                    label="Alternate time suggestion (optional)"
                    placeholder="e.g. Tomorrow at 5:00 PM"
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                  />
                  <TextArea
                    label="Message to client"
                    placeholder="Confirm timing or suggest an alternate window…"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                  />

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Button
                      variant="primary"
                      size="md"
                      loading={busy}
                      onClick={() => respond("Approved")}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      loading={busy}
                      onClick={() => respond("Suggested")}
                    >
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      <span>Suggest Time</span>
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      loading={busy}
                      onClick={() => respond("Declined")}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      <span>Decline</span>
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <p className="py-12 text-center text-xs text-slate-400">
                Select a member request from the list to respond.
              </p>
            )}
          </Card>
        </div>
      )}
    </TrainerLayout>
  );
}
