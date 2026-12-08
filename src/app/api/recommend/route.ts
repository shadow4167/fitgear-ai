import { GoogleGenAI, Type } from "@google/genai";
import { catalog } from "@/lib/gear-data";
import { isRateLimited } from "@/lib/rate-limit";
import { budgetCandidates, deterministicRecommendation, priceRange, toAltPick, toTopPick } from "@/lib/recommend";
import type { SizedCandidate } from "@/lib/recommend";
import type { Division, EquipId, Position, ResultEntry, Tier } from "@/types/fitgear";

export const maxDuration = 60;

const MODEL = "gemini-4-neon";
const AI_TIMEOUT_MS = 40_000;

interface RecommendBody {
  equip: EquipId;
  tier: Tier;
  position: Position;
  division: Division;
  budget: number;
}

interface RecommendModelOutput {
  topPickId: string;
  why: string;
  alternates: { id: string; note: string }[];
}

const TIERS: Tier[] = ["Beginner", "House League", "B", "A", "AA", "AAA"];
const POSITIONS: Position[] = ["Forward", "Defense", "Goalie"];
const DIVISIONS: Division[] = ["U10", "U12", "U14", "U16", "U18"];

function isValidBody(b: RecommendBody): boolean {
  return (
    Object.hasOwn(catalog, b.equip) &&
    TIERS.includes(b.tier) &&
    POSITIONS.includes(b.position) &&
    DIVISIONS.includes(b.division) &&
    typeof b.budget === "number" &&
    Number.isFinite(b.budget)
  );
}

function candidateLine({ candidate: c, size, price }: SizedCandidate): string {
  const year = c.year ? ` | ${c.year} model` : "";
  return `- id: ${c.id} | ${c.brand} ${c.model} | $${price} (${size}) | level: ${c.tierFit.join(", ")}${year} | specs: ${c.specs.join("; ")}`;
}

function buildPrompt(body: RecommendBody, candidates: SizedCandidate[]): string {
  const { equip, tier, position, division, budget } = body;
  const inBudget = candidates.some((s) => s.price <= budget);
  return `You are an expert hockey equipment fitter at a pro shop. A youth hockey player needs a ${catalog[equip].category.toLowerCase()}.
Player: ${tier} skill level, plays ${position}, age division ${division}, budget $${budget}.

Pick the single best product for this player from the candidates below, plus up to 3 alternates. Only ever use the "id" values given below — never invent a product, brand, or price. ${
    inBudget
      ? "Every candidate listed fits the budget."
      : "Nothing fits the budget, so these are the closest available — pick the best value and say honestly that it runs over budget."
  }

How to choose: match the product's level to the player's level (a level below the player's is fine only when the budget forces it — say so), use the specs (kick point, fit profile, weight, protection) to suit a ${position}, write age groups USA Hockey style ("12U", not "U12"), prefer the newer model when two are otherwise equal, prefer Bauer or CCM when they fit about as well as another brand (but pick another brand when it is clearly the better fit), and spend the budget only where it actually helps this player.

Candidates (each price is for the size this age division wears):
${candidates.map(candidateLine).join("\n")}

Write "why" as 1-2 sentences for the player/parent: concrete, naming the feature that matters for them, no hype. Write a short "note" (under 10 words) for each alternate saying how it differs from the top pick.`;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    topPickId: { type: Type.STRING },
    why: { type: Type.STRING },
    alternates: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ["id", "note"],
      },
    },
  },
  required: ["topPickId", "why", "alternates"],
};

export async function POST(req: Request) {
  const body = (await req.json()) as RecommendBody;
  if (!isValidBody(body)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const { equip, tier, position, division, budget } = body;
  const candidates = budgetCandidates(equip, tier, division, budget);
  if (isRateLimited(req)) {
    return Response.json(deterministicRecommendation(equip, tier, position, division, budget));
  }

  try {
    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildPrompt(body, candidates),
      config: {
        abortSignal: AbortSignal.timeout(AI_TIMEOUT_MS),
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const parsed = JSON.parse(response.text ?? "") as RecommendModelOutput;
    const top = candidates.find((s) => s.candidate.id === parsed.topPickId);
    if (!top) throw new Error("Model returned an unknown candidate id");

    const alts = parsed.alternates
      .map((a) => ({ sized: candidates.find((s) => s.candidate.id === a.id), note: a.note }))
      .filter((a): a is { sized: SizedCandidate; note: string } => !!a.sized && a.sized.candidate.id !== top.candidate.id)
      .slice(0, 3);

    const result: ResultEntry = {
      category: catalog[equip].category,
      ...priceRange(equip, division),
      top: toTopPick(equip, top, tier, position, parsed.why),
      alts: alts.map((a) => toAltPick(equip, a.sized, a.note)),
    };

    return Response.json(result);
  } catch (err) {
    console.error("[api/recommend] Gemini call failed, using deterministic fallback:", err);
    return Response.json(deterministicRecommendation(equip, tier, position, division, budget));
  }
}
