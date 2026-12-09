import { useEffect, useState } from "react";
import { Clock, Dumbbell, Flame } from "lucide-react";
import MemberLayout from "../../components/layout/MemberLayout";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { SearchInput, SelectField } from "../../components/ui/FormFields";
import StatusBadge from "../../components/ui/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";
import { fmtDate } from "../../utils/scheduleDates";

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "completed", label: "Completed" },
  { value: "rescheduled", label: "Rescheduled" },
  { value: "no-show", label: "No show" },
];

export default function WorkoutLogPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    memberService
      .getWorkoutLogs(user.id)
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res) ? res : [];
        setLogs(rows);
        if (rows[0]?.id) setSelectedId(rows[0].id);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load workout logs.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const filtered = logs.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.goal?.toLowerCase().includes(q);
    const itemStatus = String(item.status || "").toLowerCase();
    const matchStatus = statusFilter === "all" || itemStatus === statusFilter;
    return matchText && matchStatus;
  });

  const activeLog = filtered.find((l) => l.id === selectedId) || filtered[0] || null;

  return (
    <MemberLayout
      sectionLabel="Training History"
      pageTitle="Workout Log"
      subtitle="Review completed workouts, volume loads, and exercise checklists."
      headerRight={
        <Button variant="secondary" size="md" to="/member/progress">
          View Body Progress
        </Button>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Session List */}
          <Card delay={40} className="lg:col-span-5">
            <CardHeader
              title="Logged Sessions"
              subtitle={`${filtered.length} session${filtered.length === 1 ? "" : "s"}`}
            />

            <div className="mb-4 grid gap-2.5 sm:grid-cols-2">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search routine…"
              />
              <SelectField
                label="Filter status"
                labelVisible={false}
                compact
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={STATUS_FILTER_OPTIONS}
              />
            </div>

            {filtered.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No matching workout sessions found.
              </p>
            ) : (
              <ul className="space-y-2">
                {filtered.map((item) => {
                  const isSelected = activeLog?.id === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={[
                          "w-full rounded-xl border px-3.5 py-3 text-left transition-all duration-150",
                          isSelected
                            ? "border-[#3b82f6] bg-[#3b82f6]/15"
                            : "border-[#2b394c] bg-[#101826] hover:border-[#3b82f6]/50",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-white">
                            {item.title}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {fmtDate(item.date)} · {item.done}/{item.total} exercises ·{" "}
                          <span className="font-mono text-slate-300">{item.weight} kg</span>
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Right Log Detail */}
          <Card delay={90} className="lg:col-span-7">
            {activeLog ? (
              <>
                <CardHeader
                  title={activeLog.title}
                  subtitle={`${fmtDate(activeLog.date)} · ${activeLog.goal || "Training Session"}`}
                  right={<StatusBadge status={activeLog.status} />}
                />

                <div className="mb-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" /> Duration
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-white">
                      {activeLog.duration || 0} min
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Dumbbell className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" /> Volume Load
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-white">
                      {activeLog.weight || 0} kg
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Flame className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" /> Completion
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-white">
                      {activeLog.done}/{activeLog.total}
                    </p>
                  </div>
                </div>

                {activeLog.note && (
                  <p className="mb-5 rounded-xl border border-[#2b394c] bg-[#101826] p-3.5 text-xs leading-relaxed text-slate-300">
                    {activeLog.note}
                  </p>
                )}

                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Exercise Breakdown
                </h3>
                {activeLog.exercises?.length ? (
                  <ul className="space-y-2">
                    {activeLog.exercises.map((ex, idx) => (
                      <li
                        key={`${ex.name}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2b394c] bg-[#101826] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-medium text-slate-100">{ex.name}</span>
                        <span className="font-mono text-slate-300">
                          {ex.sets} × {ex.reps} {ex.weight ? `@ ${ex.weight} kg` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">No exercise breakdown recorded.</p>
                )}
              </>
            ) : (
              <p className="py-12 text-center text-xs text-slate-400">
                Select a workout session to inspect exercise logs.
              </p>
            )}
          </Card>
        </div>
      )}
    </MemberLayout>
  );
}
