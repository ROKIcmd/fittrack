import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { memberService } from "../services/memberService";
import { addDays, todayIso } from "../utils/scheduleDates";

const DEFAULT_PLAN = {
  tier: "Bronze",
  period: "Monthly",
  start: todayIso(),
  renew: addDays(todayIso(), 30),
  status: "Active",
};

const MembershipContext = createContext(null);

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
    } catch {
      // Errors handled cleanly per view
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.role]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addPayment = useCallback(
    async ({ tier, period, ref }) => {
      if (!user?.id) throw new Error("Not logged in");
      const created = await memberService.submitPayment(user.id, { tier, period, ref });
      setBilling((b) => [created, ...b]);
      return created;
    },
    [user?.id],
  );

  const value = useMemo(
    () => ({
      plan,
      billing,
      loading,
      refresh,
      addPayment,
      hasPending: billing.some((b) => b.status === "Pending"),
    }),
    [plan, billing, loading, refresh, addPayment],
  );

  return <MembershipContext.Provider value={value}>{children}</MembershipContext.Provider>;
}

export const useMembership = () => useContext(MembershipContext);
