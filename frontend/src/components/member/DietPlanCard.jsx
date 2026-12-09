import { Card, CardHeader } from "../ui/Card";

export default function DietPlanCard({ diet }) {
  if (!diet) return null;

  return (
    <Card delay={120}>
      <CardHeader
        title="Nutrition & Diet Plan"
        subtitle="Daily calorie, macro, and hydration targets"
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Calories", val: diet.kcal },
          { label: "Protein", val: diet.protein },
          { label: "Carbs", val: diet.carbs },
          { label: "Water", val: diet.water },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#2b394c] bg-[#101826] px-3 py-2.5 text-center"
          >
            <p className="text-[11px] font-medium text-slate-400">{item.label}</p>
            <p className="mt-1 font-mono text-sm font-bold text-white">{item.val || "—"}</p>
          </div>
        ))}
      </div>

      {diet.meals?.length > 0 && (
        <ul className="space-y-2">
          {diet.meals.map((meal, idx) => (
            <li
              key={`${meal.label}-${idx}`}
              className="rounded-xl border border-[#2b394c] bg-[#101826] px-3.5 py-2.5 text-xs"
            >
              <p className="font-semibold text-blue-300">{meal.label}</p>
              <p className="mt-0.5 text-slate-300">{meal.items}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
