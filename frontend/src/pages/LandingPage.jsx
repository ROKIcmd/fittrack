import { Link } from "react-router-dom";
import { CalendarDays, CreditCard, Dumbbell, TrendingUp } from "lucide-react";
import Logo from "../components/ui/Logo";
import Button from "../components/ui/Button";
import BackdropMedia from "../components/ui/BackdropMedia";
import MembershipTierCard from "../components/membership/MembershipTierCard";
import { LANDING_FEATURES, MEMBERSHIP_TIERS } from "../data/membershipTiers";

const FEATURE_ICONS = {
  progress: TrendingUp,
  membership: CreditCard,
  guidance: Dumbbell,
  schedule: CalendarDays,
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080d14] text-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080d14]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo />

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-xs font-medium text-slate-300 md:flex">
            <a href="#features" className="transition-colors hover:text-white">
              Features
            </a>
            <a href="#memberships" className="transition-colors hover:text-white">
              Memberships
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="sm" to="/login">
              Sign in
            </Button>
            <Button variant="primary" size="sm" to="/register">
              Join now
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#2b394c]">
        <BackdropMedia variant="hero" className="absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              Training & Coaching Platform
            </p>
            <h1 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.94] tracking-wide text-white sm:text-7xl">
              Your Fitness Journey, Structured.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Monitor muscle mass gains, follow custom workout and nutrition plans, and coordinate
              directly with your personal trainer—all in one unified workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button variant="primary" size="lg" to="/register">
                Join FitTrack
              </Button>
              <Button variant="outline" size="lg" to="/login">
                Member & Trainer Login
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Feature Strip */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">
              Built for Consistency
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
              Everything Inside FitTrack
            </h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_FEATURES.map((feat, idx) => {
            const Icon = FEATURE_ICONS[feat.key] || TrendingUp;
            return (
              <div
                key={feat.key}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="animate-fade-up rounded-2xl border border-[#2b394c] bg-[#161f2d] p-5 transition-colors hover:border-[#3b82f6]/45"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-white">{feat.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{feat.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Membership Tiers */}
      <section id="memberships" className="border-t border-[#2b394c] bg-[#0c131f]/70">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="mb-10 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">
              Membership Tiers
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
              Choose Your Training Plan
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Transparent monthly rates with instant access to the FitTrack member portal.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {MEMBERSHIP_TIERS.map((tier, idx) => (
              <MembershipTierCard
                key={tier.name}
                tier={tier}
                delay={idx * 70}
                actionLabel={`Start with ${tier.name}`}
                to={`/register?tier=${encodeURIComponent(tier.name)}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2b394c] bg-[#080d14]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-7 text-xs text-slate-400 sm:px-8">
          <Logo size="sm" />
          <div className="flex items-center gap-6">
            <Link to="/login" className="hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-white">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
