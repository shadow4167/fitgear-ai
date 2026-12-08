import { catalog, equipment, stores } from "./gear-data";
import type {
  AltPick,
  ChatRec,
  Division,
  EquipId,
  GearCandidate,
  Position,
  ResultEntry,
  SizeClass,
  StoreLink,
  Tier,
  TopPick,
} from "@/types/fitgear";

export interface SizedCandidate {
  candidate: GearCandidate;
  size: SizeClass;
  price: number;
}

// Listed in order of preference: the first size a product is sold in wins.
const DIVISION_SIZES: Record<Division, SizeClass[]> = {
  U10: ["Junior", "Youth"],
  U12: ["Junior"],
  U14: ["Intermediate", "Junior", "Senior"],
  U16: ["Senior", "Intermediate"],
  U18: ["Senior"],
};

export function sizeFor(candidate: GearCandidate, division: Division): SizeClass | undefined {
  return DIVISION_SIZES[division].find((size) => candidate.prices[size] !== undefined);
}

export function sizedCandidates(equip: EquipId, division: Division): SizedCandidate[] {
  return catalog[equip].candidates.flatMap((candidate) => {
    const size = sizeFor(candidate, division);
    return size ? [{ candidate, size, price: candidate.prices[size]! }] : [];
  });
}

export function eligibleCandidates(equip: EquipId, tier: Tier, division: Division): SizedCandidate[] {
  const sized = sizedCandidates(equip, division);
  const fitting = sized.filter((s) => s.candidate.tierFit.includes(tier));
  return fitting.length ? fitting : sized;
}

// Stays inside the budget when it can: first at the player's level, then at any level.
export function budgetCandidates(equip: EquipId, tier: Tier, division: Division, budget: number): SizedCandidate[] {
  const fitting = eligibleCandidates(equip, tier, division);
  const fittingInBudget = fitting.filter((s) => s.price <= budget);
  if (fittingInBudget.length) return fittingInBudget;
  const anyInBudget = sizedCandidates(equip, division).filter((s) => s.price <= budget);
  return anyInBudget.length ? anyInBudget : fitting;
}

export function priceRange(equip: EquipId, division: Division): { low: number; avg: number; high: number } {
  const prices = sizedCandidates(equip, division).map((s) => s.price);
  const total = prices.reduce((a, b) => a + b, 0);
  return { low: Math.min(...prices), avg: Math.round(total / prices.length), high: Math.max(...prices) };
}

export function listPrice(candidate: GearCandidate): number {
  return Math.max(...Object.values(candidate.prices));
}

// Helmets are sold as S/M/L rather than Junior/Senior, so only "Youth" means anything there.
export function sizeLabel(equip: EquipId, size: SizeClass): string {
  return equip !== "helmet" || size === "Youth" ? size : "";
}

export function storeLinks(equip: EquipId, candidate: GearCandidate, size: SizeClass): StoreLink[] {
  const words = [candidate.brand, candidate.model, sizeLabel(equip, size), catalog[equip].category];
  const query = encodeURIComponent(words.filter(Boolean).join(" "));
  return stores.map((store) => ({ name: store.name, url: store.searchUrl + query }));
}

export function toTopPick(equip: EquipId, sized: SizedCandidate, tier: Tier, position: Position, why: string): TopPick {
  const { candidate, size, price } = sized;
  return {
    brand: candidate.brand,
    model: candidate.model,
    size,
    price,
    fit: `Matched to your ${tier} ${position} answers`,
    why,
    specs: candidate.specs,
    stores: storeLinks(equip, candidate, size),
  };
}

export function toAltPick(equip: EquipId, sized: SizedCandidate, note: string): AltPick {
  const { candidate, size, price } = sized;
  return {
    brand: candidate.brand,
    model: candidate.model,
    size,
    price,
    fit: candidate.tierFit.join("–"),
    note,
    url: storeLinks(equip, candidate, size)[0].url,
  };
}

export function toChatRec(equip: EquipId, sized: SizedCandidate): ChatRec {
  const { candidate, size, price } = sized;
  return { id: equip, category: catalog[equip].category, brand: candidate.brand, model: candidate.model, size, price };
}

export function deterministicRecommendation(
  equip: EquipId,
  tier: Tier,
  position: Position,
  division: Division,
  budget: number,
): ResultEntry {
  const pool = budgetCandidates(equip, tier, division, budget);
  const inBudget = pool.some((s) => s.price <= budget);
  const top = pool.reduce((a, b) => ((inBudget ? b.price > a.price : b.price < a.price) ? b : a));

  const alts = pool
    .filter((s) => s.candidate.id !== top.candidate.id)
    .sort((a, b) => Math.abs(a.price - budget) - Math.abs(b.price - budget))
    .slice(0, 3)
    .map((s) => toAltPick(equip, s, `${s.candidate.tierFit.join("–")} fit`));

  const why = !inBudget
    ? `The most affordable ${tier.toLowerCase()}-level option we carry, though it still runs above your $${budget} budget.`
    : top.candidate.tierFit.includes(tier)
      ? `A solid ${tier.toLowerCase()} fit that lines up with your budget.`
      : `The closest match we carry inside your $${budget} budget — a step below ${tier} level.`;

  return {
    category: catalog[equip].category,
    ...priceRange(equip, division),
    top: toTopPick(equip, top, tier, position, why),
    alts,
  };
}

