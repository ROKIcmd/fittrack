import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardHeader } from "../ui/Card";
import { fetchHolidays } from "../../data/holidays";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STATUS_DOT = {
  completed: "bg-emerald-400",
  upcoming: "bg-blue-400",
  scheduled: "bg-blue-400",
  started: "bg-blue-400",
  rescheduled: "bg-amber-400",
  "no-show": "bg-rose-400",
};

function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function PlanCalendar({
  sessions = [],
  selectedDate,
  onSelectDate,
}) {
  const initial = selectedDate ? new Date(`${selectedDate}T00:00:00`) : new Date();
  const [cursor, setCursor] = useState(
    () => new Date(initial.getFullYear(), initial.getMonth(), 1),
  );
  const [holidays, setHolidays] = useState({});

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  useEffect(() => {
    let cancelled = false;
    fetchHolidays(year, "PH").then((map) => {
      if (!cancelled) setHolidays(map || {});
    });
    return () => {
      cancelled = true;
    };
  }, [year]);

  const byDate = new Map();
  for (const s of sessions) {
    if (s.date) byDate.set(s.date, s);
  }

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(toIsoDate(year, month, d));
  }

  return (
    <Card delay={40}>
      <CardHeader
        title="Training Calendar"
        subtitle={monthLabel}
        right={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2b394c] bg-[#101826] text-slate-300 transition-colors hover:border-[#3b82f6] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2b394c] bg-[#101826] text-slate-300 transition-colors hover:border-[#3b82f6] hover:text-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((d) => (
          <span
            key={d}
            className="pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            {d}
          </span>
        ))}

        {cells.map((iso, idx) => {
          if (!iso) return <span key={`empty-${idx}`} />;
          const session = byDate.get(iso);
          const holiday = holidays[iso];
          const isSelected = iso === selectedDate;
          const dayNum = Number(iso.slice(-2));
          const dotColor = session
            ? STATUS_DOT[String(session.status || "upcoming").toLowerCase()] || "bg-blue-400"
            : "";

          return (
            <button
              key={iso}
              type="button"
              title={holiday || (session ? `${session.title} (${session.time})` : iso)}
              onClick={() => onSelectDate(iso)}
              className={[
                "relative flex h-11 flex-col items-center justify-center rounded-xl border text-xs font-medium transition-all duration-150",
                isSelected
                  ? "border-[#3b82f6] bg-[#3b82f6]/20 text-white"
                  : session
                    ? "border-[#2b394c] bg-[#101826] text-slate-100 hover:border-[#3b82f6]/60"
                    : "border-transparent bg-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
              ].join(" ")}
            >
              <span className="font-mono tabular-nums">{dayNum}</span>
              <span className="mt-0.5 flex items-center gap-1">
                {session && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
                {holiday && <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#2b394c] pt-3 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-400" /> Scheduled
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Rescheduled
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-purple-400" /> Holiday
        </span>
      </div>
    </Card>
  );
}
