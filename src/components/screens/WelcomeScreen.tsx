import { useState } from "react";
import type { FormEvent } from "react";
import type { Division, PlayerPrefs, Position, Tier } from "@/types/fitgear";
import { SantaHat } from "@/components/Holiday";
import { PlayerFields } from "./shared";

interface Props {
  onSave: (name: string, prefs: PlayerPrefs, passwordHash: string) => void;
  onLogIn: (name: string, passwordHash: string) => boolean;
}

export const LOGO_BLUE = "#3558D6";
export const LOGO_NAVY = "#1B2A4A";
export const MAX_NAME = 20;
const DEFAULT_BUDGET = 250;
export const MIN_PASSWORD = 4;

// Only a hash is kept on the device, never the password itself.
export async function hashPassword(password: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("fitgear:" + password));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function cleanName(draft: string): string {
  return draft.trim().replace(/\s+/g, " ");
}

export default function WelcomeScreen({ onSave, onLogIn }: Props) {
  const [loggingIn, setLoggingIn] = useState(false);
  return loggingIn ? (
    <LogInForm onLogIn={onLogIn} onCreate={() => setLoggingIn(false)} />
  ) : (
    <CreateForm onSave={onSave} onLogIn={() => setLoggingIn(true)} />
  );
}

function CreateForm({ onSave, onLogIn }: { onSave: Props["onSave"]; onLogIn: () => void }) {
  const [draft, setDraft] = useState("");
  const [tier, setTier] = useState<Tier>("House League");
  const [position, setPosition] = useState<Position>("Forward");
  const [division, setDivision] = useState<Division>("U12");
  const [password, setPassword] = useState("");
  const name = cleanName(draft);
  const ready = name !== "" && password.length >= MIN_PASSWORD;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (ready) onSave(name, { tier, position, division, budget: DEFAULT_BUDGET }, await hashPassword(password));
  }

  return (
    <form
      onSubmit={submit}
      style={FORM}
    >
      <div style={{ width: "100%", maxWidth: 380, flex: 1 }}>
        <Logo />

        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.4px", color: LOGO_NAVY, margin: "0 0 6px", textAlign: "center" }}>
          Create your profile
        </h1>
        <p style={{ fontSize: 14.5, color: "#5B6B7E", margin: "0 0 18px", textAlign: "center", lineHeight: 1.4 }}>
          What should we call you?
        </p>

        <NameInput value={draft} onChange={setDraft} />
        <div style={{ height: 10 }} />
        <PasswordInput value={password} onChange={setPassword} isNew />
        <p style={{ fontSize: 12.5, color: "#92A0B0", margin: "10px 0 28px", textAlign: "center", lineHeight: 1.4 }}>
          At least {MIN_PASSWORD} characters. Everything stays on this device.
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

      <SubmitButton ready={ready} label="Create my profile" />
      <LinkButton onClick={onLogIn}>Already have a profile? Log in</LinkButton>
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
      autoComplete="username"
      autoCapitalize="words"
      enterKeyHint="done"
      style={FIELD}
    />
  );
}

const FIELD = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "15px 18px",
  borderRadius: 16,
  border: "1.5px solid #D6E1ED",
  outline: "none",
  background: "#F6F9FC",
  fontFamily: "var(--font-hanken)",
  fontWeight: 600,
  fontSize: 17,
  color: LOGO_NAVY,
  textAlign: "center" as const,
};

export function PasswordInput({ value, onChange, isNew }: { value: string; onChange: (v: string) => void; isNew?: boolean }) {
  return (
    <input
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={isNew ? "Create a password" : "Password"}
      aria-label={isNew ? "Create a password" : "Password"}
      autoComplete={isNew ? "new-password" : "current-password"}
      enterKeyHint="done"
      style={FIELD}
    />
  );
}

const FORM = {
  minHeight: "100%",
  background: "#fff",
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  padding: "62px 24px 40px",
  boxSizing: "border-box" as const,
  animation: "fgIn .3s ease",
};

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 28 }}>
      <div
        style={{
          position: "relative",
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
        <SantaHat size={38} style={{ top: -24, left: -12, transform: "rotate(-22deg)" }} />
      </div>
      <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 32, letterSpacing: "-1px", color: LOGO_NAVY, whiteSpace: "nowrap" }}>
        FitGear <span style={{ color: LOGO_BLUE }}>AI</span>
      </span>
    </div>
  );
}

function SubmitButton({ ready, label }: { ready: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={!ready}
      style={{
        width: "100%",
        maxWidth: 380,
        marginTop: 30,
        padding: "17px 0",
        border: "none",
        borderRadius: 16,
        background: LOGO_BLUE,
        color: "#fff",
        opacity: ready ? 1 : 0.45,
        fontFamily: "var(--font-archivo)",
        fontWeight: 700,
        fontSize: 17,
        cursor: ready ? "pointer" : "default",
      }}
    >
      {label}
    </button>
  );
}

function LinkButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ marginTop: 16, border: "none", background: "none", cursor: "pointer", color: LOGO_BLUE, fontFamily: "var(--font-hanken)", fontWeight: 700, fontSize: 15 }}
    >
      {children}
    </button>
  );
}

function LogInForm({ onLogIn, onCreate }: { onLogIn: Props["onLogIn"]; onCreate: () => void }) {
  const [draft, setDraft] = useState("");
  const [password, setPassword] = useState("");
  const [wrong, setWrong] = useState(false);
  const name = cleanName(draft);
  const ready = name !== "" && password !== "";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    if (onLogIn(name, await hashPassword(password))) return;
    setWrong(true);
    setPassword("");
  }

  return (
    <form onSubmit={submit} style={FORM}>
      <div style={{ width: "100%", maxWidth: 380, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Logo />
        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.4px", color: LOGO_NAVY, margin: "0 0 18px", textAlign: "center" }}>
          Log in
        </h1>
        <NameInput value={draft} onChange={(v) => { setDraft(v); setWrong(false); }} />
        <div style={{ height: 10 }} />
        <PasswordInput value={password} onChange={(v) => { setPassword(v); setWrong(false); }} />
        <p style={{ fontSize: 13, color: wrong ? "#C2413B" : "#92A0B0", margin: "10px 0 0", textAlign: "center", lineHeight: 1.4 }}>
          {wrong ? "That name and password don't match a profile on this phone." : "Use the name and password you made your profile with."}
        </p>
      </div>
      <SubmitButton ready={ready} label="Log in" />
      <LinkButton onClick={onCreate}>New here? Create a profile</LinkButton>
    </form>
  );
}
