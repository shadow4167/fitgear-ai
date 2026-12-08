import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import { catalog, equipment } from "@/lib/gear-data";
import { isRateLimited } from "@/lib/rate-limit";
import {
  deterministicChatReply,
  evaluateArithmetic,
  formatMathAnswer,
  isLikelyPureMath,
  sizeFor,
  toChatRec,
} from "@/lib/recommend";
import type {
  ChatMessage,
  ChatRec,
  ChatReply,
  ChatSource,
  Division,
  EquipId,
  GearCandidate,
  Position,
  SizeClass,
  Tier,
} from "@/types/fitgear";

export const maxDuration = 60;

const MODEL = "gemini-4-neon";
const AI_TIMEOUT_MS = 45_000;

const TIERS: Tier[] = ["Beginner", "House League", "B", "A", "AA", "AAA"];
const POSITIONS: Position[] = ["Forward", "Defense", "Goalie"];
const DIVISIONS: Division[] = ["U10", "U12", "U14", "U16", "U18"];
const SIZES: SizeClass[] = ["Youth", "Junior", "Intermediate", "Senior"];

interface ChatBody {
  message: string;
  history: ChatMessage[];
  tier: Tier;
  position: Position;
  division: Division;
  budget: number;
}

interface ChatModelOutput {
  reply: string;
  equipId?: string;
  candidateId?: string;
  size?: string;
  tier?: string;
  position?: string;
  division?: string;
  budget?: number;
}

interface FoundCandidate {
  equipId: EquipId;
  candidate: GearCandidate;
}

function findCandidateById(equipId: string, candidateId: string): FoundCandidate | undefined {
  const entry = equipment.find((e) => e.id === equipId);
  const candidate = entry && catalog[entry.id].candidates.find((c) => c.id === candidateId);
  return entry && candidate ? { equipId: entry.id, candidate } : undefined;
}

// Backstop for when the model names a real catalog product in its reply text
// but forgets to set equipId/candidateId — resolve the product from the text itself.
// Protective lines reuse one family name across categories, so plain substring
// matching can pick the wrong category — bias toward whichever category's name
// is also mentioned in the conversation.
function findCandidateByText(reply: string, message: string): FoundCandidate | undefined {
  const lc = reply.toLowerCase();
  const hint = `${message} ${reply}`.toLowerCase();
  let best: (FoundCandidate & { score: number }) | undefined;
  for (const e of equipment) {
    const categoryMentioned = hint.includes(e.name.toLowerCase()) || hint.includes(e.id);
    for (const candidate of catalog[e.id].candidates) {
      const name = `${candidate.brand} ${candidate.model}`.toLowerCase();
      if (!lc.includes(name)) continue;
      const score = name.length + (categoryMentioned ? 1000 : 0);
      if (!best || score > best.score) {
        best = { equipId: e.id, candidate, score };
      }
    }
  }
  return best;
}

function resolveRec(parsed: ChatModelOutput, message: string, division: Division): ChatRec | undefined {
  const found =
    (parsed.equipId && parsed.candidateId ? findCandidateById(parsed.equipId, parsed.candidateId) : undefined) ??
    findCandidateByText(parsed.reply, message);
  if (!found) return undefined;
  const { equipId, candidate } = found;
  const stated = SIZES.find((s) => s === parsed.size && candidate.prices[s] !== undefined);
  const size = stated ?? sizeFor(candidate, division) ?? SIZES.find((s) => candidate.prices[s] !== undefined)!;
  return toChatRec(equipId, { candidate, size, price: candidate.prices[size]! });
}

function catalogListing(): string {
  return equipment
    .flatMap((e) =>
      catalog[e.id].candidates.map((c) => {
        const prices = SIZES.filter((s) => c.prices[s] !== undefined).map((s) => `${s} $${c.prices[s]}`);
        const year = c.year ? ` | ${c.year}` : "";
        return `- ${e.id} | ${c.id} | ${c.brand} ${c.model} | ${prices.join(", ")} | ${c.tierFit.join("/")}${year} | ${c.specs.join("; ")}`;
      }),
    )
    .join("\n");
}

