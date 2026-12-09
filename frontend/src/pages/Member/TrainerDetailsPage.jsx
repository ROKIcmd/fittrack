import { useEffect, useState } from "react";
import { CalendarDays, Sparkles } from "lucide-react";
import MemberLayout from "../../components/layout/MemberLayout";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";

export default function TrainerDetailsPage() {
  const { user } = useAuth();
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    memberService
      .getTrainer(user.id)
      .then((res) => {
        if (!cancelled) setTrainer(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load trainer details.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const fullName = trainer?.assigned === false
    ? ""
    : [trainer?.firstName, trainer?.lastName].filter(Boolean).join(" ") || "Coach";

  return (
    <MemberLayout
      sectionLabel="Coaching"
      pageTitle="Trainer Details"
      subtitle="Credentials, specialization, and coaching notes from your assigned trainer."
      headerRight={
        <Button variant="primary" size="md" to="/member/workout-plan">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>View Schedule</span>
        </Button>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d]" />
      ) : trainer?.assigned === false ? (
        <Card>
          <p className="py-8 text-center text-sm text-slate-400">
            No personal trainer is currently assigned to your membership.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card delay={40} className="lg:col-span-5">
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-5">
              <Avatar src={trainer?.photoUrl} name={fullName} size="xl" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Assigned Coach
                </p>
                <h2 className="font-display text-3xl font-extrabold uppercase tracking-wide text-white">
                  {fullName}
                </h2>
                <p className="text-sm font-medium text-slate-200">{trainer?.specialization}</p>
                <p className="text-xs text-slate-400">
                  {trainer?.experience} · Active Roster: {trainer?.clients}
                </p>
              </div>
            </div>

            {trainer?.message && (
              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 text-xs leading-relaxed text-slate-200">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-blue-200">Coach Note</p>
                  <p className="mt-1">{trainer.message}</p>
                </div>
              </div>
            )}
          </Card>

          <Card delay={90} className="lg:col-span-7">
            <CardHeader
              title="Credentials & Focus"
              subtitle="Verified FitTrack coaching profile"
            />

            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  First Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">{trainer?.firstName}</dd>
              </div>

              <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Last Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">{trainer?.lastName}</dd>
              </div>

              <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4 sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Education & Certifications
                </dt>
                <dd className="mt-1 text-sm text-slate-200">{trainer?.education}</dd>
              </div>

              <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Specialization
                </dt>
                <dd className="mt-1 text-sm text-slate-200">{trainer?.specialization}</dd>
              </div>

              <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Experience & Clients
                </dt>
                <dd className="mt-1 text-sm text-slate-200">
                  {trainer?.experience} ({trainer?.clients})
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      )}
    </MemberLayout>
  );
}
