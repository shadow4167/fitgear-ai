import { catalog } from "./gear-data";
import type { ChatRec, GameWallet, PlayerPrefs } from "@/types/fitgear";

const WALLET_KEY = "fitgear:game-wallet";
const TUTORIAL_KEY = "fitgear:game-tutorial-seen";
const NAME_KEY = "fitgear:profile-name";
const PLAYER_KEY = "fitgear:player";
const SAVED_GEAR_KEY = "fitgear:saved-gear";
const STARTER_STICK_ID = catalog.stick.candidates[0].id;

export const DEFAULT_WALLET: GameWallet = {
  currency: 0,
  ownedStickIds: [STARTER_STICK_ID],
};

export function loadWallet(): GameWallet {
  if (typeof window === "undefined") return DEFAULT_WALLET;
  try {
    const raw = window.localStorage.getItem(WALLET_KEY);
    if (!raw) return DEFAULT_WALLET;
    const parsed = JSON.parse(raw) as GameWallet;
    if (typeof parsed.currency !== "number" || !Array.isArray(parsed.ownedStickIds)) return DEFAULT_WALLET;
    // Sticks saved under an older catalog may no longer exist.
    const owned = parsed.ownedStickIds.filter((id) => catalog.stick.candidates.some((c) => c.id === id));
    return {
      currency: parsed.currency,
      ownedStickIds: owned.includes(STARTER_STICK_ID) ? owned : [STARTER_STICK_ID, ...owned],
    };
  } catch {
    return DEFAULT_WALLET;
  }
}

export function saveWallet(wallet: GameWallet): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch {
    // storage unavailable (quota, private browsing) — silently skip persistence
  }
}

export function loadTutorialSeen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(TUTORIAL_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveTutorialSeen(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TUTORIAL_KEY, "1");
  } catch {
    // storage unavailable (quota, private browsing) — silently skip persistence
  }
}

// Kept in memory too, so the profile still works for the session when storage is blocked.
let profileName: string | null | undefined;
const profileListeners = new Set<() => void>();

export function subscribeProfileName(listener: () => void): () => void {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
}

export function loadProfileName(): string | null {
  if (profileName === undefined) {
    try {
      profileName = window.localStorage.getItem(NAME_KEY);
    } catch {
      profileName = null;
    }
  }
  return profileName;
}

export function saveProfileName(name: string | null): void {
  profileName = name;
  try {
    if (name === null) window.localStorage.removeItem(NAME_KEY);
    else window.localStorage.setItem(NAME_KEY, name);
  } catch {
    // storage unavailable (quota, private browsing) — the in-memory copy still applies
  }
  profileListeners.forEach((listener) => listener());
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (quota, private browsing) — silently skip persistence
  }
}

export function loadPlayer(): PlayerPrefs | null {
  const p = readJson<PlayerPrefs>(PLAYER_KEY);
  // Profiles saved before A and B were split still say "Travel".
  if (p && (p.tier as string) === "Travel") p.tier = "A";
  return p && typeof p.tier === "string" && typeof p.budget === "number" ? p : null;
}

export function savePlayer(prefs: PlayerPrefs | null): void {
  writeJson(PLAYER_KEY, prefs);
}

export function loadSavedGear(): ChatRec[] {
  const list = readJson<ChatRec[]>(SAVED_GEAR_KEY);
  return Array.isArray(list) ? list : [];
}

export function saveSavedGear(list: ChatRec[] | null): void {
  writeJson(SAVED_GEAR_KEY, list);
}

const PASSWORD_KEY = "fitgear:password-hash";

export function loadPasswordHash(): string | null {
  return readJson<string>(PASSWORD_KEY);
}

export function savePasswordHash(hash: string | null): void {
  writeJson(PASSWORD_KEY, hash);
}

const SIGNED_OUT_KEY = "fitgear:signed-out";

export function loadSignedOut(): boolean {
  return readJson<boolean>(SIGNED_OUT_KEY) === true;
}

export function saveSignedOut(signedOut: boolean): void {
  writeJson(SIGNED_OUT_KEY, signedOut ? true : null);
}
