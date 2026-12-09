import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthSplitShell from "../../components/auth/AuthSplitShell";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import QrPanel from "../../components/ui/QrPanel";
import { SelectField, TextField } from "../../components/ui/FormFields";
import { useAuth } from "../../context/AuthContext";
import { MEMBERSHIP_TIERS } from "../../data/membershipTiers";
import {
  getAge,
  splitFullName,
  validateBirthDate,
  validateFullName,
  validateHeightM,
  validateRequiredChoice,
  validateRequiredText,
  validateWeightKg,
} from "../../utils/validators";

const SIGNUP_STORAGE_KEY = "fittrack-signup-draft";

const SEX_OPTIONS = ["Male", "Female", "Other"];
const GOAL_OPTIONS = ["Muscle Gain", "Fat Loss", "Strength", "Endurance", "General Fitness"];
const TIER_OPTIONS = MEMBERSHIP_TIERS.map((t) => ({
  value: t.name,
  label: `${t.name} — PHP ${t.price}/mo`,
}));
const CYCLE_OPTIONS = ["Monthly", "Quarterly", "Annual"];

export default function RegisterDetailsPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [draft, setDraft] = useState(null);
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("1999-04-12");
  const [sex, setSex] = useState("Male");
  const [weightKg, setWeightKg] = useState("70");
  const [heightMeters, setHeightMeters] = useState("1.75");
  const [primaryGoal, setPrimaryGoal] = useState("Muscle Gain");
  const [membershipTier, setMembershipTier] = useState("Gold");
  const [billingCycle, setBillingCycle] = useState("Monthly");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [touched, setTouched] = useState({});
  const [submitCount, setSubmitCount] = useState(0);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SIGNUP_STORAGE_KEY) || "null");
      if (!saved?.email || !saved?.password) {
        navigate("/register", { replace: true });
        return;
      }
      setDraft(saved);
      if (saved.membershipTier) setMembershipTier(saved.membershipTier);
    } catch {
      navigate("/register", { replace: true });
    }
  }, [navigate]);

  const computedAge = getAge(dateOfBirth);

  const errors = {
    fullName: touched.fullName ? validateFullName(fullName) : "",
    dateOfBirth: touched.dateOfBirth ? validateBirthDate(dateOfBirth) : "",
    sex: touched.sex ? validateRequiredChoice(sex, "Select your sex.") : "",
    weightKg: touched.weightKg ? validateWeightKg(weightKg) : "",
    heightMeters: touched.heightMeters ? validateHeightM(heightMeters) : "",
    primaryGoal: touched.primaryGoal ? validateRequiredChoice(primaryGoal, "Select a primary goal.") : "",
    referenceNumber: touched.referenceNumber
      ? validateRequiredText(referenceNumber, "Enter your payment reference number.")
      : "",
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setTouched({
      fullName: true,
      dateOfBirth: true,
      sex: true,
      weightKg: true,
      heightMeters: true,
      primaryGoal: true,
      referenceNumber: true,
    });

    const check = {
      fullName: validateFullName(fullName),
      dateOfBirth: validateBirthDate(dateOfBirth),
      sex: validateRequiredChoice(sex, "Select your sex."),
      weightKg: validateWeightKg(weightKg),
      heightMeters: validateHeightM(heightMeters),
      primaryGoal: validateRequiredChoice(primaryGoal, "Select a primary goal."),
      referenceNumber: validateRequiredText(referenceNumber, "Enter your payment reference number."),
    };

    if (Object.values(check).some(Boolean)) {
      setSubmitCount((c) => c + 1);
      return;
    }

    if (!draft) return;

    const { firstName, lastName } = splitFullName(fullName);
    setLoading(true);
    try {
      await register({
        email: draft.email,
        password: draft.password,
        firstName,
        lastName,
        dateOfBirth,
        sex,
        age: Number(computedAge) || 25,
        weightKg: Number(weightKg) || 70,
        heightMeters: Number(heightMeters) || 1.75,
        primaryGoal,
        membershipTier,
        billingCycle,
        referenceNumber: referenceNumber.trim(),
      });
      sessionStorage.removeItem(SIGNUP_STORAGE_KEY);
      navigate("/member/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.message || "Could not complete registration.");
      setSubmitCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      backTo="/register"
      backLabel="Previous step"
      eyebrow="Step 2 of 2"
      title="Member Details"
      subtitle="Tell us about your baseline stats and select your membership tier."
    >
      {serverError && (
        <Notice tone="error" className="mb-4">
          {serverError}
        </Notice>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          label="Full name"
          name="fullName"
          placeholder="Juan Dela Cruz"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
          error={errors.fullName}
          shakeSignal={submitCount}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label="Date of birth"
            name="dateOfBirth"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, dateOfBirth: true }))}
            error={errors.dateOfBirth}
            hint={computedAge !== "" && !errors.dateOfBirth ? `Age: ${computedAge} yrs` : ""}
            shakeSignal={submitCount}
          />
          <SelectField
            label="Sex"
            name="sex"
            value={sex}
            onChange={(e) => setSex(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, sex: true }))}
            options={SEX_OPTIONS}
            error={errors.sex}
            shakeSignal={submitCount}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label="Weight"
            name="weightKg"
            type="number"
            unit="kg"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, weightKg: true }))}
            error={errors.weightKg}
            shakeSignal={submitCount}
          />
          <TextField
            label="Height"
            name="heightMeters"
            type="number"
            unit="m"
            inputProps={{ step: "0.01" }}
            value={heightMeters}
            onChange={(e) => setHeightMeters(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, heightMeters: true }))}
            error={errors.heightMeters}
            shakeSignal={submitCount}
          />
        </div>

        <SelectField
          label="Primary training goal"
          name="primaryGoal"
          value={primaryGoal}
          onChange={(e) => setPrimaryGoal(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, primaryGoal: true }))}
          options={GOAL_OPTIONS}
          error={errors.primaryGoal}
          shakeSignal={submitCount}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label="Membership tier"
            name="membershipTier"
            value={membershipTier}
            onChange={(e) => setMembershipTier(e.target.value)}
            options={TIER_OPTIONS}
          />
          <SelectField
            label="Billing cycle"
            name="billingCycle"
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value)}
            options={CYCLE_OPTIONS}
          />
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl border border-[#2b394c] bg-[#101826] p-4 sm:flex-row">
          <QrPanel size={104} seed={`fittrack-${membershipTier}-${billingCycle}`} />
          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <p className="text-xs font-semibold text-slate-200">
              Scan to complete membership payment
            </p>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Transfer the fee via GCash or InstaPay, then enter your transaction reference below.
            </p>
          </div>
        </div>

        <TextField
          label="Payment reference number"
          name="referenceNumber"
          placeholder="e.g. FT-948201"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, referenceNumber: true }))}
          error={errors.referenceNumber}
          shakeSignal={submitCount}
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Activate Membership
        </Button>
      </form>
    </AuthSplitShell>
  );
}
