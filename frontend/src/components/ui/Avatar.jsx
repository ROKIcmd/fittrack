import { useState } from "react";

function getInitials(name = "") {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "FT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZES = {
  sm: "h-9 w-9 text-xs rounded-full",
  md: "h-10 w-10 text-xs rounded-full",
  lg: "h-24 w-24 text-2xl rounded-2xl",
  xl: "h-36 w-36 text-3xl rounded-2xl",
};

export default function Avatar({
  src,
  name = "",
  alt,
  size = "md",
  className = "",
}) {
  const [failed, setFailed] = useState(false);
  const initials = getInitials(name);
  const sizeClass = SIZES[size] ?? SIZES.md;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-gradient-to-br from-[#243e63] to-[#131d2c] font-semibold text-blue-200 select-none ${sizeClass} ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt ?? name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
