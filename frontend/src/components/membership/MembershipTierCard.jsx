import { Check } from "lucide-react";
import Button from "../ui/Button";

export default function MembershipTierCard({
  tier,
  active = false,
  actionLabel = "Select plan",
  onAction,
  to,
  disabled = false,
  delay = 0,
}) {
  return (
    <article
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={[
        "animate-fade-up flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-200",
        active
          ? "border-[#3b82f6] bg-[#161f2d] shadow-[0_0_0_1px_rgba(59,130,246,0.35)]"
          : "border-[#2b394c] bg-[#161f2d] hover:border-[#3b82f6]/50",
      ].join(" ")}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-semibold ${tier.badgeTone}`}
          >
            {tier.name} Tier
          </span>
          {active && (
            <span className="inline-flex h-6 items-center rounded-full border border-blue-500/40 bg-blue-500/15 px-2.5 text-[11px] font-semibold text-blue-300">
              Current Plan
            </span>
          )}
        </div>

        <div className="mt-5 flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-bold tracking-tight tabular-nums text-white">
            PHP {tier.price}
          </span>
          <span className="text-xs font-medium text-slate-400">/ month</span>
        </div>

        <p className="mt-2 text-xs text-slate-400">{tier.audience}</p>

        <hr className="my-5 h-px border-0 bg-[#2b394c]" />

        <ul className="space-y-2.5">
          {tier.inclusions.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-xs text-slate-200">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6">
        <Button
          variant={active ? "secondary" : "primary"}
          size="md"
          fullWidth
          to={disabled ? undefined : to}
          onClick={disabled ? undefined : onAction}
          disabled={disabled}
        >
          {actionLabel}
        </Button>
      </div>
    </article>
  );
}
