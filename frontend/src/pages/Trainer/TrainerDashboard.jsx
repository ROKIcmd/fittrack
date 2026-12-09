import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CalendarCheck2, Clock } from "lucide-react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { SearchInput, SelectField } from "../../components/ui/FormFields";
import { StatTile } from "../../components/ui/StatTile";
import StatusBadge from "../../components/ui/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../hooks/useDashboard";
import { getTrainerDashboard } from "../../services/dashboardService";
import { fmtDate } from "../../utils/scheduleDates";

export default function TrainerDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useDashboard(getTrainerDashboard, user?.id);

  const [search, setSearch] = useState("");
  const [goalFilter, setGoalFilter] = useState("all");

  const clients = data?.clients || [];
  const goals = useMemo(
    () => ["all", ...Array.from(new Set(clients.map((c) => c.goal).filter(Boolean)))],
    [clients],
  );

  const filteredClients = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchText = !q || c.name?.toLowerCase().includes(q) || c.goal?.toLowerCase().includes(q);
    const matchGoal = goalFilter === "all" || c.goal === goalFilter;
    return matchText && matchGoal;
  });

  const stats = data?.stats || [];
  const attention = data?.attention;
  const sessions = data?.sessions || [];
  const requests = data?.requests;

  return (
    <TrainerLayout
      sectionLabel="Coaching Hub"
      pageTitle={data?.trainer?.name ? `Coach ${data.trainer.name.split(" ")[0]}` : "Trainer Dashboard"}
      subtitle={
        data?.trainer?.role ||
        "Monitor your roster, run daily sessions, and keep training plans up to date."
      }
      headerRight={
        <Button variant="primary" size="md" to="/trainer/schedule">
          <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
          <span>Open Weekly Schedule</span>
        </Button>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading && !data ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d]"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d]" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4-Column Stat Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, idx) => (
              <StatTile
                key={s.label}
                label={s.label}
                value={s.value}
                decimals={0}
                note={s.note}
                tone={s.tone}
                delay={idx * 45}
              />
            ))}
          </div>

          {/* Main 2-Column Roster + Today Sidebar */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Client Roster (7 cols) */}
            <Card delay={90} className="lg:col-span-7">
              <CardHeader
                title="Active Clients"
                subtitle={`${filteredClients.length} member${filteredClients.length === 1 ? "" : "s"} assigned`}
                right={
                  <Button variant="ghost" size="sm" to="/trainer/body-metrics">
                    <span>Body Metrics</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                }
              />

              <div className="mb-4 grid gap-2.5 sm:grid-cols-2">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search client or goal…"
                />
                <SelectField
                  label="Filter by goal"
                  labelVisible={false}
                  compact
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value)}
                  options={goals.map((g) => ({
                    value: g,
                    label: g === "all" ? "All goals" : g,
                  }))}
                />
              </div>

              {filteredClients.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No matching clients in your roster.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {filteredClients.map((client) => (
                    <li
                      key={client.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2b394c] bg-[#101826] p-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={client.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {client.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {client.goal} · Next: {client.nextSession || "Unscheduled"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={String(client.workout || "not-set").toLowerCase()}>
                          Plan: {client.workout || "Not set"}
                        </StatusBadge>
                        <StatusBadge status={String(client.diet || "not-set").toLowerCase()}>
                          Diet: {client.diet || "Not set"}
                        </StatusBadge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Right Sidebar (5 cols) */}
            <div className="space-y-5 lg:col-span-5">
              {/* Needs Attention Card */}
              {attention && (
                <Card delay={120}>
                  <CardHeader
                    title={attention.title || "Needs Attention"}
                    subtitle={attention.checkIn || "Client follow-up"}
                    right={
                      attention.count > 0 ? (
                        <StatusBadge status="pending">
                          {attention.count} action{attention.count === 1 ? "" : "s"}
                        </StatusBadge>
                      ) : (
                        <StatusBadge status="completed">All clear</StatusBadge>
                      )
                    }
                  />

                  <div className="flex items-start gap-3 rounded-xl border border-[#2b394c] bg-[#101826] p-3.5 text-xs text-slate-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <p className="leading-relaxed">{attention.text}</p>
                  </div>

                  {attention.to && (
                    <div className="mt-4">
                      <Button variant="secondary" size="sm" to={attention.to}>
                        {attention.cta || "Review items"}
                      </Button>
                    </div>
                  )}
                </Card>
              )}

              {/* Today's Sessions */}
              <Card delay={150}>
                <CardHeader
                  title="Sessions Today"
                  subtitle={fmtDate(data?.sessionsDate) || "Daily run sheet"}
                  right={
                    <Button variant="ghost" size="sm" to="/trainer/schedule">
                      Full week
                    </Button>
                  }
                />

                {sessions.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No coaching sessions scheduled for today.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {sessions.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#2b394c] bg-[#101826] px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">{s.client}</p>
                          <p className="mt-0.5 truncate text-slate-400">{s.detail}</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-blue-300">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {s.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Reschedule Queue Summary */}
              {requests && (
                <Card delay={180}>
                  <CardHeader
                    title="Reschedule Queue"
                    subtitle="Member schedule change requests"
                    right={
                      <StatusBadge status={requests.count > 0 ? "pending" : "completed"}>
                        {requests.count} pending
                      </StatusBadge>
                    }
                  />
                  <p className="text-xs leading-relaxed text-slate-300">{requests.text}</p>
                  <div className="mt-4">
                    <Button
                      variant="primary"
                      size="sm"
                      to={requests.to || "/trainer/rescheduling"}
                    >
                      Manage Reschedules
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}
    </TrainerLayout>
  );
}
