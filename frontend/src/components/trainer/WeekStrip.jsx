import { weekdayShort } from "../../utils/scheduleDates";

export default function WeekStrip({
  days = [],
  today,
  selectedDate,
  countsByDay = {},
  onSelectDate,
}) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((iso) => {
        const isSelected = iso === selectedDate;
        const isToday = iso === today;
        const count = countsByDay[iso] || 0;
        const dayNumber = Number(iso.slice(-2));

        return (
          <button
            key={iso}
            type="button"
            onClick={() => onSelectDate(iso)}
            className={[
              "flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 transition-all duration-150",
              isSelected
                ? "border-[#3b82f6] bg-[#3b82f6]/20 text-white"
                : "border-[#2b394c] bg-[#101826] text-slate-300 hover:border-[#3b82f6]/50 hover:text-white",
            ].join(" ")}
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {weekdayShort(iso)}
            </span>
            <span className="mt-0.5 font-mono text-base font-bold tabular-nums">
              {dayNumber}
            </span>
            <span
              className={`mt-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-semibold ${
                count > 0
                  ? isSelected
                    ? "bg-[#3b82f6] text-white"
                    : "bg-blue-500/20 text-blue-300"
                  : isToday
                    ? "bg-slate-700 text-slate-200"
                    : "text-slate-500"
              }`}
            >
              {count > 0 ? count : isToday ? "Today" : "0"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
