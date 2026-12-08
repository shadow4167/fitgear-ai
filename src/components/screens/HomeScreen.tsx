import GearIcon, { GearTile } from "@/components/GearIcon";
import type { EquipId } from "@/types/fitgear";

interface QuickPick {
  id: EquipId;
  name: string;
  from: string;
  onPick: () => void;
}

interface Props {
  name: string;
  onProfile: () => void;
  onFindGear: () => void;
  onAskGuide: () => void;
  onPlay: () => void;
  quickPicks: QuickPick[];
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default function HomeScreen({ name, onProfile, onFindGear, onAskGuide, onPlay, quickPicks }: Props) {
  return (
    <div
      style={{
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "62px 20px 110px",
        boxSizing: "border-box",
        animation: "fgIn .34s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 30 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "var(--fg-brand)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(31,95,212,.32)",
          }}
        >
          <div style={{ width: 13, height: 13, background: "#fff", transform: "rotate(45deg)", borderRadius: 2 }} />
        </div>
        <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, letterSpacing: "-.3px" }}>
          FitGear<span style={{ color: "var(--fg-brand)" }}> AI</span>
        </span>
        <button
          onClick={onProfile}
          aria-label="Your profile"
          style={{
            marginLeft: "auto",
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "2px solid #fff",
            cursor: "pointer",
            background: "linear-gradient(135deg, #3B7BEA, var(--fg-brand))",
            boxShadow: "0 4px 12px rgba(31,95,212,.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-archivo)",
            fontWeight: 700,
            fontSize: 13.5,
            color: "#fff",
          }}
        >
          {initials(name)}
        </button>
      </div>

      <div style={{ fontSize: 14, color: "#5B6B7E", fontWeight: 600, marginBottom: 6 }}>
        Let&rsquo;s gear up{name && `, ${name}`}.
      </div>
      <h1
        style={{
          fontFamily: "var(--font-archivo)",
          fontWeight: 800,
          fontSize: 32,
          lineHeight: 1.08,
          letterSpacing: "-.6px",
          margin: "0 0 28px",
        }}
      >
        Find gear that fits
        <br />
        your level &amp; budget.
      </h1>

      <button
        onClick={onFindGear}
        style={{
          border: "none",
          cursor: "pointer",
          position: "relative",
          overflow: "hidden",
          textAlign: "left",
          background: "linear-gradient(135deg, #0C2038 0%, #17407A 100%)",
          color: "#fff",
          borderRadius: 22,
          padding: "26px 22px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          boxShadow: "0 16px 32px rgba(16,42,71,.3)",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -46,
            top: -58,
            width: 190,
            height: 190,
            borderRadius: "50%",
            border: "26px solid rgba(255,255,255,.05)",
          }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 18, letterSpacing: "-.3px" }}>
            Find my gear
          </div>
          <div style={{ fontSize: 13.5, opacity: 0.7, marginTop: 3 }}>Answer 3 quick questions →</div>
        </div>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: "var(--fg-brand)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 9h11M9 4l5 5-5 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      <button
        onClick={onAskGuide}
        style={{
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          background: "#fff",
          color: "#13263F",
          borderRadius: 22,
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          boxShadow: "0 6px 18px rgba(19,38,63,.06)",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "#E6F1FB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
            <path
              d="M4 4h12a1 1 0 011 1v8a1 1 0 01-1 1H8l-4 3V5a1 1 0 011-1z"
              stroke="var(--fg-brand)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 16 }}>Ask the guide</div>
          <div style={{ fontSize: 13, color: "#5B6B7E", marginTop: 2 }}>Chat with the FitGear coach</div>
        </div>
      </button>

      <button
        onClick={onPlay}
        style={{
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          background: "#fff",
          color: "#13263F",
          borderRadius: 22,
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          boxShadow: "0 6px 18px rgba(19,38,63,.06)",
          marginBottom: 30,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "#E6F1FB",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <GearIcon id="puck" size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 16 }}>Play Shootout</div>
          <div style={{ fontSize: 13, color: "#5B6B7E", marginTop: 2 }}>See your gear in action</div>
        </div>
      </button>

      <div
        style={{
          fontFamily: "var(--font-archivo)",
          fontWeight: 700,
          fontSize: 13,
          letterSpacing: ".4px",
          textTransform: "uppercase",
          color: "#92A0B0",
          marginBottom: 12,
        }}
      >
        Start with
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {quickPicks.map((q) => (
          <button
            key={q.id}
            onClick={q.onPick}
            style={{
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              background: "#fff",
              borderRadius: 16,
              padding: 12,
              boxShadow: "0 4px 14px rgba(19,38,63,.05)",
              display: "flex",
              alignItems: "center",
              gap: 11,
            }}
          >
            <GearTile id={q.id} size={40} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{q.name}</div>
              <div style={{ fontSize: 11.5, color: "#92A0B0" }}>from {q.from}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
