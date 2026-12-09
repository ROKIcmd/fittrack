import { fmtDate } from "../data/workoutPlans";
// Adjust the import path below to wherever your Notice component lives
import Notice from "./Notice";

const stagger = (ms) => ({ animationDelay: `${ms}ms` });
const rise = "animate-fade-up";

const RESCHEDULABLE_STATUSES = new Set(["upcoming", "scheduled", "rescheduled"]);

// Render with key={dateIso} so the entrance animation replays on every selection.
export default function PlanDetails({ dateIso, plan, holiday, requests = [], onReschedule }) {
    const session = plan;
    const latestReq = session ? requests.find((r) => r.sessionId === session.id) : null;
    const isPending = String(latestReq?.status).toLowerCase() === "pending";

    const status = String(session?.status ?? "scheduled").toLowerCase();
    const canReschedule = Boolean(session) && RESCHEDULABLE_STATUSES.has(status) && !isPending;

    return (
        <div className="max-h-[190px] overflow-y-auto pr-2 [scrollbar-color:white_transparent] [scrollbar-width:thin]">
            <p style={stagger(0)} className={`${rise} mb-1 text-sm text-white/70`}>
                {fmtDate(dateIso, { weekday: "long", month: "long", day: "numeric" })}
            </p>

            {holiday && (
                <p style={stagger(40)} className={`${rise} mb-2 rounded-xl bg-red-500/15 px-3 py-1.5 text-sm text-red-300`}>
                    Public holiday: {holiday}
                </p>
            )}

            {latestReq && isPending && (
                <Notice tone="warning" className="mb-4">
                    Reschedule requested for {fmtDate(latestReq.newDate)} ({latestReq.slot}) — awaiting trainer approval.
                </Notice>
            )}

            {session ? (
                <>
                    <p style={stagger(90)} className={rise}>Goal: {session.goal} ({session.title}, {session.time})</p>
                    <p style={stagger(130)} className={rise}>Exercises/Reps/Sets:</p>
                    <ul className="list-disc pl-6">
                        {session.exercises.map((e, i) => (
                            <li key={e.name} style={stagger(170 + i * 70)} className={rise}>
                                {e.name}/{e.reps} reps/{e.sets} sets
                            </li>
                        ))}
                    </ul>

                    {canReschedule && onReschedule && (
                        <button
                            type="button"
                            onClick={() => onReschedule(session)}
                            style={stagger(170 + session.exercises.length * 70)}
                            className={`${rise} mt-3 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20 active:scale-95`}
                        >
                            Reschedule session
                        </button>
                    )}
                </>
            ) : (
                <p style={stagger(90)} className={rise}>Rest day. Recover, stretch and stay hydrated.</p>
            )}
        </div>
    );
}