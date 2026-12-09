import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-[#3b82f6] text-white border border-transparent shadow-[0_6px_20px_-6px_rgba(59,130,246,0.65)] hover:bg-[#2563eb]",
  secondary:
    "bg-[#243246] text-slate-100 border border-[#33465f] hover:bg-[#2d3f59]",
  outline:
    "bg-transparent text-slate-100 border border-white/25 hover:border-[#3b82f6] hover:bg-[#3b82f6]/10",
  ghost:
    "bg-transparent text-slate-300 border border-transparent hover:bg-white/[0.06] hover:text-white",
  danger:
    "bg-rose-500/15 text-rose-200 border border-rose-500/35 hover:bg-rose-500/25",
};

const SIZES = {
  sm: "h-8 px-4 text-xs gap-1.5",
  md: "h-10 px-5 text-xs gap-2",
  lg: "h-12 px-7 text-sm gap-2",
};

export default function Button({
  variant = "primary",
  size = "md",
  to,
  href,
  type = "button",
  loading = false,
  fullWidth = false,
  disabled = false,
  className = "",
  children,
  ...rest
}) {
  const classes = [
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-semibold",
    "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d14]",
    "disabled:pointer-events-none disabled:opacity-45 disabled:hover:translate-y-0",
    fullWidth ? "w-full" : "",
    SIZES[size] ?? SIZES.md,
    VARIANTS[variant] ?? VARIANTS.primary,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classes}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
