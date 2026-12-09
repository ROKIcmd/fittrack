export const MEMBERSHIP_TIERS = [
  {
    name: "Bronze",
    audience: "For off-peak individual training",
    price: "1,000.00",
    accentText: "text-amber-400",
    badgeTone: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    surfaceTint: "border-amber-500/25 bg-amber-500/[0.04]",
    inclusions: [
      "Gym floor access (6 AM – 10 PM)",
      "Locker room & shower access",
      "Basic workout logging",
    ],
  },
  {
    name: "Silver",
    audience: "For structured routine & group classes",
    price: "1,800.00",
    accentText: "text-slate-200",
    badgeTone: "bg-slate-300/15 text-slate-200 border-slate-300/35",
    surfaceTint: "border-slate-400/25 bg-slate-300/[0.04]",
    inclusions: [
      "Full 24/7 gym access",
      "2 group classes per week",
      "Workout plans & progress tracking",
      "Monthly body metrics check",
    ],
  },
  {
    name: "Gold",
    audience: "For 1-on-1 coaching & custom nutrition",
    price: "2,500.00",
    accentText: "text-yellow-300",
    badgeTone: "bg-yellow-400/15 text-yellow-300 border-yellow-400/35",
    surfaceTint: "border-yellow-400/30 bg-yellow-400/[0.05]",
    inclusions: [
      "Full 24/7 gym access",
      "Unlimited group classes",
      "Personal trainer sessions",
      "Custom workout & diet plans",
      "Priority booking & rescheduling",
    ],
  },
];

export const TIER_TEXT = {
  Bronze: "text-amber-400",
  Silver: "text-slate-200",
  Gold: "text-yellow-300",
};

export const LANDING_FEATURES = [
  { key: "progress", label: "Track Your Progress", detail: "Body stats & muscle mass charts" },
  { key: "membership", label: "Manage Membership", detail: "Billing history & quick renewals" },
  { key: "guidance", label: "Expert Coaching", detail: "Custom workout & nutrition plans" },
  { key: "schedule", label: "Stay Organized", detail: "Interactive calendar & session rescheduling" },
];
