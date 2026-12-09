export function Card({
  as: Tag = "section",
  delay = 0,
  hover = false,
  padded = true,
  className = "",
  children,
  ...rest
}) {
  return (
    <Tag
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={[
        "animate-fade-up rounded-2xl border border-[#2b394c] bg-[#161f2d]",
        padded ? "p-5" : "",
        hover
          ? "transition-colors duration-200 hover:border-[#3b82f6]/45"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ title, subtitle, right, className = "" }) {
  return (
    <div
      className={`mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#2b394c] pb-3.5 ${className}`}
    >
      <div className="min-w-0">
        <h2 className="text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function Divider({ className = "" }) {
  return <hr className={`h-px border-0 bg-[#2b394c] ${className}`} />;
}
