// frontend/src/context/MembershipContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { memberService } from "../services/memberService";
import { iso } from "../data/workoutPlans";

const DEFAULT_PLAN = {
  tier: "Bronze",
  period: "Monthly",
  start: iso(new Date()),
  renew: iso(new Date(Date.now() + 30 * 86400000)),
  status: "Active",
};

const Ctx = createContext(null);

export function MembershipProvider({ children }) {
  const { user } = useAuth();
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const [billing, setBilling] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user?.id || user.role?.toUpperCase() !== "MEMBER") return;
    setLoading(true);
    try {
      const res = await memberService.getMembership(user.id);
      if (res?.plan) setPlan(res.plan);
      if (Array.isArray(res?.billing)) setBilling(res.billing);
    } catch (err) {
      console.error("Failed to load membership:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.role]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addPayment = useCallback(async ({ tier, period, ref }) => {
    if (!user?.id) throw new Error("Not logged in");
    const created = await memberService.submitPayment(user.id, { tier, period, ref });
    setBilling((b) => [created, ...b]);
    return created;
  }, [user?.id]);

  const value = useMemo(
      () => ({
        plan,
        billing,
        loading,
        refresh,
        addPayment,
        hasPending: billing.some((b) => b.status === "Pending"),
      }),
      [plan, billing, loading, refresh, addPayment]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useMembership = () => useContext(Ctx);