import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import AuthSplitShell from "../../components/auth/AuthSplitShell";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import { TextField } from "../../components/ui/FormFields";
import { useAuth } from "../../context/AuthContext";
import { validateEmail } from "../../utils/validators";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("member");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitCount, setSubmitCount] = useState(0);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailErr = touched.email ? validateEmail(email) : "";
  const passwordErr = touched.password && !password ? "Please enter your password." : "";

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setTouched({ email: true, password: true });

    const nextEmailErr = validateEmail(email);
    const nextPasswordErr = !password ? "Please enter your password." : "";

    if (nextEmailErr || nextPasswordErr) {
      setSubmitCount((c) => c + 1);
      return;
    }

    setLoading(true);
    try {
      const user = await login({ email: email.trim(), password, role });
      const actualRole = String(user?.role || role).toUpperCase();
      navigate(actualRole === "TRAINER" ? "/trainer/dashboard" : "/member/dashboard");
    } catch (err) {
      setServerError(err.message || "Invalid email or password.");
      setSubmitCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      backTo="/"
      backLabel="Back to home"
      eyebrow="FitTrack Portal"
      title="Sign In"
      subtitle="Access your personalized training schedule, plans, and progress."
    >
      {/* Unified Role Segmented Toggle */}
      <div
        role="tablist"
        aria-label="Account role"
        className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#2b394c] bg-[#101826] p-1"
      >
        {[
          { key: "member", label: "Member" },
          { key: "trainer", label: "Trainer" },
        ].map((tab) => {
          const active = role === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setRole(tab.key);
                setServerError("");
              }}
              className={`h-9 rounded-lg text-xs font-semibold transition-all duration-200 ${
                active
                  ? "bg-[#3b82f6] text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {serverError && (
        <Notice tone="error" className="mb-4">
          {serverError}
        </Notice>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={role === "trainer" ? "trainer.knowell@fittrack.com" : "you@example.com"}
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (serverError) setServerError("");
          }}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={emailErr}
          valid={touched.email && !emailErr && Boolean(email)}
          shakeSignal={submitCount}
        />

        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (serverError) setServerError("");
          }}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={passwordErr}
          shakeSignal={submitCount}
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          {role === "trainer" ? "Sign in as Trainer" : "Sign in as Member"}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        New to FitTrack?{" "}
        <Link to="/register" className="font-semibold text-blue-400 hover:text-blue-300">
          Create a member account
        </Link>
      </p>
    </AuthSplitShell>
  );
}
