import { useState } from "react";
import type { FormEvent } from "react";
import { BackButton } from "./shared";

interface Props {
  initialName?: string;
  onSave: (name: string) => void;
  onBack?: () => void;
  onDelete?: () => void;
}

const LOGO_BLUE = "#3558D6";
const LOGO_NAVY = "#1B2A4A";
const MAX_NAME = 20;

export default function WelcomeScreen({ initialName = "", onSave, onBack, onDelete }: Props) {
  const [draft, setDraft] = useState(initialName);
  const name = draft.trim().replace(/\s+/g, " ");
  const editing = onBack !== undefined;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (name) onSave(name);
  }

  return (
    <form
      onSubmit={submit}
      style={{
        position: "relative",
        minHeight: "100%",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "62px 28px 40px",
        boxSizing: "border-box",
        animation: "fgIn .3s ease",
      }}
    >
      {onBack && (
        <div style={{ position: "absolute", top: 58, left: 18 }}>
          <BackButton onClick={onBack} />
        </div>
      )}

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", maxWidth: 360 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 44 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: LOGO_BLUE,
              boxShadow: `0 10px 30px ${LOGO_BLUE}40`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ width: 24, height: 24, borderRadius: 5, background: "#fff", transform: "rotate(45deg)" }} />
          </div>
          <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 38, letterSpacing: "-1px", color: LOGO_NAVY, whiteSpace: "nowrap" }}>
            FitGear <span style={{ color: LOGO_BLUE }}>AI</span>
          </span>
        </div>

        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.4px", color: LOGO_NAVY, margin: "0 0 6px", textAlign: "center" }}>
          {editing ? "Your profile" : "Create your profile"}
        </h1>
        <p style={{ fontSize: 14.5, color: "#5B6B7E", margin: "0 0 22px", textAlign: "center", lineHeight: 1.4 }}>
          What should we call you?
        </p>

        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_NAME}
          placeholder="First name or nickname"
          aria-label="First name or nickname"
          autoComplete="given-name"
          autoCapitalize="words"
          enterKeyHint="done"
          style={{
            width: "100%",
            padding: "16px 18px",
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
        <p style={{ fontSize: 12.5, color: "#92A0B0", margin: "12px 0 0", textAlign: "center", lineHeight: 1.4 }}>
          No email or password. Your name stays on this device.
        </p>
      </div>

      <button
        type="submit"
        disabled={!name}
        style={{
          width: "100%",
          maxWidth: 360,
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
        {editing ? "Save" : "Continue"}
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          style={{ marginTop: 16, border: "none", background: "none", cursor: "pointer", color: "#C2413B", fontFamily: "var(--font-hanken)", fontWeight: 700, fontSize: 14 }}
        >
          Delete my profile
        </button>
      )}
    </form>
  );
}
