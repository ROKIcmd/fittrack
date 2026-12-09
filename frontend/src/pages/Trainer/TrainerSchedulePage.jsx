import { ChevronLeft, ChevronRight } from "lucide-react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { StatTile } from "../../components/ui/StatTile";
import WeekStrip from "../../components/trainer/WeekStrip";
import SessionListItem from "../../components/trainer/SessionListItem";
import SessionDetailPanel from "../../components/trainer/SessionDetailPanel";
import { useAuth } from "../../context/AuthContext";
import { useTrainerSchedule } from "../../hooks/useTrainerSchedule";
import { formatLongDate, formatWeekRange } from "../../utils/scheduleDates";

export default function TrainerSchedulePage() {
  const { user } = useAuth();
  const {
    today,
    weekStart,
    days,
    countsByDay,
    selectedDate,
    daySessions,
    selectedSession,
    summary,
    loading,
    busy,
    error,
    selectDate,
    selectSession,
    nextWeek,
    prevWeek,
    thisWeek,
    start,
    complete,
    markNoShow,
  } = useTrainerSchedule(user?.id);

  return (
    <TrainerLayout
      sectionLabel="Session Management"
      pageTitle="Weekly Schedule"
      subtitle="Run live client sessions, track attendance, and manage your weekly coaching calendar."
      headerRight={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={prevWeek}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Prev Week</span>
          </Button>
          <Button variant="outline" size="sm" onClick={thisWeek}>
            This Week
          </Button>
          <Button variant="secondary" size="sm" onClick={nextWeek}>
            <span>Next Week</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      <div className="space-y-6">
        {/* Top Week Overview Card */}
        <Card delay={40}>
          <CardHeader
            title={formatWeekRange(weekStart)}
            subtitle={formatLongDate(selectedDate)}
            right={
              <span className="font-mono text-xs text-slate-300">
                {summary.completed}/{summary.total} completed today
              </span>
            }
          />
          <WeekStrip
            days={days}
            today={today}
            selectedDate={selectedDate}
            countsByDay={countsByDay}
            onSelectDate={selectDate}
          />
        </Card>

        {/* Daily Metrics Strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatTile label="Selected Day Sessions" value={summary.total} decimals={0} delay={60} />
          <StatTile label="Completed" value={summary.completed} decimals={0} delay={90} />
          <StatTile label="Remaining" value={summary.remaining} decimals={0} delay={120} />
        </div>

        {/* Sessions List + Session Action Panel */}
        {loading ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="h-64 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
            <div className="h-64 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            <Card delay={70} className="lg:col-span-5">
              <CardHeader
                title="Day Run Sheet"
                subtitle={`${daySessions.length} client block${daySessions.length === 1 ? "" : "s"}`}
              />

              {daySessions.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  No coaching sessions scheduled for this date.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {daySessions.map((session) => (
                    <li key={session.id}>
                      <SessionListItem
                        session={session}
                        selected={selectedSession?.id === session.id}
                        onSelect={selectSession}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="lg:col-span-7">
              <SessionDetailPanel
                session={selectedSession}
                busy={busy}
                onStart={start}
                onComplete={complete}
                onMarkNoShow={markNoShow}
              />
            </div>
          </div>
        )}
      </div>
    </TrainerLayout>
  );
}
