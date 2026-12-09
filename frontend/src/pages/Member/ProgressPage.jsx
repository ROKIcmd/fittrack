import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import MemberLayout from "../../components/layout/MemberLayout";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { SelectField } from "../../components/ui/FormFields";
import { StatTile } from "../../components/ui/StatTile";
import StatusBadge from "../../components/ui/StatusBadge";
import MuscleChart from "../../components/charts/MuscleChart";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";

export default function ProgressPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    memberService
      .getProgress(user.id)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        const months = Object.keys(res?.progressByMonth || {});
        if (months.length) setSelectedMonth(months[months.length - 1]);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load body progress.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const monthKeys = Object.keys(data?.progressByMonth || {});
  const monthEntry = data?.progressByMonth?.[selectedMonth] || null;
  const chartPoints = (monthEntry?.points || []).map((pt, i) => ({
    x: Number(pt.day) || i + 1,
    y: Number(pt.value),
    label: `Day ${pt.day}`,
  }));

  return (
    <MemberLayout
      sectionLabel="Body Composition"
      pageTitle="Progress & Metrics"
      subtitle="Track monthly muscle mass growth, latest body metrics, and trainer feedback."
      headerRight={
        <Button variant="secondary" size="md" to="/member/workout-log">
          View Workout Logs
        </Button>
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading && !data ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Chart Column */}
          <Card delay={40} className="lg:col-span-7">
            <CardHeader
              title="Monthly Muscle Gain"
              subtitle={monthEntry?.month || "Select a reporting month"}
              right={
                monthKeys.length > 0 && (
                  <SelectField
                    label="Select month"
                    labelVisible={false}
                    compact
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    options={monthKeys}
                    className="w-40"
                  />
                )
              }
            />

            {chartPoints.length > 0 ? (
              <MuscleChart points={chartPoints} yLabel="Muscle mass (kg)" unit="kg" />
            ) : (
              <p className="py-12 text-center text-xs text-slate-400">
                No metric check-ins recorded for this month yet.
              </p>
            )}
          </Card>

          {/* Metrics & Trainer Note Column */}
          <div className="space-y-5 lg:col-span-5">
            <Card delay={90}>
              <CardHeader
                title="Current Body Metrics"
                subtitle="Latest trainer assessment"
              />
              <div className="grid grid-cols-2 gap-3">
                {(data?.metrics || []).map((m, i) => (
                  <StatTile
                    key={m.label}
                    label={m.label}
                    value={m.value}
                    unit={m.unit}
                    decimals={1}
                    delay={i * 40}
                  />
                ))}
              </div>
            </Card>

            {data?.latestSession && (
              <Card delay={140}>
                <CardHeader
                  title="Latest Assessed Session"
                  subtitle={data.latestSession.trainer}
                  right={
                    <StatusBadge status={String(data.latestSession.status || "completed").toLowerCase()} />
                  }
                />
                <p className="text-sm font-semibold text-white">{data.latestSession.title}</p>
                <p className="mt-1 text-xs text-slate-400">{data.latestSession.when}</p>

                {data?.trainerMessage && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-500/25 bg-blue-500/10 p-3.5 text-xs leading-relaxed text-slate-200">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
                    <p>{data.trainerMessage}</p>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      )}
    </MemberLayout>
  );
}
