import type { CSSProperties } from "react";

export function SantaHat({ size, style }: { size: number; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden
      style={{ position: "absolute", pointerEvents: "none", overflow: "visible", ...style }}
    >
      <path d="M6 34C9 18 19 6 31 7c7 .6 11 6 12 13l-5 3c-1-5-3-8-7-8-6 0-11 8-14 19H6Z" fill="#D7263D" />
      <path d="M17 34C20 23 25 15 31 15c4 0 6 3 7 8" fill="none" stroke="#A8192C" strokeWidth="2" strokeLinecap="round" opacity=".5" />
      <rect x="3" y="31" width="27" height="9" rx="4.5" fill="#fff" stroke="#E3E9F0" strokeWidth="1" />
      <circle cx="41" cy="23" r="5" fill="#fff" stroke="#E3E9F0" strokeWidth="1" />
    </svg>
  );
}

const FLAKES = 28;

// Positions come from the index, not Math.random, so server and client render the same flakes.
export function Snowfall() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
      {Array.from({ length: FLAKES }, (_, i) => {
        const size = 3 + ((i * 7) % 5);
        return (
          <span
            key={i}
            className="fgFlake"
            style={{
              left: `${(i * 37) % 100}%`,
              width: size,
              height: size,
              opacity: 0.45 + ((i * 13) % 5) / 10,
              animationDuration: `${9 + ((i * 11) % 9)}s, ${3 + (i % 4)}s`,
              animationDelay: `-${(i * 5) % 17}s, -${i % 3}s`,
            }}
          />
        );
      })}
    </div>
  );
}

const BULB_COLORS = ["#D7263D", "#1E9E5A", "#F4B400", "#1F5FD4"];

export function HolidayLights() {
  const bulbs = 13;
  return (
    <svg viewBox="0 0 390 34" width="100%" height="34" aria-hidden style={{ position: "absolute", top: 44, left: 0, pointerEvents: "none" }}>
      <path d="M-5 6 Q 50 26 100 8 T 200 8 T 300 8 T 400 6" fill="none" stroke="#1B3A2A" strokeWidth="1.6" />
      {Array.from({ length: bulbs }, (_, i) => {
        const x = 8 + i * 30;
        const y = 9 + Math.abs(Math.sin((x / 100) * Math.PI)) * 9;
        return (
          <g key={i} className="fgBulb" style={{ animationDelay: `${(i % 4) * 0.45}s` }}>
            <rect x={x - 2.5} y={y - 1} width="5" height="4" rx="1" fill="#2E3B33" />
            <ellipse cx={x} cy={y + 8} rx="4.2" ry="6.5" fill={BULB_COLORS[i % BULB_COLORS.length]} />
            <ellipse cx={x - 1.3} cy={y + 6} rx="1.2" ry="2.2" fill="#fff" opacity=".55" />
          </g>
        );
      })}
    </svg>
  );
}

export function Mistletoe({ size, style }: { size: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ position: "absolute", pointerEvents: "none", ...style }}>
      <path d="M24 4v14" stroke="#1B5E3A" strokeWidth="2" />
      <path d="M24 18c-9-2-15 2-18 9 8 1 14-2 18-9Z" fill="#2E9B5B" />
      <path d="M24 18c9-2 15 2 18 9-8 1-14-2-18-9Z" fill="#23824A" />
      <path d="M24 18c-4 7-3 14 1 20 3-7 2-14-1-20Z" fill="#2E9B5B" />
      <circle cx="21" cy="20" r="3" fill="#F5F2E8" />
      <circle cx="27" cy="20.5" r="3" fill="#F5F2E8" />
      <circle cx="24" cy="23.5" r="3" fill="#F5F2E8" />
      <path d="M17 6c3 0 5 2 7 4 2-2 4-4 7-4" fill="none" stroke="#D7263D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