// Everything that never changes between requests lives here, first in the prompt, so Gemini can cache it.
const SYSTEM_PROMPT = `You are the FitGear Coach inside the FitGear AI app: a sharp, friendly hockey-shop pro who helps youth hockey players and their parents choose gear. You also answer general hockey questions (rules, positions, skills, training, sizing, gear care) and reasonable off-topic questions.

HOW TO ANSWER
- Talk like a knowledgeable teammate: direct and specific. Keep it short — normally 1-4 sentences and under about 70 words, even after a web search; go longer only if the player asks for more detail. Never talk down to the player.
- Recommend like a fitter, not a salesperson. Match the player's level, age division and size, position, budget, and exactly what they asked for. "Lightweight" means the lightest options (use the weights in the specs). A brand request is binding: if they ask for a Bauer, recommend a Bauer.
- Age and size: U10 wears Junior (small players Youth), U12 wears Junior, U14 wears Intermediate (or Junior), U16 wears Senior (or Intermediate), U18 wears Senior. "12U" means U12, and so on. A junior stick for a 12U player is usually around 40-50 flex.
- Prefer the current model (newest year) over an older one when they are otherwise equal.
- Never invent a product, spec or price. If you are not sure, say so.

CATALOG RULES
- The catalog at the end is our verified list of real products with typical new prices by size. When you recommend something to buy, pick it from the catalog and quote the price for the player's size.
- Budget: never recommend a catalog product priced above the player's budget if anything in that category fits the budget. If nothing fits, pick the cheapest one and say clearly that it is over budget.
- When you write an age group in your reply, use the USA Hockey style "12U" (not "U12"), and the same for 10U, 14U, 16U and 18U.
- Brand preference: when a Bauer or CCM product fits the player about as well as another brand's (level, size, budget, specs), recommend the Bauer or CCM one. Still recommend another brand when it is clearly the better fit.
- Whenever your reply names a specific catalog product, set equipId and candidateId to that product's ids and set size to the size you quoted. If you name several, use the one you recommend most. Leave them unset only when the reply names no catalog product.

WEB SEARCH
- You can use Google Search. Use it when the catalog cannot answer: brand-new releases, what is popular or trending with players right now, what reviewers are saying, a product that is not in the catalog, or hockey news. Do not search for things the catalog already answers.
- If the web turns up a product that is not in our catalog, you may talk about it — say it is not in our catalog yet and that the price is what you found online — and leave equipId and candidateId unset for it.

PLAYER'S NAME
- The app hides the player's name from you. To address them by name, write the literal token {name} and the app swaps the real name in. Use it sparingly: at most once in a reply, and not in every reply.

PROFILE UPDATES
- If the player states a new skill level, position, age or age division, or budget in their latest message, set the matching field so the app remembers it. tier must be exactly one of Beginner, House League, B, A, AA, AAA (USA Hockey levels: B and A are travel tryout teams, A above B; AA is Tier II; AAA is Tier I; a player who just says "travel" is A). position must be exactly one of Forward, Defense, Goalie. division must be exactly one of U10, U12, U14, U16, U18 (from an age: 10 and under is U10, 11-12 is U12, 13-14 is U14, 15-16 is U16, 17-18 is U18). Leave a field unset if they did not just state a change to it.

CATALOG (equipId | candidateId | product | typical price by size | levels it suits | model year | specs)
${catalogListing()}`;

const RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    equipId: { type: "string" },
    candidateId: { type: "string" },
    size: { type: "string" },
    tier: { type: "string" },
    position: { type: "string" },
    division: { type: "string" },
    budget: { type: "number" },
  },
  required: ["reply"],
};

function parseModelJson(text: string): ChatModelOutput {
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as ChatModelOutput;
}

function webGrounding(response: GenerateContentResponse): { sources?: ChatSource[]; searchHtml?: string } {
  const meta = response.candidates?.[0]?.groundingMetadata;
  const sources: ChatSource[] = [];
  for (const chunk of meta?.groundingChunks ?? []) {
    const { uri, title } = chunk.web ?? {};
    if (uri && title && !sources.some((s) => s.title === title)) sources.push({ title, url: uri });
  }
  return {
    sources: sources.length ? sources.slice(0, 3) : undefined,
    searchHtml: meta?.searchEntryPoint?.renderedContent,
  };
}

const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY = 20;

export async function POST(req: Request) {
  const body = (await req.json()) as ChatBody;
  const { message, tier, position, budget } = body;
  if (typeof message !== "string" || message.length > MAX_MESSAGE_CHARS || !Array.isArray(body.history)) {
    return Response.json({ error: "Invalid message" }, { status: 400 });
  }
  // App sessions opened before divisions were added to chat don't send one.
  const division = DIVISIONS.find((d) => d === body.division) ?? "U14";
  // Caps the prompt size so oversized requests can't run up the AI bill.
  const history = body.history.slice(-MAX_HISTORY).map((m) => ({ ...m, text: String(m.text).slice(0, MAX_MESSAGE_CHARS) }));

  const math = evaluateArithmetic(message);
  if (math && isLikelyPureMath(message)) {
    return Response.json({ reply: formatMathAnswer(math) });
  }
  if (isRateLimited(req)) {
    return Response.json(deterministicChatReply(message, tier, position, division, budget));
  }

  const mathHint = math
    ? `\n\nExact computed result to use if a calculation is relevant: ${formatMathAnswer(math)}. State this exact number verbatim — do not recompute it yourself.`
    : "";

  try {
    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Player context: ${tier} skill level, plays ${position}, age division ${division}, budget $${budget}.

Conversation so far:
${history.map((m) => `${m.role === "user" ? "Player" : "Coach"}: ${m.text}`).join("\n") || "(none yet)"}

Player just said: "${message}"${mathHint}`,
      config: {
        abortSignal: AbortSignal.timeout(AI_TIMEOUT_MS),
        // The model's default (medium) thinking pushed web-search answers past 45 seconds.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
      },
    });

    const parsed = parseModelJson(response.text ?? "");
    const updatedDivision = DIVISIONS.find((d) => d === parsed.division);
    const reply: ChatReply = {
      reply: parsed.reply,
      rec: resolveRec(parsed, message, updatedDivision ?? division),
      ...webGrounding(response),
      tier: TIERS.find((t) => t === parsed.tier),
      position: POSITIONS.find((p) => p === parsed.position),
      division: updatedDivision,
      budget: typeof parsed.budget === "number" && Number.isFinite(parsed.budget) && parsed.budget > 0 ? parsed.budget : undefined,
    };
    return Response.json(reply);
  } catch (err) {
    console.error("[api/chat] Gemini call failed, using deterministic fallback:", err);
    return Response.json(deterministicChatReply(message, tier, position, division, budget));
  }
}
