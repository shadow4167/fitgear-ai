import type { Division, Position, Tier } from "@/types/fitgear";
import { Chip, ContinueButton, SectionLabel, StepHeader } from "./shared";

const TIERS: Tier[] = ["Beginner", "House League", "Travel", "AA", "AAA"];
// Labels and meanings follow USA Hockey: AAA is Tier I, AA is Tier II, "Travel" covers A and B teams.
const TIER_INFO: Record<Tier, { label: string; desc: string }> = {
  Beginner: { label: "Learn to Play", desc: "New to hockey or still learning to skate." },
  "House League": { label: "House / Rec", desc: "Local league, no tryouts, games at your home rink." },
  Travel: { label: "A / B Travel", desc: "Tryout team that travels to play other towns." },
  AA: { label: "AA (Tier II)", desc: "Competitive tryout team, plays for state titles." },
  AAA: { label: "AAA (Tier I)", desc: "Top level, plays for USA Hockey national titles." },
};
const POSITIONS: Position[] = ["Forward", "Defense", "Goalie"];
const DIVISIONS: Division[] = ["U10", "U12", "U14", "U16", "U18"];

interface Props {
  name: string;
  tier: Tier;
  position: Position;
  division: Division;
  onBack: () => void;
  onSelectTier: (t: Tier) => void;
  onSelectPosition: (p: Position) => void;
  onSelectDivision: (d: Division) => void;
  onContinue: () => void;
}

export default function LevelScreen({
  name,
  tier,
  position,
  division,
  onBack,
  onSelectTier,
  onSelectPosition,
  onSelectDivision,
  onContinue,
}: Props) {
  return (
    <div style={{ minHeight: "100%", display: "flex", flexDirection: "column", padding: "58px 20px 40px", boxSizing: "border-box", animation: "fgIn .3s ease" }}>
      <StepHeader onBack={onBack} step={1} label="Your level" />

      <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 26, letterSpacing: "-.5px", margin: "8px 0 6px" }}>
        What&rsquo;s your level{name && `, ${name}`}?
      </h2>
      <p style={{ fontSize: 14.5, color: "#5B6B7E", margin: "0 0 26px", lineHeight: 1.4 }}>
        We match gear protection and stiffness to how you actually play.
      </p>

      <SectionLabel>Tier</SectionLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 10 }}>
        {TIERS.map((t) => (
          <Chip key={t} label={TIER_INFO[t].label} selected={t === tier} onClick={() => onSelectTier(t)} />
        ))}
      </div>
      <p style={{ fontSize: 13.5, color: "#5B6B7E", margin: "0 0 24px", lineHeight: 1.4 }}>{TIER_INFO[tier].desc}</p>

      <SectionLabel>Position</SectionLabel>
      <div style={{ display: "flex", gap: 9, marginBottom: 24 }}>
        {POSITIONS.map((p) => (
          <Chip key={p} label={p} selected={p === position} onClick={() => onSelectPosition(p)} flex />
        ))}
      </div>

      <SectionLabel>Age division</SectionLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {DIVISIONS.map((d) => (
          <Chip key={d} label={d.slice(1) + "U"} selected={d === division} onClick={() => onSelectDivision(d)} />
        ))}
      </div>

      <div style={{ flex: 1 }} />
      <ContinueButton onClick={onContinue} />
    </div>
  );
}
