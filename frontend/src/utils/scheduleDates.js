const pad = (n) => String(n).padStart(2, "0");

export const toIso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromIso = (s) => {
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayIso = () => toIso(new Date());

export const addDays = (iso, n) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
};

export const startOfWeek = (iso) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toIso(d);
};

export const weekDays = (weekStartIso) =>
  Array.from({ length: 7 }, (_, i) => addDays(weekStartIso, i));

export function formatWeekRange(weekStartIso) {
  const a = fromIso(weekStartIso);
  const b = fromIso(addDays(weekStartIso, 6));
  const month = (d) => d.toLocaleDateString("en-US", { month: "long" });
  const sameMonth = a.getMonth() === b.getMonth();
  const range = sameMonth
    ? `${month(a)} ${a.getDate()}–${b.getDate()}`
    : `${month(a)} ${a.getDate()} – ${month(b)} ${b.getDate()}`;
  return `${range}, ${b.getFullYear()}`;
}

export const formatMediumDate = (iso) =>
  fromIso(iso).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

export const formatLongDate = (iso) =>
  fromIso(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export const formatShortDate = (iso) =>
  fromIso(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export const fmtDate = (isoStr, opts = { month: "short", day: "numeric", year: "numeric" }) => {
  if (!isoStr) return "";
  const d = fromIso(isoStr);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", opts);
};

export const fmtDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export const weekdayShort = (iso) =>
  fromIso(iso).toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();

export const weekdayLong = (iso) =>
  fromIso(iso).toLocaleDateString("en-US", { weekday: "long" });

const toMinutes = (time) => {
  const [h, m] = String(time).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function formatTime(time) {
  if (!time) return "";
  const mins = toMinutes(time) % (24 * 60);
  const h24 = Math.floor(mins / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${pad(h12)}:${pad(mins % 60)} ${h24 < 12 ? "AM" : "PM"}`;
}

export const endTime = (time, durationMinutes) => {
  const mins = (toMinutes(time) + durationMinutes) % (24 * 60);
  return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}:00`;
};

export function formatTimeSpan(time, durationMinutes) {
  const strip = (t) => formatTime(t).replace(/^0/, "");
  const start = strip(time);
  const end = strip(endTime(time, durationMinutes));
  const [sTime, sMer] = start.split(" ");
  const [, eMer] = end.split(" ");
  return `${sMer === eMer ? sTime : start}–${end}`;
}

export function formatTimeRange(time, durationMinutes) {
  return `${formatTimeSpan(time, durationMinutes)} · ${durationMinutes} min`;
}

// ISO datetime strings like "2026-11-18T18:00" used in rescheduling
export const formatIsoDateTimeLong = (isoDt) => {
  if (!isoDt) return "";
  const d = new Date(isoDt);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

export const formatIsoDateTimeShort = (isoDt) => {
  if (!isoDt) return "";
  const d = new Date(isoDt);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })}, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

export const formatIsoDateTimeRange = (isoDt, minutes = 60) => {
  if (!isoDt) return "";
  const start = new Date(isoDt);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + minutes * 60000);
  const f = (dt) => dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${f(start)} – ${f(end)}`;
};

export const TIME_SLOTS = [
  "7:00 AM",
  "9:00 AM",
  "11:00 AM",
  "2:00 PM",
  "4:00 PM",
  "6:00 PM",
  "8:00 PM",
];