const TIER_WORDS: [RegExp, Tier][] = [
  [/\bhouse\s*league\b/i, "House League"],
  [/\btravel\b/i, "A"],
  [/\bsingle[\s-]*a\b/i, "A"],
  [/\bb[\s-]*(?:team|level|hockey)\b/i, "B"],
  [/\baaa\b/i, "AAA"],
  [/\baa\b/i, "AA"],
  [/\bbeginner\b/i, "Beginner"],
];

export function extractStatedTier(message: string): Tier | undefined {
  if (!/\bi\b/i.test(message)) return undefined;
  for (const [re, tier] of TIER_WORDS) {
    if (re.test(message)) return tier;
  }
  return undefined;
}

export function extractStatedPosition(message: string): Position | undefined {
  const m = message.match(/\bi\b[^.!?]{0,25}\b(forward|defense|goalie)\b/i);
  if (!m) return undefined;
  const word = m[1].toLowerCase();
  if (word === "forward") return "Forward";
  if (word === "defense") return "Defense";
  return "Goalie";
}

export function extractStatedBudget(message: string): number | undefined {
  const m =
    message.match(/budget[^\d]{0,15}\$?\s*(\d{2,5})/i) ?? message.match(/\$\s*(\d{2,5})[^\d]{0,15}budget/i);
  if (!m) return undefined;
  const value = Number(m[1]);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

const SKILL_TIPS: [RegExp, string][] = [
  [
    /defend|defense(?!man)|backcheck|gap control/i,
    "For better defending: keep a tight gap (about a stick-length away), stay between your check and the net, angle opponents toward the boards instead of the middle, and use your stick to poke-check rather than diving in.",
  ],
  [
    /shoot|shot|snipe|wrist shot|slap shot/i,
    "For a better shot: keep the puck slightly forward in your stance, shift your weight from back foot to front foot as you release, and follow through toward your target.",
  ],
  [
    /skat(e|ing)|stride|edge work/i,
    "For skating: focus on full leg extension every stride, keep your knees bent low, and practice crossovers to build the edge control you need for quick turns.",
  ],
  [
    /pass(ing)?|breakout/i,
    "For passing: lead your teammate into open ice instead of right at them, keep the pass flat and firm, and look up before you release.",
  ],
  [
    /stickhandl|puck control|dangle/i,
    "For stickhandling: keep the puck close with soft hands, practice with your head up, and work on quick lateral moves to protect it from checks.",
  ],
  [
    /goal(ie|tend)|\bsave\b/i,
    "For goaltending: stay square to the puck, keep your glove up and ready, and track the puck all the way into your body or pads instead of reaching.",
  ],
];

function hasWord(lc: string, term: string): boolean {
  return new RegExp(`\\b${term}s?\\b`).test(lc);
}

function detectEquipId(lc: string): EquipId | null {
  for (const e of equipment) {
    if (hasWord(lc, e.name.toLowerCase()) || hasWord(lc, e.id)) return e.id;
  }
  if (hasWord(lc, "skate")) return "skates";
  return null;
}

const SUPERLATIVE_EXPENSIVE = /most expensive|priciest|top[\s-]of[\s-]the[\s-]line|best money can buy|best possible|best.{0,10}\bever\b/i;
const SUPERLATIVE_CHEAPEST = /cheapest|least expensive|lowest price/i;

export function deterministicChatReply(
  message: string,
  tier: Tier,
  position: Position,
  division: Division,
  budget: number,
): { reply: string; rec?: ChatRec; tier?: Tier; position?: Position; budget?: number } {
  const lc = message.toLowerCase();
  const statedTier = extractStatedTier(message);
  const statedPosition = extractStatedPosition(message);
  const statedBudget = extractStatedBudget(message);
  const effectiveTier = statedTier ?? tier;
  const effectivePosition = statedPosition ?? position;
  const effectiveBudget = statedBudget ?? budget;

  const id = detectEquipId(lc);
  if (!id) {
    if (statedTier || statedPosition || statedBudget) {
      return {
        reply: "Got it, updated. What gear are you looking for next?",
        tier: statedTier,
        position: statedPosition,
        budget: statedBudget,
      };
    }
    const tip = SKILL_TIPS.find(([re]) => re.test(lc));
    if (tip) {
      return { reply: `${tip[1]} Want gear picks to go with that? Just tell me the piece of gear, your level, and your budget.` };
    }
    return {
      reply:
        'I can help most with picking gear (helmet, skates, stick…), or with general hockey questions and training tips. Tell me what you need, your level, and your budget, and I\'ll find the best-fit model and where to buy it. Or tap "Find my gear" for the guided version.',
    };
  }

  if (SUPERLATIVE_EXPENSIVE.test(lc) || SUPERLATIVE_CHEAPEST.test(lc)) {
    const wantExpensive = SUPERLATIVE_EXPENSIVE.test(lc);
    const pick = sizedCandidates(id, division).reduce((a, b) => ((wantExpensive ? b.price > a.price : b.price < a.price) ? b : a));
    return {
      reply: `The ${wantExpensive ? "most premium" : "most affordable"} ${catalog[id].category.toLowerCase()} in our catalog is the ${pick.candidate.brand} ${pick.candidate.model} at $${pick.price}.`,
      rec: toChatRec(id, pick),
      tier: statedTier,
      position: statedPosition,
      budget: statedBudget,
    };
  }

  const rec = deterministicRecommendation(id, effectiveTier, effectivePosition, division, effectiveBudget);
  return {
    reply: `For ${effectiveTier} ${effectivePosition.toLowerCase()} at your budget, I'd go with the ${rec.top.brand} ${rec.top.model}. ${rec.top.why}`,
    rec: { id, category: rec.category, brand: rec.top.brand, model: rec.top.model, size: rec.top.size, price: rec.top.price },
    tier: statedTier,
    position: statedPosition,
    budget: statedBudget,
  };
}

const MATH_WORDS: [RegExp, string][] = [
  [/divided by/gi, "/"],
  [/multiplied by/gi, "*"],
  [/\btimes\b/gi, "*"],
  [/\bplus\b/gi, "+"],
  [/\bminus\b/gi, "-"],
];

const MATH_CUE_WORDS = /divided by|multiplied by|\btimes\b|\bplus\b|\bminus\b|what('?s| is)|calculate|compute|\bequals?\b|how much is/i;

function normalizeMathWords(input: string): string {
  let out = input;
  for (const [pattern, replacement] of MATH_WORDS) out = out.replace(pattern, replacement);
  return out;
}

function parseArithmetic(expr: string): number {
  let i = 0;
  const peek = () => expr[i];
  function number(): number {
    const start = i;
    if (expr[i] === "-") i++;
    while (i < expr.length && /[\d.]/.test(expr[i])) i++;
    if (i === start || (i === start + 1 && expr[start] === "-")) throw new Error("bad number");
    return Number(expr.slice(start, i));
  }
  function factor(): number {
    if (peek() === "(") {
      i++;
      const v = addSub();
      if (peek() !== ")") throw new Error("expected )");
      i++;
      return v;
    }
    return number();
  }
  function mulDiv(): number {
    let v = factor();
    while (peek() === "*" || peek() === "/") {
      const op = expr[i++];
      const rhs = factor();
      v = op === "*" ? v * rhs : v / rhs;
    }
    return v;
  }
  function addSub(): number {
    let v = mulDiv();
    while (peek() === "+" || peek() === "-") {
      const op = expr[i++];
      const rhs = mulDiv();
      v = op === "+" ? v + rhs : v - rhs;
    }
    return v;
  }
  const result = addSub();
  if (i !== expr.length) throw new Error("trailing input");
  return result;
}

export function evaluateArithmetic(message: string): { expression: string; value: number } | null {
  const lc = message.toLowerCase();
  const percentMatch = lc.match(/(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)/);
  if (percentMatch) {
    const x = Number(percentMatch[1]);
    const y = Number(percentMatch[2]);
    const value = (x / 100) * y;
    return Number.isFinite(value) ? { expression: `${x}% of ${y}`, value } : null;
  }

  const normalized = normalizeMathWords(lc);
  const candidates = (normalized.match(/[-+*/().\d\s]+/g) ?? [])
    .map((c) => c.trim())
    .filter((c) => /\d/.test(c) && /[-+*/]/.test(c))
    .sort((a, b) => b.length - a.length);
  const best = candidates[0];
  if (!best) return null;

  // A bare, unspaced hyphen between two numbers (e.g. "2-1") reads as a score in a
  // hockey app, not subtraction — only trust it as math with a clearer signal.
  const hasUnambiguousOperator = /[*/+]/.test(best) || /[()]/.test(best);
  const hasSpacedMinus = /-\s+\d|\d\s+-/.test(best);
  const hasMathCue = MATH_CUE_WORDS.test(message);
  if (!hasUnambiguousOperator && !hasSpacedMinus && !hasMathCue) return null;

  const expr = best.replace(/\s+/g, "");
  if (!/^[-+*/().\d]+$/.test(expr)) return null;

  try {
    const value = parseArithmetic(expr);
    return Number.isFinite(value) ? { expression: best, value } : null;
  } catch {
    return null;
  }
}

export function isLikelyPureMath(message: string): boolean {
  const stripped = message
    .toLowerCase()
    .replace(/divided by|multiplied by|\btimes\b|\bplus\b|\bminus\b|percent|%|\bof\b/g, "")
    .replace(/what('?s| is)|calculate|compute|equals?|please|can you|tell me/g, "")
    .replace(/[-+*/().\d\s?.,!]/g, "");
  return stripped.length === 0;
}

export function formatMathAnswer(math: { expression: string; value: number }): string {
  const rounded = Math.round(math.value * 10000) / 10000;
  const display = Number.isInteger(rounded) ? rounded.toString() : rounded.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  const readableExpr = math.expression.replace(/\*/g, "×").replace(/\//g, "÷");
  return `${readableExpr} = ${display}`;
}
