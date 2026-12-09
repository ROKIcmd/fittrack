import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck2,
  CalendarClock,
  Dumbbell,
  LayoutDashboard,
  UtensilsCrossed,
} from "lucide-react";
import WorkspaceShell from "./WorkspaceShell";
import { useAuth } from "../../context/AuthContext";
import { trainerService } from "../../services/trainerService";

export default function TrainerLayout({
  sectionLabel = "Trainer Workspace",
  pageTitle = "Trainer Dashboard",
  subtitle = "",
  headerRight = null,
  children,
}) {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!user?.id || String(user.role || "").toUpperCase() !== "TRAINER") return;
    let cancelled = false;
    trainerService
      .getReschedules(user.id)
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setPendingCount(list.filter((r) => String(r.status).toLowerCase() === "pending").length);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.role]);

  const navItems = [
    { label: "Dashboard", to: "/trainer/dashboard", icon: LayoutDashboard },
    { label: "Schedule", to: "/trainer/schedule", icon: CalendarCheck2 },
    { label: "Workout Plans", to: "/trainer/workout-plans", icon: Dumbbell },
    { label: "Diet Plans", to: "/trainer/diet-plans", icon: UtensilsCrossed },
    { label: "Rescheduling", to: "/trainer/rescheduling", icon: CalendarClock, badge: pendingCount },
    { label: "Body Metrics", to: "/trainer/body-metrics", icon: Activity },
  ];

  return (
    <WorkspaceShell
      homeTo="/trainer/dashboard"
      navItems={navItems}
      sectionLabel={sectionLabel}
      pageTitle={pageTitle}
      subtitle={subtitle}
      headerRight={headerRight}
    >
      {children}
    </WorkspaceShell>
  );
}
