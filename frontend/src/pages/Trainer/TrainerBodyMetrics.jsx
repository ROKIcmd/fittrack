import { useEffect, useState } from "react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { SelectField, TextArea, TextField } from "../../components/ui/FormFields";
import { StatTile } from "../../components/ui/StatTile";
import MuscleChart from "../../components/charts/MuscleChart";
import { useAuth } from "../../context/AuthContext";
import { trainerService } from "../../services/trainerService";
import { fmtDate } from "../../utils/scheduleDates";

export default function TrainerBodyMetrics() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [metricsByClient, setMetricsByClient] = useState({});
  const [selectedClientId, setSelectedClientId] = useState("");
  const [form, setForm] = useState({ weight: "", fat: "", muscle: "", notes: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    trainerService
      .getBodyMetrics(user.id)
      .then((res) => {
        if (cancelled) return;
        const clientList = res?.clients || [];
        setClients(clientList);
        setMetricsByClient(res?.metrics || {});
        if (clientList[0]) setSelectedClientId(String(clientList[0].id));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load body metrics.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const activeClient = clients.find((c) => String(c.id) === String(selectedClientId)) || clients[0];
  const clientData = metricsByClient[selectedClientId] || { chart: [], history: [] };
  const latest = clientData.history?.[0] || null;

  const heightM = Number(activeClient?.heightM) || 1.75;
  const computedBmi =
    form.weight && Number(form.weight) > 0
      ? (Number(form.weight) / (heightM * heightM)).toFixed(1)
      : latest?.bmi || "";

  const chartPoints = (clientData.chart || []).map((pt, i) => ({
    x: Number(pt.x) || i,
    y: Number(pt.y),
    label: pt.label || `Pt ${i + 1}`,
  }));

  async function handleLogMetric(e) {
    e.preventDefault();
    setNotice(null);
    if (!selectedClientId) return;
    if (!form.weight || !form.fat || !form.muscle) {
      return setNotice({
        tone: "error",
        text: "Enter weight, body fat %, and muscle mass to log a check-in.",
      });
    }

    setSaving(true);
    try {
      const payload = {
        weight: Number(form.weight),
        fat: Number(form.fat),
        muscle: Number(form.muscle),
        bmi: Number(computedBmi) || 22.5,
        notes: form.notes.trim(),
      };
      await trainerService.saveBodyMetric(user.id, selectedClientId, payload);
      const refreshed = await trainerService.getBodyMetrics(user.id);
      setMetricsByClient(refreshed?.metrics || {});
      setForm({ weight: "", fat: "", muscle: "", notes: "" });
      setNotice({ tone: "success", text: "New body composition check-in recorded." });
    } catch (err) {
      setNotice({ tone: "error", text: err.message || "Could not log measurement." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <TrainerLayout
      sectionLabel="Client Progress"
      pageTitle="Body Metrics"
      subtitle="Log body composition check-ins and review client muscle mass trends."
      headerRight={
        clients.length > 0 && (
          <SelectField
            label="Select client"
            labelVisible={false}
            compact
            value={String(selectedClientId)}
            onChange={(e) => {
              setSelectedClientId(e.target.value);
              setNotice(null);
            }}
            options={clients.map((c) => ({ value: String(c.id), label: `${c.name} · ${c.goal}` }))}
            className="w-60"
          />
        )
      }
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-7" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-5" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Chart + History Table */}
          <div className="space-y-5 lg:col-span-7">
            <Card delay={40}>
              <CardHeader
                title={activeClient ? `${activeClient.name} — Muscle Mass Trend` : "Client Trend"}
                subtitle={
                  activeClient
                    ? `Target weight: ${activeClient.targetKg || "—"} kg · Height: ${heightM} m`
                    : ""
                }
              />

              {chartPoints.length > 0 ? (
                <MuscleChart points={chartPoints} yLabel="Muscle mass (kg)" unit="kg" />
              ) : (
                <p className="py-10 text-center text-xs text-slate-400">
                  No metrics recorded for this client yet.
                </p>
              )}
            </Card>

            <Card delay={90}>
              <CardHeader
                title="Check-In History"
                subtitle={`${clientData.history?.length || 0} recorded assessment${
                  clientData.history?.length === 1 ? "" : "s"
                }`}
              />

              {!clientData.history?.length ? (
                <p className="py-6 text-center text-xs text-slate-400">No entries yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#2b394c] text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="py-2 pr-3 font-semibold">Date</th>
                        <th className="py-2 pr-3 font-semibold">Weight</th>
                        <th className="py-2 pr-3 font-semibold">Body Fat</th>
                        <th className="py-2 pr-3 font-semibold">Muscle</th>
                        <th className="py-2 font-semibold">BMI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2b394c]">
                      {clientData.history.map((row) => (
                        <tr key={row.id || row.date}>
                          <td className="py-2.5 pr-3 text-slate-300">
                            {fmtDate(row.date) || row.date}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-white">{row.weight} kg</td>
                          <td className="py-2.5 pr-3 font-mono text-slate-300">{row.fat}%</td>
                          <td className="py-2.5 pr-3 font-mono text-blue-300">{row.muscle} kg</td>
                          <td className="py-2.5 font-mono text-slate-300">{row.bmi}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          {/* Latest Stats + Log Form */}
          <div className="space-y-5 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Latest Weight" value={latest?.weight} unit="kg" delay={50} />
              <StatTile label="Body Fat" value={latest?.fat} unit="%" delay={80} />
              <StatTile label="Muscle Mass" value={latest?.muscle} unit="kg" delay={110} />
              <StatTile label="BMI" value={latest?.bmi} decimals={1} delay={140} />
            </div>

            <Card delay={120}>
              <CardHeader
                title="Log New Assessment"
                subtitle={activeClient ? `Recording stats for ${activeClient.name}` : ""}
              />

              {notice && (
                <Notice tone={notice.tone} className="mb-4">
                  {notice.text}
                </Notice>
              )}

              <form onSubmit={handleLogMetric} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <TextField
                    label="Weight"
                    type="number"
                    unit="kg"
                    inputProps={{ step: "0.1" }}
                    value={form.weight}
                    onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
                  />
                  <TextField
                    label="Body fat"
                    type="number"
                    unit="%"
                    inputProps={{ step: "0.1" }}
                    value={form.fat}
                    onChange={(e) => setForm((f) => ({ ...f, fat: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <TextField
                    label="Muscle mass"
                    type="number"
                    unit="kg"
                    inputProps={{ step: "0.1" }}
                    value={form.muscle}
                    onChange={(e) => setForm((f) => ({ ...f, muscle: e.target.value }))}
                  />
                  <TextField
                    label="Computed BMI"
                    value={computedBmi}
                    readOnly
                  />
                </div>

                <TextArea
                  label="Coach notes"
                  placeholder="Observations on lean gains, hydration, or form…"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                />

                <Button type="submit" variant="primary" size="md" fullWidth loading={saving}>
                  Save Body Check-In
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}
    </TrainerLayout>
  );
}
