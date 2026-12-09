import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import TrainerLayout from "../../components/layout/TrainerLayout";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import { SelectField, TextField } from "../../components/ui/FormFields";
import PlanLibrary from "../../components/trainer/PlanLibrary";
import PlanEditorFrame from "../../components/trainer/PlanEditorFrame";
import UploadBox from "../../components/trainer/UploadBox";
import { useAuth } from "../../context/AuthContext";
import { trainerService } from "../../services/trainerService";

const GOAL_OPTIONS = ["Muscle Gain", "Fat Loss", "Maintenance", "Endurance"];

const EMPTY_DIET = () => ({
  planId: null,
  name: "",
  clientId: "",
  goal: "Muscle Gain",
  duration: "4 Weeks",
  preference: "Balanced High-Protein",
  startDate: "",
  waterL: "3.0",
  status: "Draft",
  macros: { kcal: "2400", protein: "170", carbs: "250", fats: "70" },
  meals: [
    { id: `meal-${Date.now()}`, name: "Breakfast", time: "7:30 AM", food: "", portion: "", kcal: "550" },
  ],
});

export default function TrainerDietPlans() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [plans, setPlans] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_DIET);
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
      .getDietPlans(user.id)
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
        if (!cancelled) setError(err.message || "Could not load diet plans.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  function addMeal() {
    setDraft((d) => ({
      ...d,
      meals: [
        ...(d.meals || []),
        { id: `meal-${Date.now()}`, name: "", time: "12:30 PM", food: "", portion: "", kcal: "600" },
      ],
    }));
  }

  function updateMeal(idx, field, value) {
    setDraft((d) => ({
      ...d,
      meals: d.meals.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    }));
  }

  function removeMeal(idx) {
    setDraft((d) => ({
      ...d,
      meals: d.meals.filter((_, i) => i !== idx),
    }));
  }

  async function save(targetStatus) {
    setNotice(null);
    if (!draft.name.trim()) {
      return setNotice({ tone: "error", text: "Enter a diet plan title before saving." });
    }
    setSaving(true);
    try {
      const saved = await trainerService.saveDietPlan(user.id, {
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
        text: targetStatus === "Active" ? "Diet plan saved and assigned." : "Draft saved.",
      });
    } catch (err) {
      setNotice({ tone: "error", text: err.message || "Could not save diet plan." });
    } finally {
      setSaving(false);
    }
  }

  function handleImport(raw) {
    try {
      const parsed = JSON.parse(raw);
      setDraft((d) => ({ ...d, ...parsed, planId: d.planId }));
      setNotice({ tone: "info", text: "Nutrition template imported into the editor." });
    } catch {
      setNotice({ tone: "error", text: "Upload a valid JSON nutrition template." });
    }
  }

  return (
    <TrainerLayout
      sectionLabel="Nutrition Builder"
      pageTitle="Diet Plans"
      subtitle="Configure daily macro targets, hydration goals, and structured meal schedules."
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
              title="Nutrition Templates"
              plans={plans}
              selectedId={selectedId}
              search={search}
              onSearchChange={setSearch}
              createLabel="New Diet"
              renderMeta={(p) => `${p.macros?.kcal || "—"} kcal · ${p.goal || "Nutrition"}`}
              onSelect={(plan) => {
                setSelectedId(plan.planId);
                setDraft(plan);
                setNotice(null);
              }}
              onCreateNew={() => {
                setSelectedId(null);
                setDraft({ ...EMPTY_DIET(), clientId: String(clients[0]?.id || "") });
                setNotice(null);
              }}
            />
          </div>

          <div className="lg:col-span-8">
            <PlanEditorFrame
              title={draft.name || "New Nutrition Plan"}
              subtitle="Set macro targets and meal entries for your client"
              status={draft.status}
              notice={notice}
              saving={saving}
              onSaveDraft={() => save("Draft")}
              onPublish={() => save("Active")}
            >
              <UploadBox label="Import nutrition plan JSON" accept=".json" onFileParsed={handleImport} />

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Plan title"
                  placeholder="Lean Bulk 2,700 kcal"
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
                  label="Nutrition goal"
                  value={draft.goal}
                  onChange={(e) => setDraft((d) => ({ ...d, goal: e.target.value }))}
                  options={GOAL_OPTIONS}
                />
                <TextField
                  label="Dietary preference"
                  value={draft.preference || ""}
                  onChange={(e) => setDraft((d) => ({ ...d, preference: e.target.value }))}
                />
                <TextField
                  label="Daily water target"
                  unit="L"
                  value={draft.waterL || ""}
                  onChange={(e) => setDraft((d) => ({ ...d, waterL: e.target.value }))}
                />
              </div>

              {/* Daily Macros */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <TextField
                  label="Calories"
                  unit="kcal"
                  value={draft.macros?.kcal || ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, macros: { ...d.macros, kcal: e.target.value } }))
                  }
                />
                <TextField
                  label="Protein"
                  unit="g"
                  value={draft.macros?.protein || ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, macros: { ...d.macros, protein: e.target.value } }))
                  }
                />
                <TextField
                  label="Carbs"
                  unit="g"
                  value={draft.macros?.carbs || ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, macros: { ...d.macros, carbs: e.target.value } }))
                  }
                />
                <TextField
                  label="Fats"
                  unit="g"
                  value={draft.macros?.fats || ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, macros: { ...d.macros, fats: e.target.value } }))
                  }
                />
              </div>

              {/* Meals List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Daily Meals
                  </h3>
                  <Button variant="secondary" size="sm" onClick={addMeal}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Meal</span>
                  </Button>
                </div>

                {(draft.meals || []).map((meal, idx) => (
                  <div
                    key={meal.id || idx}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-[#2b394c] bg-[#101826] p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <TextField
                      label="Meal"
                      labelVisible={false}
                      compact
                      placeholder="Meal label"
                      value={meal.name}
                      onChange={(e) => updateMeal(idx, "name", e.target.value)}
                      className="sm:col-span-3"
                    />
                    <TextField
                      label="Food items"
                      labelVisible={false}
                      compact
                      placeholder="Food & portions"
                      value={meal.food}
                      onChange={(e) => updateMeal(idx, "food", e.target.value)}
                      className="sm:col-span-6"
                    />
                    <TextField
                      label="kcal"
                      labelVisible={false}
                      compact
                      placeholder="kcal"
                      value={meal.kcal}
                      onChange={(e) => updateMeal(idx, "kcal", e.target.value)}
                      className="sm:col-span-2"
                    />
                    <button
                      type="button"
                      onClick={() => removeMeal(idx)}
                      aria-label="Remove meal"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2b394c] text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
