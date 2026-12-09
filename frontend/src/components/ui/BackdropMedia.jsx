import { useState } from "react";

export default function BackdropMedia({
  src = "/assets/gym-bg.jpeg",
  variant = "workspace",
  className = "",
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none ${className}`}
    >
      {/* Subtle architectural dark grid & cobalt atmospheric lighting */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 75% 15%, rgba(59, 130, 246, 0.16), transparent 65%), radial-gradient(ellipse 60% 50% at 15% 80%, rgba(30, 64, 175, 0.12), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {src && !imgFailed && (
        <img
          src={src}
          alt=""
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover grayscale ${
            variant === "hero" ? "opacity-35" : "opacity-25"
          }`}
        />
      )}
      <div
        className={
          variant === "hero"
            ? "absolute inset-0 bg-gradient-to-r from-[#080d14] via-[#080d14]/85 to-[#080d14]/45"
            : "absolute inset-0 bg-gradient-to-b from-[#080d14]/40 via-[#080d14]/75 to-[#080d14]"
        }
      />
    </div>
  );
}
