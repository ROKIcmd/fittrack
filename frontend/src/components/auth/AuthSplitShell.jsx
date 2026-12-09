import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Logo from "../ui/Logo";
import BackdropMedia from "../ui/BackdropMedia";

export default function AuthSplitShell({
  backTo = "/",
  backLabel = "Back",
  eyebrow = "FitTrack",
  title,
  subtitle,
  asideTitle = "Train Smarter. Stay Consistent.",
  asideSubtitle = "One unified workspace for workouts, coaching check-ins, nutrition targets, and body metrics.",
  children,
}) {
  return (
    <div className="grid min-h-screen bg-[#080d14] text-slate-50 lg:grid-cols-12">
      {/* Left Form Column */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-6 lg:px-14 xl:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2b394c] bg-[#161f2d] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#3b82f6]/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </div>

        <main className="mx-auto my-8 w-full max-w-md animate-fade-up">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-400">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>}

          <div className="mt-6 rounded-2xl border border-[#2b394c] bg-[#161f2d] p-6">
            {children}
          </div>
        </main>

        <p className="text-center text-xs text-slate-500 lg:text-left">
          FitTrack Fitness & Coaching Platform
        </p>
      </div>

      {/* Right Brand Atmospheric Column */}
      <div className="relative hidden overflow-hidden border-l border-[#2b394c] bg-[#0c131f] lg:col-span-6 lg:flex lg:flex-col lg:justify-end lg:p-14 xl:col-span-7">
        <BackdropMedia variant="hero" className="absolute inset-0" />
        <div className="relative z-10 max-w-lg animate-fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
            Performance Studio
          </p>
          <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-wide text-white">
            {asideTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {asideSubtitle}
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
            <div>
              <p className="font-mono text-xl font-bold text-white">24/7</p>
              <p className="mt-0.5 text-xs text-slate-400">Member portal</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-white">1:1</p>
              <p className="mt-0.5 text-xs text-slate-400">Trainer guidance</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-white">Live</p>
              <p className="mt-0.5 text-xs text-slate-400">Body metrics</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
