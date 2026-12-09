import { useCallback, useEffect, useState } from "react";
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

  const refreshCount = useCallback(() => {
    if (!user?.id || String(user.role || "").toUpperCase() !== "TRAINER") return;
    trainerService
        .getReschedules(user.id)
        .then((list) => {
          if (Array.isArray(list)) {
            setPendingCount(list.filter((r) => String(r.status).toLowerCase() === "pending").length);
          }
        })
        .catch(() => {});
  }, [user?.id, user?.role]);

  useEffect(() => {
    refreshCount();
    window.addEventListener("fittrack:reschedules-updated", refreshCount);
    return () => {
      window.removeEventListener("fittrack:reschedules-updated", refreshCount);
    };
  }, [refreshCount]);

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