import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthSplitShell from "../../components/auth/AuthSplitShell";
import Button from "../../components/ui/Button";
import Notice from "../../components/ui/Notice";
import QrPanel from "../../components/ui/QrPanel";
import { SelectField, TextField } from "../../components/ui/FormFields";
import { useMembership } from "../../context/MembershipContext";
import { MEMBERSHIP_TIERS } from "../../data/membershipTiers";
import { validateRequiredText } from "../../utils/validators";

const TIER_OPTIONS = MEMBERSHIP_TIERS.map((t) => ({
  value: t.name,
  label: `${t.name} — PHP ${t.price}/mo`,
}));
const PERIOD_OPTIONS = ["Monthly", "Quarterly", "Annual"];

export default function PaymentPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { plan, addPayment } = useMembership();

  const [tier, setTier] = useState(params.get("tier") || plan?.tier || "Gold");
  const [period, setPeriod] = useState(params.get("period") || plan?.period || "Monthly");
  const [ref, setRef] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedTierObj = MEMBERSHIP_TIERS.find((t) => t.name === tier) || MEMBERSHIP_TIERS[0];
  const refError = touched ? validateRequiredText(ref, "Enter the payment reference number.") : "";

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setTouched(true);

    const err = validateRequiredText(ref, "Enter the payment reference number.");
    if (err) {
      setSubmitCount((c) => c + 1);
      return;
    }

    setLoading(true);
    try {
      await addPayment({ tier, period, ref: ref.trim() });
      navigate("/member/membership", { replace: true });
    } catch (e2) {
      setServerError(e2.message || "Could not submit payment.");
      setSubmitCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      backTo="/member/membership"
      backLabel="Back to membership"
      eyebrow="Membership Payment"
      title="Submit Payment"
      subtitle={`Completing ${tier} Tier (${period}) — PHP ${selectedTierObj.price}/mo`}
    >
      {serverError && (
        <Notice tone="error" className="mb-4">
          {serverError}
        </Notice>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label="Plan tier"
            name="tier"
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            options={TIER_OPTIONS}
          />
          <SelectField
            label="Billing period"
            name="period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            options={PERIOD_OPTIONS}
          />
        </div>

        <div className="flex flex-col items-center gap-4 rounded-xl border border-[#2b394c] bg-[#101826] p-4 sm:flex-row">
          <QrPanel size={120} seed={`fittrack-${tier}-${period}`} />
          <div className="min-w-0 flex-1 space-y-1.5 text-center sm:text-left">
            <p className="text-xs font-semibold text-white">Scan with GCash / Maya / Bank QR</p>
            <p className="text-xs text-slate-400">
              After transferring PHP {selectedTierObj.price}, submit your reference number for instant confirmation.
            </p>
          </div>
        </div>

        <TextField
          label="Transaction reference number"
          name="ref"
          placeholder="e.g. GC-4829103"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          onBlur={() => setTouched(true)}
          error={refError}
          shakeSignal={submitCount}
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Submit Payment Verification
        </Button>
      </form>
    </AuthSplitShell>
  );
}
