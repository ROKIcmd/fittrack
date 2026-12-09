import { Plus } from "lucide-react";
import Button from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import { SearchInput } from "../ui/FormFields";
import StatusBadge from "../ui/StatusBadge";

export default function PlanLibrary({
  title = "Plans",
  plans = [],
  selectedId,
  onSelect,
  onCreateNew,
  search = "",
  onSearchChange,
  createLabel = "New Plan",
  renderMeta,
}) {
  const q = search.trim().toLowerCase();
  const filtered = plans.filter((p) => {
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.goal?.toLowerCase().includes(q) ||
      p.clientName?.toLowerCase().includes(q)
    );
  });

  return (
    <Card delay={40}>
      <CardHeader
        title={title}
        subtitle={`${filtered.length} template${filtered.length === 1 ? "" : "s"}`}
        right={
          <Button variant="primary" size="sm" onClick={onCreateNew}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{createLabel}</span>
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search plans or goals…"
        className="mb-3"
      />

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">No plans match your search.</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((plan) => {
            const active = plan.planId === selectedId;
            return (
              <li key={plan.planId}>
                <button
                  type="button"
                  onClick={() => onSelect(plan)}
                  className={[
                    "w-full rounded-xl border px-3.5 py-3 text-left transition-all duration-150",
                    active
                      ? "border-[#3b82f6] bg-[#3b82f6]/15"
                      : "border-[#2b394c] bg-[#101826] hover:border-[#3b82f6]/50",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white">
                      {plan.name || "Untitled Plan"}
                    </span>
                    <StatusBadge status={String(plan.status || "active").toLowerCase()} />
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {renderMeta ? renderMeta(plan) : `${plan.goal || "Custom"} · ${plan.duration || ""}`}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
