import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MemberLayout from "../../components/layout/MemberLayout";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import MembershipTierCard from "../../components/membership/MembershipTierCard";
import { useMembership } from "../../context/MembershipContext";
import { MEMBERSHIP_TIERS, TIER_TEXT } from "../../data/membershipTiers";
import { fmtDate } from "../../utils/scheduleDates";

export default function MembershipPage() {
  const navigate = useNavigate();
  const { plan, billing, loading, hasPending } = useMembership();

  const currentTier = MEMBERSHIP_TIERS.find((t) => t.name === plan?.tier) || MEMBERSHIP_TIERS[0];

  function startUpgradeOrRenew(tierName) {
    navigate(`/member/payment?tier=${encodeURIComponent(tierName)}&period=${encodeURIComponent(plan?.period || "Monthly")}`);
  }

  return (
    <MemberLayout
      sectionLabel="Account & Billing"
      pageTitle="Membership Plan"
      subtitle="View your active membership benefits, renew early, or upgrade tiers."
      headerRight={
        <Button
          variant="primary"
          size="md"
          disabled={hasPending}
          onClick={() => startUpgradeOrRenew(plan?.tier || "Gold")}
        >
          {hasPending ? "Verification pending" : "Renew current plan"}
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Current Active Plan Overview */}
        <Card delay={40}>
          <CardHeader
            title="Active Subscription"
            subtitle={`Started ${fmtDate(plan?.start) || "—"}`}
            right={
              <StatusBadge status={String(plan?.status || "Active").toLowerCase()}>
                {plan?.status || "Active"}
              </StatusBadge>
            }
          />

          <div className="grid gap-6 md:grid-cols-12">
            <div className="space-y-2 md:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Current Tier
              </p>
              <p className={`font-display text-4xl font-extrabold uppercase ${TIER_TEXT[plan?.tier] || "text-white"}`}>
                {plan?.tier || "Bronze"}
              </p>
              <p className="text-xs text-slate-300">
                Billing cycle: <span className="font-semibold text-white">{plan?.period || "Monthly"}</span>
              </p>
              <p className="text-xs text-slate-400">
                Renewal date: {fmtDate(plan?.renew) || "—"}
              </p>
            </div>

            <div className="rounded-xl border border-[#2b394c] bg-[#101826] p-4 md:col-span-7">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Plan Inclusions
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {(plan?.inclusions?.length ? plan.inclusions : currentTier.inclusions).map((inc) => (
                  <li key={inc} className="flex items-start gap-2 text-xs text-slate-200">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* Available Tiers */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-white">Compare & Switch Tiers</h2>
            <p className="text-xs text-slate-400">
              Select a plan to renew or submit an upgrade payment reference.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {MEMBERSHIP_TIERS.map((tier, idx) => {
              const isCurrent = tier.name === plan?.tier;
              return (
                <MembershipTierCard
                  key={tier.name}
                  tier={tier}
                  active={isCurrent}
                  delay={idx * 60}
                  disabled={hasPending}
                  actionLabel={
                    hasPending
                      ? "Pending approval"
                      : isCurrent
                        ? "Renew this tier"
                        : `Switch to ${tier.name}`
                  }
                  onAction={() => startUpgradeOrRenew(tier.name)}
                />
              );
            })}
          </div>
        </section>

        {/* Billing History */}
        <Card delay={120}>
          <CardHeader
            title="Billing History"
            subtitle="Recent payments and verification status"
          />

          {loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-[#101826]" />
          ) : billing.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No payment transactions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2b394c] text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Date</th>
                    <th className="py-2.5 pr-4 font-semibold">Plan</th>
                    <th className="py-2.5 pr-4 font-semibold">Reference #</th>
                    <th className="py-2.5 pr-4 font-semibold">Amount</th>
                    <th className="py-2.5 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2b394c]">
                  {billing.map((row) => (
                    <tr key={row.id || row.ref}>
                      <td className="py-3 pr-4 text-slate-300">{fmtDate(row.date) || row.date}</td>
                      <td className="py-3 pr-4 font-medium text-white">
                        {row.tier} · {row.period}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-300">{row.ref}</td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-white">
                        PHP {Number(row.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 text-right">
                        <StatusBadge status={String(row.status || "Completed").toLowerCase()}>
                          {row.status || "Completed"}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </MemberLayout>
  );
}
