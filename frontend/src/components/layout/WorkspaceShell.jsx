import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { Bell, LogOut } from "lucide-react";
import Logo from "../ui/Logo";
import Avatar from "../ui/Avatar";
import BackdropMedia from "../ui/BackdropMedia";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

function NotificationBell({ items = [] }) {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => new Set());
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const unreadCount = items.filter((n, idx) => !n.read && !readIds.has(n.id ?? idx)).length;

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#2b394c] bg-[#161f2d] text-slate-300 transition-colors hover:border-[#3b82f6]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#3b82f6] px-1 font-mono text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications panel"
          className="animate-scale-in absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#2b394c] bg-[#161f2d] p-4 shadow-2xl"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[#2b394c] pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Notifications
            </h3>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setReadIds(new Set(items.map((n, i) => n.id ?? i)))}
                className="text-[11px] font-medium text-[#60a5fa] hover:text-blue-300"
              >
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">You are all caught up.</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {items.map((n, i) => {
                const isUnread = !n.read && !readIds.has(n.id ?? i);
                return (
                  <li
                    key={n.id ?? i}
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      isUnread
                        ? "border-[#3b82f6]/40 bg-[#3b82f6]/10"
                        : "border-[#2b394c] bg-[#101826]"
                    }`}
                  >
                    <p className="font-semibold text-slate-100">{n.title || "Update"}</p>
                    <p className="mt-0.5 text-slate-400">{n.message}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function WorkspaceShell({
  homeTo = "/",
  navItems = [],
  sectionLabel = "Member Workspace",
  pageTitle = "Dashboard",
  subtitle = "",
  headerRight = null,
  profileTo = null,
  notifications = [],
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fullName = user?.fullName || "FitTrack User";
  const roleLabel =
    String(user?.role || "").toUpperCase() === "TRAINER" ? "Personal Trainer" : "Member";

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="flex min-h-screen bg-[#080d14] text-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[228px] shrink-0 flex-col border-r border-[#2b394c] bg-[#0c131f] lg:flex">
        <div className="flex h-[72px] items-center border-b border-[#2b394c] px-5">
          <Logo to={homeTo} />
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "group flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-[#3b82f6]/15 text-white border border-[#3b82f6]/40"
                      : "text-slate-300 border border-transparent hover:bg-white/[0.04] hover:text-white",
                  ].join(" ")
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  {Icon && <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-blue-300" aria-hidden="true" />}
                  <span className="truncate">{item.label}</span>
                </span>
                {Number(item.badge) > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500/20 px-1.5 font-mono text-[11px] font-bold text-amber-300">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#2b394c] p-4">
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onClick={handleLogout}
            className="justify-start text-slate-400 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Atmospheric Workspace Header */}
        <header className="relative overflow-hidden border-b border-[#2b394c] bg-[#0c131f]">
          <BackdropMedia variant="workspace" className="absolute inset-0" />
          <div className="relative z-10 mx-auto max-w-6xl px-5 py-5 sm:px-8">
            {/* Top Bar: Mobile Logo + User Identity & Actions */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="shrink-0 lg:hidden">
                  <Logo to={homeTo} size="sm" />
                </div>
                <p className="hidden truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-300/90 sm:block">
                  {sectionLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {notifications.length > 0 && <NotificationBell items={notifications} />}

                {profileTo ? (
                  <Link
                    to={profileTo}
                    className="flex items-center gap-2.5 rounded-full border border-[#2b394c] bg-[#161f2d]/90 p-0.5 sm:py-1 sm:pl-1.5 sm:pr-3.5 transition-colors hover:border-[#3b82f6]/50"
                  >
                    <Avatar name={fullName} size="sm" />
                    <div className="hidden text-left sm:block">
                      <p className="text-xs font-semibold leading-tight text-slate-100">
                        {fullName}
                      </p>
                      <p className="text-[11px] leading-tight text-slate-400">{roleLabel}</p>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-full border border-[#2b394c] bg-[#161f2d]/90 p-0.5 sm:py-1 sm:pl-1.5 sm:pr-3.5">
                    <Avatar name={fullName} size="sm" />
                    <div className="hidden text-left sm:block">
                      <p className="text-xs font-semibold leading-tight text-slate-100">
                        {fullName}
                      </p>
                      <p className="text-[11px] leading-tight text-slate-400">{roleLabel}</p>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2b394c] bg-[#161f2d]/90 text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-200 lg:hidden"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Page Title Row */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
                  {pageTitle}
                </h1>
                {subtitle && (
                  <p className="mt-1 max-w-2xl text-sm text-slate-300">{subtitle}</p>
                )}
              </div>
              {headerRight && <div className="shrink-0">{headerRight}</div>}
            </div>

            {/* Mobile Horizontal Navigation Strip */}
            <nav
              aria-label="Mobile workspace navigation"
              className="-mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      [
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                        isActive
                          ? "border-[#3b82f6]/50 bg-[#3b82f6]/20 text-white"
                          : "border-[#2b394c] bg-[#161f2d]/85 text-slate-300 hover:text-white",
                      ].join(" ")
                    }
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{item.label}</span>
                    {Number(item.badge) > 0 && (
                      <span className="rounded-full bg-amber-500/20 px-1.5 font-mono text-[10px] font-bold text-amber-300">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
