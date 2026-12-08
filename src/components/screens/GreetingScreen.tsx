import { useState } from "react";
import type { FormEvent } from "react";
import { LOGO_BLUE, LOGO_NAVY, MIN_PASSWORD, PasswordInput, hashPassword } from "./WelcomeScreen";

interface Props {
  name: string;
  firstTime: boolean;
  signedOut: boolean;
  passwordHash: string | null;
  onContinue: (newPasswordHash?: string) => void;
  onForgot: () => void;
}

const MESSAGES = [
  ["Welcome back, {name}!", "Ready to find your next piece of gear?"],
  ["Hey {name}, good to see you!", "Your coach saved your spot."],
  ["{name} is back on the ice!", "Let's make sure you're geared up right."],
  ["What's up, {name}?", "New gear drops every season. Let's take a look."],
  ["Look who it is, {name}!", "Lace 'em up. Your coach is ready."],
  ["Hey {name}!", "Fresh ice, fresh gear ideas. Let's go."],
  ["Great to have you back, {name}.", "Practice hard, gear up smart."],
  ["{name}! Welcome back.", "Your saved gear is right where you left it."],
];

export default function GreetingScreen({ name, firstTime, signedOut, passwordHash, onContinue, onForgot }: Props) {
  const [message] = useState(() => MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);
  const [password, setPassword] = useState("");
  const [wrong, setWrong] = useState(false);
  const needsPassword = signedOut;
  const creating = needsPassword && passwordHash === null;
  const ready = !needsPassword || password.length >= MIN_PASSWORD;
  const [title, subtitle] = firstTime ? [`Welcome, ${name}!`, "Your profile is all set. Let's find your gear."] : message.map((m) => m.replace("{name}", name));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!needsPassword) return onContinue();
    if (!ready) return;
    const hash = await hashPassword(password);
    if (creating) return onContinue(hash);
    if (hash === passwordHash) return onContinue();
    setWrong(true);
    setPassword("");
  }

  return (
    <form
      onSubmit={submit}
      style={{
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "62px 24px 40px",
        boxSizing: "border-box",
        background: `radial-gradient(circle at 50% 30%, #fff 0, rgba(255,255,255,0) 60%), linear-gradient(170deg, #EAF2FD, #fff 60%)`,
        animation: "fgIn .4s ease",
      }}
    >
      <div style={{ flex: 1, width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: "50%",
            marginBottom: 26,
            background: `linear-gradient(145deg, ${LOGO_BLUE}, ${LOGO_NAVY})`,
            boxShadow: `0 16px 40px ${LOGO_BLUE}55`,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-archivo)",
            fontWeight: 800,
            fontSize: 38,
          }}
        >
          {name.slice(0, 1).toUpperCase()}
        </div>
        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 30, letterSpacing: "-.6px", color: LOGO_NAVY, margin: "0 0 10px", lineHeight: 1.15 }}>
          {title}
        </h1>
        <p style={{ fontSize: 16, color: "#5B6B7E", margin: "0 0 30px", lineHeight: 1.45 }}>{subtitle}</p>

        {needsPassword && (
          <>
            <input type="text" autoComplete="username" value={name} readOnly hidden />
            <PasswordInput value={password} onChange={(v) => { setPassword(v); setWrong(false); }} isNew={creating} />
            <p style={{ fontSize: 13, color: wrong ? "#C2413B" : "#92A0B0", margin: "10px 0 0", lineHeight: 1.4 }}>
              {wrong ? "That password didn't match. Try again." : creating ? `Make a password to protect your profile (at least ${MIN_PASSWORD} characters).` : "Enter your password to continue."}
            </p>
            {!creating && (
              <button type="button" onClick={onForgot} style={{ marginTop: 14, border: "none", background: "none", cursor: "pointer", color: LOGO_BLUE, fontFamily: "var(--font-hanken)", fontWeight: 700, fontSize: 14 }}>
                Forgot password?
              </button>
            )}
          </>
        )}
      </div>

      <button
        type="submit"
        disabled={!ready}
        style={{
          width: "100%",
          maxWidth: 380,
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
        Continue
      </button>
    </form>
  );
}
