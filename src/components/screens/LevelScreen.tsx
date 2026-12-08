import type { Division, Position, Tier } from "@/types/fitgear";
import { ContinueButton, PlayerFields, StepHeader } from "./shared";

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

export default function LevelScreen({ name, onBack, onContinue, ...fields }: Props) {
  return (
    <div style={{ minHeight: "100%", display: "flex", flexDirection: "column", padding: "58px 20px 40px", boxSizing: "border-box", animation: "fgIn .3s ease" }}>
      <StepHeader onBack={onBack} step={1} label="Your level" />

      <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 26, letterSpacing: "-.5px", margin: "8px 0 6px" }}>
        What&rsquo;s your level{name && `, ${name}`}?
      </h2>
      <p style={{ fontSize: 14.5, color: "#5B6B7E", margin: "0 0 26px", lineHeight: 1.4 }}>
        We match gear protection and stiffness to how you actually play.
      </p>

      <PlayerFields {...fields} />

      <div style={{ flex: 1, minHeight: 24 }} />
      <ContinueButton onClick={onContinue} />
    </div>
  );
}
