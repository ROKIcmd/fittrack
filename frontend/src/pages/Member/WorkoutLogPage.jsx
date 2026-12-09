// frontend/src/pages/member/WorkoutLogPage.jsx
import { useEffect, useState } from "react";
import MemberLayout from "../../components/MemberLayout";
import LogListItem from "../../components/LogListItem";
import LogDetails from "../../components/LogDetails";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";

export default function WorkoutLogPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    memberService.getWorkoutLogs(user.id)
        .then((data) => {
          setLogs(data || []);
          setSelectedId((data && data[0]?.id) || null);
        })
        .catch(() => setLogs([]))
        .finally(() => setLoading(false));
  }, [user?.id]);

  const selectedLog = logs.find((l) => l.id === selectedId);

  return (
      <MemberLayout pageTitle="Workout Log">
        <div className="grid gap-5 lg:h-[564px] lg:grid-cols-[1.25fr_1fr]">
          <section style={{ animationDelay: "300ms" }} className="animate-fade-up flex min-h-0 flex-col rounded-[25px] bg-[#1f2937]/80 p-5 lg:p-7">
            <h2 className="font-display text-lg">Recent Workout Log</h2>
            <hr className="my-3 border-0 border-t-4 border-[#3b4a60]" />
            <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-3 [scrollbar-color:white_transparent] [scrollbar-width:thin] lg:max-h-none lg:min-h-0 lg:flex-1">
              {loading ? (
                  <p className="text-sm text-white/60">Loading workout logs…</p>
              ) : logs.length === 0 ? (
                  <p className="text-sm text-white/60">No workout logs recorded yet.</p>
              ) : (
                  logs.map((log, i) => (
                      <LogListItem key={log.id} index={i} log={log} selected={log.id === selectedId} onSelect={setSelectedId} />
                  ))
              )}
            </div>
          </section>
          <section style={{ animationDelay: "420ms" }} className="animate-fade-up min-h-[420px] rounded-[18px] border border-[#2b394c] bg-[#1f2937] p-5 lg:min-h-0 lg:p-6">
            <LogDetails key={selectedLog?.id} log={selectedLog} />
          </section>
        </div>
      </MemberLayout>
  );
}