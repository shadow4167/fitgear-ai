import { useState } from "react";
import { SantaHat } from "@/components/Holiday";
import { LOGO_BLUE, LOGO_NAVY } from "./WelcomeScreen";

interface Props {
  name: string;
  firstTime: boolean;
  onContinue: () => void;
}

const MESSAGES = [
  ["Happy holidays, {name}! 🎄", "Snow's falling and the ice is fresh."],
  ["Ho ho ho, {name}! 🎅", "Check out the holiday gift guide on the home screen."],
  ["Merry Christmas, {name}! ❄️", "Got gear on your wish list? Let's find it."],
  ["Welcome back, {name}!", "Ready to find your next piece of gear?"],
  ["Hey {name}, good to see you!", "Your coach saved your spot."],
  ["{name} is back on the ice!", "Let's make sure you're geared up right."],
  ["What's up, {name}?", "New gear drops every season. Let's take a look."],
  ["Look who it is, {name}!", "Lace 'em up. Your coach is ready."],
  ["Hey {name}!", "Fresh ice, fresh gear ideas. Let's go."],
  ["Great to have you back, {name}.", "Practice hard, gear up smart."],
  ["{name}! Welcome back.", "Your saved gear is right where you left it."],
];

export default function GreetingScreen({ name, firstTime, onContinue }: Props) {
  const [message] = useState(() => MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);
  const [title, subtitle] = firstTime
    ? [`Welcome, ${name}! 🎄`, "Your profile is all set. Let's find your gear."]
    : message.map((m) => m.replace("{name}", name));

  return (
    <div
      style={{
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "62px 24px 40px",
        boxSizing: "border-box",
        background: "radial-gradient(circle at 50% 30%, #fff 0, rgba(255,255,255,0) 60%), linear-gradient(170deg, #EAF2FD, #fff 60%)",
        animation: "fgIn .4s ease",
      }}
    >
      <div style={{ flex: 1, width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div
          style={{
            position: "relative",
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
          <SantaHat size={62} style={{ top: -36, right: -18, transform: "rotate(22deg)" }} />
        </div>
        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 30, letterSpacing: "-.6px", color: LOGO_NAVY, margin: "0 0 10px", lineHeight: 1.15 }}>
          {title}
        </h1>
        <p style={{ fontSize: 16, color: "#5B6B7E", margin: 0, lineHeight: 1.45 }}>{subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        style={{
          width: "100%",
          maxWidth: 380,
          padding: "17px 0",
          border: "none",
          borderRadius: 16,
          background: LOGO_BLUE,
          color: "#fff",
          fontFamily: "var(--font-archivo)",
          fontWeight: 700,
          fontSize: 17,
          cursor: "pointer",
        }}
      >
        Continue
      </button>
    </div>
  );
}
