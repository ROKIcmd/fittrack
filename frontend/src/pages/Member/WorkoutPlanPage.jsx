// frontend/src/pages/member/WorkoutPlanPage.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Dumbbell } from "lucide-react";
import MemberLayout from "../../components/MemberLayout";
import SectionCard from "../../components/SectionCard";
import PlanCalendar from "../../components/PlanCalendar";
import PlanDetails from "../../components/PlanDetails";
import DietPlan from "../../components/DietPlan";
import RescheduleForm from "../../components/RescheduleForm";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";
import { fetchHolidays } from "../../data/holidays";
import { iso } from "../../data/workoutPlans";

const TODAY = new Date();
const TODAY_ISO = iso(TODAY);

const EMPTY_DIET = {
  kcal: "2,400",
  protein: "150g",
  carbs: "260g",
  water: "3.0L",
  meals: [],
};

export default function WorkoutPlanPage() {
  const { user } = useAuth();
  const [view, setView] = useState({ y: TODAY.getFullYear(), m: TODAY.getMonth() });
  const [selected, setSelected] = useState(TODAY_ISO);
  const [holidays, setHolidays] = useState({});
  const [sessionsList, setSessionsList] = useState([]);
  const [diet, setDiet] = useState(EMPTY_DIET);
  const [requests, setRequests] = useState({});
  const [error, setError] = useState("");

  const loadPlan = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await memberService.getWorkoutPlan(user.id);
      setSessionsList(data.sessions || []);
      if (data.diet) setDiet(data.diet);
      const reqMap = {};
      for (const r of data.requests || []) {
        reqMap[r.originalDate] = r;
      }
      setRequests(reqMap);
    } catch (err) {
      setError(err.message);
    }
  }, [user?.id]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  useEffect(() => {
    fetchHolidays(view.y).then((map) => setHolidays((h) => ({ ...h, ...map }))).catch(() => {});
  }, [view.y]);

  const planByDate = useMemo(() => {
    const map = {};
    for (const s of sessionsList) {
      map[s.date] = s;
    }
    return map;
  }, [sessionsList]);

  const planFor = useCallback((dateIso) => planByDate[dateIso] || null, [planByDate]);

  const reschedulableSessions = useMemo(
      () => sessionsList.filter((s) => s.date >= TODAY_ISO && s.status === "SCHEDULED" && !requests[s.date]),
      [sessionsList, requests]
  );

  const shift = (delta) =>
      setView(({ y, m }) => {
        const d = new Date(y, m + delta, 1);
        return { y: d.getFullYear(), m: d.getMonth() };
      });

  const submitRequest = async ({ session, newDate, slot, reason }) => {
    const target = planByDate[session];
    if (!target || !user?.id) return;
    setError("");
    try {
      const created = await memberService.requestReschedule(user.id, {
        sessionId: target.id,
        newDate,
        slot,
        reason,
      });
      setRequests((r) => ({ ...r, [created.originalDate]: created }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
      <MemberLayout pageTitle="Workout Plan" PageIcon={Dumbbell}>
        {error && <p className="mb-3 rounded-xl bg-red-500/20 px-4 py-2 text-sm text-red-200">{error}</p>}
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col gap-5">
            <SectionCard title="Schedule" delay={100}>
              <PlanCalendar
                  year={view.y}
                  month={view.m}
                  selected={selected}
                  todayIso={TODAY_ISO}
                  planFor={planFor}
                  holidays={holidays}
                  pending={requests}
                  onSelect={setSelected}
                  onPrev={() => shift(-1)}
                  onNext={() => shift(1)}
              />
            </SectionCard>
            <SectionCard title="Reschedule" delay={260}>
              <RescheduleForm
                  sessions={reschedulableSessions}
                  selectedIso={selected}
                  todayIso={TODAY_ISO}
                  holidays={holidays}
                  onSubmit={submitRequest}
              />
            </SectionCard>
          </div>
          <div className="flex flex-col gap-5">
            <SectionCard title="Details" delay={160}>
              <PlanDetails key={selected} dateIso={selected} plan={planFor(selected)} holiday={holidays[selected]} request={requests[selected]} />
            </SectionCard>
            <SectionCard title="Diet Plan" delay={320}>
              <DietPlan key={selected} diet={diet} />
            </SectionCard>
          </div>
        </div>
      </MemberLayout>
  );
}