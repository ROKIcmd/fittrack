import { useCallback, useEffect, useMemo, useState } from "react";
import {
  completeSession,
  getSchedule,
  markNoShow as markSessionNoShow,
  startSession,
} from "../services/trainerScheduleService";
import { addDays, startOfWeek, todayIso, weekDays } from "../utils/scheduleDates";

const byStartTime = (a, b) => a.startTime.localeCompare(b.startTime);

export function useTrainerSchedule(trainerId) {
  const today = todayIso();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today));
  const [sessions, setSessions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getSchedule(trainerId, weekStart)
      .then((data) => {
        if (cancelled) return;
        const sorted = [...(data || [])].sort(
          (a, b) => a.date.localeCompare(b.date) || byStartTime(a, b),
        );
        setSessions(sorted);
        setSelectedDate((prev) => {
          const daysOfWeek = weekDays(weekStart);
          if (daysOfWeek.includes(prev)) return prev;
          if (daysOfWeek.includes(today)) return today;
          return sorted[0]?.date ?? weekStart;
        });
        setSelectedSessionId(null);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load schedule");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [trainerId, weekStart, today]);

  useEffect(() => {
    if (!loading && sessions.length && !sessions.some((s) => s.date === selectedDate) && selectedDate === today) {
      setSelectedDate(sessions[0].date);
    }
  }, [loading, sessions, selectedDate, today]);

  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  const countsByDay = useMemo(() => {
    const counts = {};
    for (const s of sessions) {
      counts[s.date] = (counts[s.date] || 0) + 1;
    }
    return counts;
  }, [sessions]);

  const daySessions = useMemo(
    () => sessions.filter((s) => s.date === selectedDate).sort(byStartTime),
    [sessions, selectedDate],
  );

  const selectedSession = useMemo(() => {
    if (!daySessions.length) return null;
    return (
      daySessions.find((s) => s.id === selectedSessionId) ??
      daySessions.find((s) => s.status === "SCHEDULED" || s.status === "STARTED") ??
      daySessions[0]
    );
  }, [daySessions, selectedSessionId]);

  const summary = useMemo(() => {
    const completed = daySessions.filter((s) => s.status === "COMPLETED").length;
    return {
      total: daySessions.length,
      completed,
      remaining: daySessions.length - completed,
    };
  }, [daySessions]);

  const mutate = useCallback(async (action, id) => {
    setBusy(true);
    setError(null);
    try {
      const updated = await action(id);
      setSessions((list) => list.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err.message || "Action failed");
    } finally {
      setBusy(false);
    }
  }, []);

  return {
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
    selectDate: (iso) => {
      setSelectedDate(iso);
      setSelectedSessionId(null);
    },
    selectSession: setSelectedSessionId,
    nextWeek: () => setWeekStart((w) => addDays(w, 7)),
    prevWeek: () => setWeekStart((w) => addDays(w, -7)),
    thisWeek: () => setWeekStart(startOfWeek(today)),
    start: (id) => mutate(startSession, id),
    complete: (id) => mutate(completeSession, id),
    markNoShow: (id) => mutate(markSessionNoShow, id),
  };
}
