import { useState } from "react";

function SampleQr({ seed = "fittrack-pay", className = "" }) {
  const N = 25;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);

  const cells = [];
  for (let y = 0; y < N; y += 1) {
    for (let x = 0; x < N; x += 1) {
      if (!inFinder(x, y) && rnd() > 0.5) {
        cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
      }
    }
  }

  const finder = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#ffffff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  );

  return (
    <svg
      viewBox={`-1 -1 ${N + 2} ${N + 2}`}
      className={className}
      role="img"
      aria-label="Payment QR code"
    >
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill="#ffffff" />
      <g fill="#0f172a">
        {cells}
        {finder(0, 0)}
        {finder(N - 7, 0)}
        {finder(0, N - 7)}
      </g>
    </svg>
  );
}

export default function QrPanel({ src = "/assets/payment-qr.png", seed = "fittrack", size = 160, className = "" }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center rounded-2xl border border-[#2b394c] bg-white p-2.5 shadow-sm ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt="Membership payment QR code"
          onError={() => setFailed(true)}
          className="h-full w-full rounded-lg object-contain"
        />
      ) : (
        <SampleQr seed={seed} className="h-full w-full rounded-lg" />
      )}
    </div>
  );
}
