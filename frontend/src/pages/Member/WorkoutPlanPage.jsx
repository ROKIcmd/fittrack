import { useEffect, useRef, useState } from "react";
import MemberLayout from "../../components/layout/MemberLayout";
import PlanCalendar from "../../components/member/PlanCalendar";
import PlanDetails from "../../components/member/PlanDetails";
import DietPlanCard from "../../components/member/DietPlanCard";
import RescheduleForm from "../../components/member/RescheduleForm";
import Notice from "../../components/ui/Notice";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";
import { todayIso } from "../../utils/scheduleDates";

export default function WorkoutPlanPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(todayIso());
  const [rescheduleTargetId, setRescheduleTargetId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const rescheduleWrapRef = useRef(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    memberService
      .getWorkoutPlan(user.id)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        const firstUpcoming = (res?.sessions || []).find((s) =>
            ["upcoming", "scheduled", "rescheduled", "started"].includes(String(s.status || "").toLowerCase()),
        );
        const fallback = firstUpcoming || res?.sessions?.[0];
        if (fallback?.date) setSelectedDate(fallback.date);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load workout plan.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const sessions = data?.sessions || [];
  const selectedSession = sessions.find((s) => s.date === selectedDate) || null;

  async function handleRequestReschedule(payload) {
    const created = await memberService.requestReschedule(user.id, payload);
    setData((prev) => ({
      ...prev,
      requests: [created, ...(prev?.requests || [])],
    }));
  }

  return (
    <MemberLayout
      sectionLabel="Training & Nutrition"
      pageTitle="Workout & Diet Plan"
      subtitle="Browse your training calendar, session exercises, and daily nutrition targets."
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading && !data ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <PlanCalendar
              sessions={sessions}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              requests={data?.requests || []}
            />
            <DietPlanCard diet={data?.diet} />
          </div>

          <div className="space-y-5 lg:col-span-7">
            <PlanDetails
              session={selectedSession}
              onOpenReschedule={(session) => {
                setRescheduleTargetId(String(session.id));
                rescheduleWrapRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              requests={data?.requests || []}
            />
            <div ref={rescheduleWrapRef}>
              <RescheduleForm
                key={rescheduleTargetId || "default"}
                sessions={sessions}
                requests={data?.requests || []}
                defaultSessionId={rescheduleTargetId}
                onSubmit={handleRequestReschedule}
              />
            </div>
          </div>
        </div>
      )}
    </MemberLayout>
  );
}
