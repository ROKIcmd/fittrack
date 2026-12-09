import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import AuthSplitShell from "../../components/auth/AuthSplitShell";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import { CheckboxField, PasswordStrength, TextField } from "../../components/ui/FormFields";
import { checkEmail } from "../../services/authService";
import { validateConfirmPassword, validateEmail, validatePassword } from "../../utils/validators";

const SIGNUP_STORAGE_KEY = "fittrack-signup-draft";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const selectedTier = params.get("tier") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false,
    confirm: false,
    agreed: false,
  });
  const [submitCount, setSubmitCount] = useState(0);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SIGNUP_STORAGE_KEY) || "null");
      if (saved?.email) setEmail(saved.email);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const emailErr = touched.email ? validateEmail(email) : "";
  const passwordErr = touched.password ? validatePassword(password) : "";
  const confirmErr = touched.confirm ? validateConfirmPassword(confirm, password) : "";
  const agreedErr = touched.agreed && !agreed ? "Please confirm the membership terms." : "";

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setTouched({ email: true, password: true, confirm: true, agreed: true });

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const cErr = validateConfirmPassword(confirm, password);
    const aErr = !agreed ? "Please confirm the membership terms." : "";

    if (eErr || pErr || cErr || aErr) {
      setSubmitCount((c) => c + 1);
      return;
    }

    setLoading(true);
    try {
      await checkEmail(email.trim());
      sessionStorage.setItem(
        SIGNUP_STORAGE_KEY,
        JSON.stringify({
          email: email.trim(),
          password,
          membershipTier: selectedTier || "Gold",
        }),
      );
      navigate("/register/details");
    } catch (err) {
      setServerError(err.message || "Could not verify email availability.");
      setSubmitCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      backTo="/login"
      backLabel="Sign in"
      eyebrow="Step 1 of 2"
      title="Create Account"
      subtitle="Set up your login credentials to continue your membership registration."
    >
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
          placeholder="you@example.com"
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

        <div>
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={passwordErr}
            shakeSignal={submitCount}
          />
          <PasswordStrength password={password} />
        </div>

        <TextField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={Lock}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
          error={confirmErr}
          valid={touched.confirm && !confirmErr && Boolean(confirm)}
          shakeSignal={submitCount}
        />

        <CheckboxField
          name="agreed"
          label="I agree to the FitTrack member terms and gym policies"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setTouched((t) => ({ ...t, agreed: true }));
          }}
          error={agreedErr}
          shakeSignal={submitCount}
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Continue to Profile Details
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-blue-400 hover:text-blue-300">
          Sign in
        </Link>
      </p>
    </AuthSplitShell>
  );
}
