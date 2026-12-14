import { useState } from "react";
import { SantaHat } from "@/components/Holiday";
import { GearTile } from "@/components/GearIcon";
import type { ChatRec, Division, Position, Tier } from "@/types/fitgear";
import { BackButton, PlayerFields, SectionLabel, TIER_INFO, divisionLabel } from "./shared";
import { NameInput, cleanName } from "./WelcomeScreen";

interface Props {
  name: string;
  tier: Tier;
  position: Position;
  division: Division;
  savedGear: ChatRec[];
  coins: number;
  sticksOwned: number;
  onSelectTier: (t: Tier) => void;
  onSelectPosition: (p: Position) => void;
  onSelectDivision: (d: Division) => void;
  onRename: (name: string) => void;
  onOpenGear: (rec: ChatRec) => void;
  onRemoveGear: (rec: ChatRec) => void;
  onBack: () => void;
  onLogOut: () => void;
  onDelete: () => void;
}

const CARD = { background: "#fff", borderRadius: 18, padding: 18, boxShadow: "0 4px 16px rgba(19,38,63,.05)", marginBottom: 16 };

export default function ProfileScreen(props: Props) {
  const { name, tier, position, division, onBack, onLogOut, onDelete } = props;
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ minHeight: "100%", padding: "58px 18px 40px", boxSizing: "border-box", animation: "fgIn .3s ease" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 18 }}>
        <BackButton onClick={onBack} />
        <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 16 }}>Your profile</div>
      </div>

      <div
        style={{
          borderRadius: 22,
          padding: "26px 20px",
          marginBottom: 16,
          color: "#fff",
          textAlign: "center",
          background: "linear-gradient(145deg, var(--fg-brand), var(--fg-brand-deep))",
          boxShadow: "0 12px 30px rgba(31,74,160,.25)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 84,
            height: 84,
            borderRadius: "50%",
            margin: "0 auto 12px",
            background: "rgba(255,255,255,.18)",
            border: "3px solid rgba(255,255,255,.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-archivo)",
            fontWeight: 800,
            fontSize: 30,
          }}
        >
          {initials}
          <SantaHat size={54} style={{ top: -30, right: -16, transform: "rotate(22deg)" }} />
        </div>
        <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.4px" }}>{name}</div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>
          {divisionLabel(division)} · {TIER_INFO[tier].label} · {position}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 16 }}>
          <Stat value={props.savedGear.length} label="Saved gear" />
          <Stat value={props.coins} label="Coins" />
          <Stat value={props.sticksOwned} label="Game sticks" />
        </div>
      </div>

      <RenameCard name={name} onRename={props.onRename} />

      <div style={CARD}>
        <PlayerFields
          tier={tier}
          position={position}
          division={division}
          onSelectTier={props.onSelectTier}
          onSelectPosition={props.onSelectPosition}
          onSelectDivision={props.onSelectDivision}
        />
      </div>

      <SavedGearCard savedGear={props.savedGear} onOpenGear={props.onOpenGear} onRemoveGear={props.onRemoveGear} />

      <button
        type="button"
        onClick={onLogOut}
        style={{ width: "100%", marginTop: 4, padding: "15px 0", border: "none", borderRadius: 16, background: "#fff", boxShadow: "inset 0 0 0 1px rgba(19,38,63,.12)", cursor: "pointer", color: "#13263F", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 15 }}
      >
        Log out
      </button>

      <button
        type="button"
        onClick={onDelete}
        style={{ display: "block", margin: "18px auto 0", border: "none", background: "none", cursor: "pointer", color: "#C2413B", fontFamily: "var(--font-hanken)", fontWeight: 700, fontSize: 14 }}
      >
        Delete my profile
      </button>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div style={{ flex: 1, maxWidth: 104, background: "rgba(255,255,255,.14)", borderRadius: 14, padding: "10px 6px" }}>
      <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20 }}>{value}</div>
      <div style={{ fontSize: 11.5, opacity: 0.85 }}>{label}</div>
    </div>
  );
}

function RenameCard({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [draft, setDraft] = useState(name);
  const clean = cleanName(draft);
  const changed = clean !== "" && clean !== name;

  return (
    <div style={CARD}>
      <SectionLabel>Your name</SectionLabel>
      <NameInput value={draft} onChange={setDraft} />
      {changed && (
        <button
          type="button"
          onClick={() => onRename(clean)}
          style={{ width: "100%", marginTop: 10, padding: "13px 0", border: "none", borderRadius: 14, background: "var(--fg-brand)", color: "#fff", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 15, cursor: "pointer" }}
        >
          Save name
        </button>
      )}
    </div>
  );
}

function SavedGearCard({
  savedGear,
  onOpenGear,
  onRemoveGear,
}: {
  savedGear: ChatRec[];
  onOpenGear: (rec: ChatRec) => void;
  onRemoveGear: (rec: ChatRec) => void;
}) {
  return (
    <div style={CARD}>
      <SectionLabel>Saved gear</SectionLabel>
      {savedGear.length === 0 && (
        <p style={{ fontSize: 13.5, color: "#5B6B7E", margin: 0, lineHeight: 1.4 }}>
          Tap ♡ Save on any gear pick and it shows up here.
        </p>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {savedGear.map((rec) => (
          <div key={`${rec.brand} ${rec.model}`} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => onOpenGear(rec)}
              style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, border: "none", background: "none", padding: 0, cursor: "pointer", textAlign: "left" }}
            >
              <GearTile id={rec.id} size={46} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: "#13263F" }}>
                  {rec.brand} {rec.model}
                </div>
                <div style={{ fontSize: 12.5, color: "#5B6B7E" }}>
                  {rec.category} · ${rec.price} · {rec.size}
                </div>
              </div>
            </button>
            <button
              type="button"
              aria-label={`Remove ${rec.brand} ${rec.model}`}
              onClick={() => onRemoveGear(rec)}
              style={{ border: "none", background: "#F1F4F8", borderRadius: 10, width: 34, height: 34, cursor: "pointer", color: "#5B6B7E", fontSize: 16 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
