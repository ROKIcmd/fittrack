import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import { SelectField, TextArea, TextField } from "../../components/ui/FormFields";
import PlanLibrary from "../../components/trainer/PlanLibrary";
import PlanEditorFrame from "../../components/trainer/PlanEditorFrame";
import UploadBox from "../../components/trainer/UploadBox";
import { useAuth } from "../../context/AuthContext";
import { trainerService } from "../../services/trainerService";

const GOAL_OPTIONS = ["Muscle Gain", "Fat Loss", "Strength", "Endurance", "General Fitness"];

const EMPTY_PLAN = () => ({
  planId: null,
  name: "",
  clientId: "",
  goal: "Muscle Gain",
  duration: "4 Weeks",
  frequency: "4 days/week",
  startDate: "",
  notes: "",
  status: "Draft",
  days: [
    {
      id: `day-${Date.now()}`,
      label: "Day 1 — Full Body",
      exercises: [{ id: `ex-${Date.now()}`, name: "", sets: "3", reps: "10", rest: "60s", load: "" }],
    },
  ],
});

export default function TrainerWorkoutPlans() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [plans, setPlans] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_PLAN);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    trainerService
      .getWorkoutPlans(user.id)
      .then((res) => {
        if (cancelled) return;
        const clientList = res?.clients || [];
        const planList = res?.plans || [];
        setClients(clientList);
        setPlans(planList);
        if (planList[0]) {
          setSelectedId(planList[0].planId);
          setDraft(planList[0]);
        } else if (clientList[0]) {
          setDraft((d) => ({ ...d, clientId: String(clientList[0].id) }));
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load workout plans.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  function addDay() {
    const nextNum = (draft.days?.length || 0) + 1;
    setDraft((d) => ({
      ...d,
      days: [
        ...(d.days || []),
        {
          id: `day-${Date.now()}`,
          label: `Day ${nextNum} — Training`,
          exercises: [
            { id: `ex-${Date.now()}`, name: "", sets: "3", reps: "10", rest: "60s", load: "" },
          ],
        },
      ],
    }));
  }

  function addExercise(dayIdx) {
    setDraft((d) => ({
      ...d,
      days: d.days.map((day, idx) =>
        idx === dayIdx
          ? {
              ...day,
              exercises: [
                ...day.exercises,
                { id: `ex-${Date.now()}`, name: "", sets: "3", reps: "10", rest: "60s", load: "" },
              ],
            }
          : day,
      ),
    }));
  }

  function updateExercise(dayIdx, exIdx, field, value) {
    setDraft((d) => ({
      ...d,
      days: d.days.map((day, idx) =>
        idx === dayIdx
          ? {
              ...day,
              exercises: day.exercises.map((ex, j) => (j === exIdx ? { ...ex, [field]: value } : ex)),
            }
          : day,
      ),
    }));
  }

  function removeExercise(dayIdx, exIdx) {
    setDraft((d) => ({
      ...d,
      days: d.days.map((day, idx) =>
        idx === dayIdx
          ? { ...day, exercises: day.exercises.filter((_, j) => j !== exIdx) }
          : day,
      ),
    }));
  }

  async function save(targetStatus) {
    setNotice(null);
    if (!draft.name.trim()) {
      return setNotice({ tone: "error", text: "Enter a plan title before saving." });
    }
    setSaving(true);
    try {
      const saved = await trainerService.saveWorkoutPlan(user.id, {
        ...draft,
        clientId: draft.clientId || clients[0]?.id || "",
        status: targetStatus,
      });
      setPlans((prev) => {
        const exists = prev.some((p) => p.planId === saved.planId);
        return exists ? prev.map((p) => (p.planId === saved.planId ? saved : p)) : [saved, ...prev];
      });
      setSelectedId(saved.planId);
      setDraft(saved);
      setNotice({
        tone: "success",
        text: targetStatus === "Active" ? "Workout plan saved and assigned." : "Draft saved.",
      });
    } catch (err) {
      setNotice({ tone: "error", text: err.message || "Could not save workout plan." });
    } finally {
      setSaving(false);
    }
  }

  function handleImport(raw) {
    try {
      const parsed = JSON.parse(raw);
      setDraft((d) => ({ ...d, ...parsed, planId: d.planId }));
      setNotice({ tone: "info", text: "Template fields imported into the editor." });
    } catch {
      setNotice({ tone: "error", text: "Upload a valid JSON workout template." });
    }
  }

  return (
    <TrainerLayout
      sectionLabel="Program Builder"
      pageTitle="Workout Plans"
      subtitle="Build structured multi-day splits and assign training routines to clients."
    >
      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-4" />
          <div className="h-80 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d] lg:col-span-8" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <PlanLibrary
              title="Workout Templates"
              plans={plans}
              selectedId={selectedId}
              search={search}
              onSearchChange={setSearch}
              onSelect={(plan) => {
                setSelectedId(plan.planId);
                setDraft(plan);
                setNotice(null);
              }}
              onCreateNew={() => {
                setSelectedId(null);
                setDraft({ ...EMPTY_PLAN(), clientId: String(clients[0]?.id || "") });
                setNotice(null);
              }}
            />
          </div>

          <div className="lg:col-span-8">
            <PlanEditorFrame
              title={draft.name || "New Workout Plan"}
              subtitle="Configure split schedule, client assignment, and exercises"
              status={draft.status}
              notice={notice}
              saving={saving}
              onSaveDraft={() => save("Draft")}
              onPublish={() => save("Active")}
            >
              <UploadBox label="Import workout plan JSON" accept=".json" onFileParsed={handleImport} />

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Plan title"
                  placeholder="Hypertrophy 4-Day Split"
                  value={draft.name}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                />
                <SelectField
                  label="Assign to client"
                  value={String(draft.clientId)}
                  onChange={(e) => setDraft((d) => ({ ...d, clientId: e.target.value }))}
                  options={clients.map((c) => ({ value: String(c.id), label: `${c.name} (${c.goal})` }))}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <SelectField
                  label="Goal"
                  value={draft.goal}
                  onChange={(e) => setDraft((d) => ({ ...d, goal: e.target.value }))}
                  options={GOAL_OPTIONS}
                />
                <TextField
                  label="Duration"
                  placeholder="6 Weeks"
                  value={draft.duration}
                  onChange={(e) => setDraft((d) => ({ ...d, duration: e.target.value }))}
                />
                <TextField
                  label="Frequency"
                  placeholder="4 days/week"
                  value={draft.frequency}
                  onChange={(e) => setDraft((d) => ({ ...d, frequency: e.target.value }))}
                />
              </div>

              <TextArea
                label="Coaching notes"
                placeholder="Warm-up guidance, RPE targets, or progression instructions…"
                value={draft.notes || ""}
                onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
              />

              {/* Split Days */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Training Split Days
                  </h3>
                  <Button variant="secondary" size="sm" onClick={addDay}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Day</span>
                  </Button>
                </div>

                {(draft.days || []).map((day, dayIdx) => (
                  <div
                    key={day.id || dayIdx}
                    className="space-y-3 rounded-xl border border-[#2b394c] bg-[#101826] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TextField
                        label="Day label"
                        labelVisible={false}
                        compact
                        value={day.label}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            days: d.days.map((dy, i) =>
                              i === dayIdx ? { ...dy, label: e.target.value } : dy,
                            ),
                          }))
                        }
                        className="flex-1"
                      />
                      <Button variant="ghost" size="sm" onClick={() => addExercise(dayIdx)}>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Exercise</span>
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {day.exercises.map((ex, exIdx) => (
                        <div
                          key={ex.id || exIdx}
                          className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                        >
                          <TextField
                            label="Exercise"
                            labelVisible={false}
                            compact
                            placeholder="Exercise name"
                            value={ex.name}
                            onChange={(e) => updateExercise(dayIdx, exIdx, "name", e.target.value)}
                            className="sm:col-span-5"
                          />
                          <TextField
                            label="Sets"
                            labelVisible={false}
                            compact
                            placeholder="Sets"
                            value={ex.sets}
                            onChange={(e) => updateExercise(dayIdx, exIdx, "sets", e.target.value)}
                            className="sm:col-span-2"
                          />
                          <TextField
                            label="Reps"
                            labelVisible={false}
                            compact
                            placeholder="Reps"
                            value={ex.reps}
                            onChange={(e) => updateExercise(dayIdx, exIdx, "reps", e.target.value)}
                            className="sm:col-span-2"
                          />
                          <TextField
                            label="Load"
                            labelVisible={false}
                            compact
                            placeholder="Load kg"
                            value={ex.load}
                            onChange={(e) => updateExercise(dayIdx, exIdx, "load", e.target.value)}
                            className="sm:col-span-2"
                          />
                          <button
                            type="button"
                            onClick={() => removeExercise(dayIdx, exIdx)}
                            aria-label="Remove exercise"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2b394c] text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </PlanEditorFrame>
          </div>
        </div>
      )}
    </TrainerLayout>
  );
}
