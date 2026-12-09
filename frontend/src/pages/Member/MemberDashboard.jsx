import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Dumbbell, Sparkles } from "lucide-react";
import MemberLayout from "../../components/layout/MemberLayout";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import ProgressBar from "../../components/ui/ProgressBar";
import { StatTile } from "../../components/ui/StatTile";
import StatusBadge from "../../components/ui/StatusBadge";
import MuscleChart from "../../components/charts/MuscleChart";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../hooks/useDashboard";
import { getMemberDashboard } from "../../services/dashboardService";
import { fmtDate, formatTime } from "../../utils/scheduleDates";

export default function MemberDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useDashboard(getMemberDashboard, user?.id);

  const firstName = data?.firstName || user?.fullName?.split(" ")[0] || "Member";
  const membership = data?.membership;
  const upcoming = data?.upcomingSession;
  const recentWorkouts = data?.recentWorkouts || [];
  const bodyStats = data?.bodyStats;
  const trainer = data?.trainer;

  const chartPoints = (data?.muscleGainProgress || []).map((pt, i) => ({
    x: i,
    y: Number(pt.muscleMassKg),
    label: fmtDate(pt.date, { month: "short", day: "numeric" }) || `Pt ${i + 1}`,
  }));

  return (
    <MemberLayout
      sectionLabel="Member Portal"
      pageTitle={`Welcome back, ${firstName}`}
      subtitle={
        data?.primaryGoal
          ? `Primary focus: ${data.primaryGoal}`
          : "Track your workouts, coaching sessions, and body metrics in one place."
      }
      notifications={data?.notifications || []}
      headerRight={
        <Button variant="primary" size="md" to="/member/workout-plan">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>View Workout Plan</span>
        </Button>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading && !data ? (
        <div className="grid gap-5 lg:grid-cols-12">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`h-56 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] ${
                n % 2 === 1 ? "lg:col-span-7" : "lg:col-span-5"
              }`}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Column (7 cols on desktop) */}
          <div className="space-y-5 lg:col-span-7">
            {/* Membership Summary */}
            <Card delay={40}>
              <CardHeader
                title="Membership Overview"
                subtitle={
                  membership
                    ? `${membership.tier} Tier · ${membership.cycle}`
                    : "Subscription status"
                }
                right={
                  <StatusBadge status={membership?.active ? "active" : "expired"}>
                    {membership?.active ? "Active" : "Inactive"}
                  </StatusBadge>
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-white">
                    {membership?.daysRemaining ?? 0} days
                    <span className="ml-2 font-sans text-xs font-medium text-slate-400">
                      remaining
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Next renewal: {fmtDate(membership?.renewalDate) || "—"}
                  </p>
                </div>

                <Button variant="secondary" size="sm" to="/member/membership">
                  Manage plan
                </Button>
              </div>

              <div className="mt-4">
                <ProgressBar
                  value={membership?.progressPercent ?? 0}
                  max={100}
                  showLabel
                />
              </div>
            </Card>

            {/* Muscle Gain Progress Chart */}
            <Card delay={90}>
              <CardHeader
                title="Muscle Mass Progress"
                subtitle="Tracked body composition trend"
                right={
                  <Button variant="ghost" size="sm" to="/member/progress">
                    <span>Full progress</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                }
              />
              {chartPoints.length > 0 ? (
                <MuscleChart points={chartPoints} yLabel="Muscle mass (kg)" unit="kg" />
              ) : (
                <p className="py-10 text-center text-xs text-slate-400">
                  No progress measurements logged yet.
                </p>
              )}
            </Card>

            {/* Recent Workouts */}
            <Card delay={140}>
              <CardHeader
                title="Recent Workouts"
                subtitle="Latest logged sessions"
                right={
                  <Button variant="ghost" size="sm" to="/member/workout-log">
                    <span>All logs</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                }
              />

              {recentWorkouts.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No workouts logged yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#2b394c]">
                  {recentWorkouts.map((w) => (
                    <li
                      key={w.sessionId}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-100">{w.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {fmtDate(w.date)} · {w.durationMinutes} min · {w.exercisesCompleted}/
                          {w.totalExercises} exercises ·{" "}
                          <span className="font-mono text-slate-300">{w.loadKg} kg</span>
                        </p>
                      </div>
                      <StatusBadge status={w.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Right Column (5 cols on desktop) */}
          <div className="space-y-5 lg:col-span-5">
            {/* Next Session */}
            <Card delay={70}>
              <CardHeader
                title="Upcoming Session"
                subtitle="Next scheduled coaching block"
                right={upcoming ? <StatusBadge status={upcoming.status} /> : null}
              />

              {upcoming ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                          {upcoming.routineCategory || "Training Session"}
                        </p>
                        <h3 className="mt-1 truncate text-base font-bold text-white">
                          {upcoming.title}
                        </h3>
                      </div>
                      <Dumbbell className="h-5 w-5 shrink-0 text-blue-400" aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-mono text-xs text-slate-300">
                      {fmtDate(upcoming.date)} · {formatTime(upcoming.startTime)} ({upcoming.durationMinutes} min)
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <Button variant="primary" size="sm" to="/member/workout-plan">
                      Open session plan
                    </Button>
                    <Button variant="secondary" size="sm" to="/member/workout-plan">
                      Request reschedule
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center">
                  <p className="text-xs text-slate-400">No upcoming session scheduled.</p>
                  <Button variant="secondary" size="sm" to="/member/workout-plan" className="mt-3">
                    Browse workout plan
                  </Button>
                </div>
              )}
            </Card>

            {/* Body Composition 2x2 Grid */}
            <Card delay={120}>
              <CardHeader
                title="Latest Body Stats"
                subtitle={bodyStats?.asOf ? `Updated ${fmtDate(bodyStats.asOf)}` : "Current baseline"}
                right={
                  <Link
                    to="/member/progress"
                    className="text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    History
                  </Link>
                }
              />

              <div className="grid grid-cols-2 gap-3">
                <StatTile label="Weight" value={bodyStats?.weightKg} unit="kg" />
                <StatTile label="Body Fat" value={bodyStats?.bodyFatPercent} unit="%" />
                <StatTile label="Muscle Mass" value={bodyStats?.muscleMassKg} unit="kg" />
                <StatTile label="BMI" value={bodyStats?.bmi} decimals={1} />
              </div>

              {bodyStats?.trainerNote && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-500/25 bg-blue-500/10 p-3.5 text-xs text-slate-200">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
                  <p className="leading-relaxed">{bodyStats.trainerNote}</p>
                </div>
              )}
            </Card>

            {/* Assigned Trainer */}
            <Card delay={170}>
              <CardHeader
                title="Your Coach"
                subtitle="Assigned personal trainer"
                right={
                  <Button variant="ghost" size="sm" to="/member/trainer">
                    Profile
                  </Button>
                }
              />

              {trainer ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar src={trainer.photoUrl} name={trainer.fullName} size="lg" className="!h-14 !w-14 !text-base" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{trainer.fullName}</p>
                      <p className="truncate text-xs text-blue-300">{trainer.specialization}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {trainer.yearsOfExperience} yrs experience · {trainer.currentClients} clients
                      </p>
                    </div>
                  </div>
                  {trainer.shortMessage && (
                    <p className="rounded-xl border border-[#2b394c] bg-[#101826] p-3 text-xs leading-relaxed text-slate-300">
                      "{trainer.shortMessage}"
                    </p>
                  )}
                </div>
              ) : (
                <p className="py-4 text-xs text-slate-400">No trainer assigned yet.</p>
              )}
            </Card>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}
