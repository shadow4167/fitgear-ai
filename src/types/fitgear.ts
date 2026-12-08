export type Tier = "Beginner" | "House League" | "B" | "A" | "AA" | "AAA";
export type Position = "Forward" | "Defense" | "Goalie";
export type Division = "U10" | "U12" | "U14" | "U16" | "U18";
export type SizeClass = "Youth" | "Junior" | "Intermediate" | "Senior";
export type EquipId =
  | "helmet"
  | "skates"
  | "stick"
  | "gloves"
  | "shoulder"
  | "pants"
  | "elbow"
  | "shin";

export type Screen =
  | "home"
  | "level"
  | "type"
  | "budget"
  | "search"
  | "results"
  | "detail"
  | "chat"
  | "game"
  | "shop"
  | "profile";

export interface Equipment {
  id: EquipId;
  name: string;
  desc: string;
}

export interface StoreLink {
  name: string;
  url: string;
}

export interface GearCandidate {
  id: string;
  brand: string;
  model: string;
  specs: string[];
  tierFit: Tier[];
  year?: number;
  prices: Partial<Record<SizeClass, number>>;
}

export interface GearCatalogEntry {
  category: string;
  candidates: GearCandidate[];
}

export interface TopPick {
  brand: string;
  model: string;
  size: SizeClass;
  price: number;
  fit: string;
  why: string;
  specs: string[];
  stores: StoreLink[];
}

export interface AltPick {
  brand: string;
  model: string;
  size: SizeClass;
  price: number;
  fit: string;
  note: string;
  url: string;
}

export interface ResultEntry {
  category: string;
  low: number;
  avg: number;
  high: number;
  top: TopPick;
  alts: AltPick[];
}

export interface ChatRec {
  id: EquipId;
  category: string;
  brand: string;
  model: string;
  size: SizeClass;
  price: number;
}

export interface ChatSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  role: "guide" | "user";
  text: string;
  rec?: ChatRec;
  sources?: ChatSource[];
  searchHtml?: string;
}

export interface ChatReply {
  reply: string;
  rec?: ChatRec;
  sources?: ChatSource[];
  searchHtml?: string;
  tier?: Tier;
  position?: Position;
  division?: Division;
  budget?: number;
}

export interface GameTeam {
  id: string;
  name: string;
  jerseyColor: string;
  trimColor: string;
  crest: string;
}

export interface GamePlayer {
  name: string;
  number: number;
  ovr: number;
  teamId: string;
}

export interface PlayerPrefs {
  tier: Tier;
  position: Position;
  division: Division;
  budget: number;
}

export interface GameWallet {
  currency: number;
  ownedStickIds: string[];
}

export interface OnIceSkater {
  id: string;
  role: "teammate" | "defender";
  x: number;
  y: number;
}

export type PassOutcome = "success" | "intercepted";
