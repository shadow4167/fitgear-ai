import { useState } from "react";
import type { FormEvent } from "react";
import type { Division, PlayerPrefs, Position, Tier } from "@/types/fitgear";
import { PlayerFields } from "./shared";

interface Props {
  onSave: (name: string, prefs: PlayerPrefs) => void;
}

export const LOGO_BLUE = "#3558D6";
export const LOGO_NAVY = "#1B2A4A";
export const MAX_NAME = 20;
const DEFAULT_BUDGET = 250;

export function cleanName(draft: string): string {
  return draft.trim().replace(/\s+/g, " ");
}

export default function WelcomeScreen({ onSave }: Props) {
  const [draft, setDraft] = useState("");
  const [tier, setTier] = useState<Tier>("House League");
  const [position, setPosition] = useState<Position>("Forward");
  const [division, setDivision] = useState<Division>("U12");
  const name = cleanName(draft);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (name) onSave(name, { tier, position, division, budget: DEFAULT_BUDGET });
  }

  return (
    <form
      onSubmit={submit}
      style={{
        minHeight: "100%",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "62px 24px 40px",
        boxSizing: "border-box",
        animation: "fgIn .3s ease",
      }}
    >
      <div style={{ width: "100%", maxWidth: 380, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 28 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: LOGO_BLUE,
              boxShadow: `0 10px 30px ${LOGO_BLUE}40`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ width: 20, height: 20, borderRadius: 4, background: "#fff", transform: "rotate(45deg)" }} />
          </div>
          <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 32, letterSpacing: "-1px", color: LOGO_NAVY, whiteSpace: "nowrap" }}>
            FitGear <span style={{ color: LOGO_BLUE }}>AI</span>
          </span>
        </div>

        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.4px", color: LOGO_NAVY, margin: "0 0 6px", textAlign: "center" }}>
          Create your profile
        </h1>
        <p style={{ fontSize: 14.5, color: "#5B6B7E", margin: "0 0 18px", textAlign: "center", lineHeight: 1.4 }}>
          What should we call you?
        </p>

        <NameInput value={draft} onChange={setDraft} />
        <p style={{ fontSize: 12.5, color: "#92A0B0", margin: "10px 0 28px", textAlign: "center", lineHeight: 1.4 }}>
          No email or password. Everything stays on this device.
        </p>

        <PlayerFields
          tier={tier}
          position={position}
          division={division}
          onSelectTier={setTier}
          onSelectPosition={setPosition}
          onSelectDivision={setDivision}
        />
      </div>

      <button
        type="submit"
        disabled={!name}
        style={{
          width: "100%",
          maxWidth: 380,
          marginTop: 30,
          padding: "17px 0",
          border: "none",
          borderRadius: 16,
          background: LOGO_BLUE,
          color: "#fff",
          opacity: name ? 1 : 0.45,
          fontFamily: "var(--font-archivo)",
          fontWeight: 700,
          fontSize: 17,
          cursor: name ? "pointer" : "default",
        }}
      >
        {name ? `Let's go, ${name}` : "Continue"}
      </button>
    </form>
  );
}

export function NameInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      maxLength={MAX_NAME}
      placeholder="First name or nickname"
      aria-label="First name or nickname"
      autoComplete="given-name"
      autoCapitalize="words"
      enterKeyHint="done"
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: "15px 18px",
        borderRadius: 16,
        border: "1.5px solid #D6E1ED",
        outline: "none",
        background: "#F6F9FC",
        fontFamily: "var(--font-hanken)",
        fontWeight: 600,
        fontSize: 17,
        color: LOGO_NAVY,
        textAlign: "center",
      }}
    />
  );
}
