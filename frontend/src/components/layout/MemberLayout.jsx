import {
  Activity,
  CalendarDays,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  TrendingUp,
  UserCircle2,
  Users,
} from "lucide-react";
import WorkspaceShell from "./WorkspaceShell";

const MEMBER_NAV = [
  { label: "Dashboard", to: "/member/dashboard", icon: LayoutDashboard },
  { label: "Membership", to: "/member/membership", icon: CreditCard },
  { label: "Trainer", to: "/member/trainer", icon: Users },
  { label: "Workout Plan", to: "/member/workout-plan", icon: CalendarDays },
  { label: "Workout Log", to: "/member/workout-log", icon: Dumbbell },
  { label: "Progress", to: "/member/progress", icon: TrendingUp },
  { label: "Profile", to: "/member/profile", icon: UserCircle2 },
];

export default function MemberLayout({
  sectionLabel = "Member Workspace",
  pageTitle = "Dashboard",
  subtitle = "",
  headerRight = null,
  notifications = [],
  children,
}) {
  return (
    <WorkspaceShell
      homeTo="/member/dashboard"
      navItems={MEMBER_NAV}
      sectionLabel={sectionLabel}
      pageTitle={pageTitle}
      subtitle={subtitle}
      headerRight={headerRight}
      profileTo="/member/profile"
      notifications={notifications}
    >
      {children}
    </WorkspaceShell>
  );
}
