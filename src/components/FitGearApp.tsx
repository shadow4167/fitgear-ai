"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./AppShell.module.css";
import { catalog, equipment, giftGuide, searchSources } from "@/lib/gear-data";
import { deterministicChatReply, deterministicRecommendation, priceRange, sizeFor, toTopPick } from "@/lib/recommend";
import {
  DEFAULT_WALLET,
  loadPasswordHash,
  loadSignedOut,
  loadPlayer,
  loadProfileName,
  loadSavedGear,
  loadWallet,
  savePasswordHash,
  saveSignedOut,
  savePlayer,
  saveProfileName,
  saveSavedGear,
  saveWallet,
  subscribeProfileName,
} from "@/lib/game-storage";
import { GAME_TEAMS } from "@/lib/game-teams";
import type {
  ChatMessage,
  ChatRec,
  ChatReply,
  Division,
  EquipId,
  GameWallet,
  PlayerPrefs,
  Position,
  ResultEntry,
  Screen,
  Tier,
} from "@/types/fitgear";
import BottomNav from "./BottomNav";
import { Snowfall } from "./Holiday";
import { playJingle, playJingleBellsTune } from "@/lib/holiday-sound";
import WelcomeScreen from "./screens/WelcomeScreen";
import HomeScreen from "./screens/HomeScreen";
import LevelScreen from "./screens/LevelScreen";
import TypeScreen from "./screens/TypeScreen";
import BudgetScreen from "./screens/BudgetScreen";
import SearchScreen from "./screens/SearchScreen";
import ResultsScreen from "./screens/ResultsScreen";
import DetailScreen from "./screens/DetailScreen";
import ChatScreen from "./screens/ChatScreen";
import GameScreen from "./screens/GameScreen";
import ShopScreen from "./screens/ShopScreen";
import ProfileScreen from "./screens/ProfileScreen";
import GreetingScreen from "./screens/GreetingScreen";

const BMIN = 50;
const BMAX = 1500;

// "{name}" is swapped for the profile name on screen only, so the name never reaches the AI.
const GREETING =
  "Hey {name}! I'm your FitGear coach — like a hockey-shop pro in your pocket. Tell me your level, what you need, and your budget, and I'll point you to the right gear.";

export default function FitGearApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [tier, setTier] = useState<Tier>("AAA");
  const [position, setPosition] = useState<Position>("Defense");
  const [division, setDivision] = useState<Division>("U14");
  const [equip, setEquip] = useState<EquipId>("helmet");
  const [budget, setBudget] = useState(250);
  const [searchStep, setSearchStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "guide", text: GREETING },
  ]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState<{
    res: ResultEntry;
    tier: Tier;
    position: Position;
    division: Division;
    budget: number;
  } | null>(null);
  const [chatResult, setChatResult] = useState<ResultEntry | null>(null);
  const [skipTypeStep, setSkipTypeStep] = useState(false);
  const [detailBack, setDetailBack] = useState<Screen>("results");
  const [wallet, setWallet] = useState<GameWallet>(() => loadWallet());
  const [gameStickId, setGameStickId] = useState(
    () => wallet.ownedStickIds[0] ?? catalog.stick.candidates[0].id,
  );
  const [gameTeamId, setGameTeamId] = useState(GAME_TEAMS[0].id);
  const [gameScore, setGameScore] = useState(0);
  const [gameShots, setGameShots] = useState(0);

  useEffect(() => {
    saveWallet(wallet);
  }, [wallet]);

  // Server snapshot is "unknown" because localStorage doesn't exist during the prerender.
  const storedName = useSyncExternalStore<string | null | undefined>(subscribeProfileName, loadProfileName, () => undefined);
  const showWelcome = storedName === null;
  const name = storedName ?? "";

  // Read after hydration (storedName leaves undefined) so the server render and first client render match.
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [savedGear, setSavedGear] = useState<ChatRec[]>([]);
  const [passwordHash, setPasswordHash] = useState<string | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const [justSignedUp, setJustSignedUp] = useState(false);
  // Nothing but the sign-up or welcome screen shows until the player has been greeted, even before storage is read.
  const gated = !greeted;
  if (!profileLoaded && storedName !== undefined) {
    setProfileLoaded(true);
    setPasswordHash(loadPasswordHash());
    setSignedOut(loadSignedOut());
    const prefs = loadPlayer();
    if (prefs) applyPrefs(prefs);
    setSavedGear(loadSavedGear());
  }

  useEffect(() => {
    if (profileLoaded && storedName) savePlayer({ tier, position, division, budget });
  }, [profileLoaded, storedName, tier, position, division, budget]);

  function deleteProfile() {
    saveProfileName(null);
    savePlayer(null);
    savePasswordHash(null);
    setPasswordHash(null);
    saveSignedOut(false);
    setSignedOut(false);
    updateSavedGear([]);
    setWallet(DEFAULT_WALLET);
    setGreeted(false);
    go("home");
  }

  function signUp(newName: string, prefs: PlayerPrefs, hash: string) {
    // A logged-out profile on this phone is replaced, so its gear and coins don't carry over.
    if (storedName) {
      updateSavedGear([]);
      setWallet(DEFAULT_WALLET);
    }
    applyPrefs(prefs);
    savePasswordHash(hash);
    setPasswordHash(hash);
    saveSignedOut(false);
    setSignedOut(false);
    setJustSignedUp(true);
    saveProfileName(newName);
  }

  function logIn(enteredName: string, hash: string): boolean {
    if (!storedName || enteredName.toLowerCase() !== storedName.toLowerCase()) return false;
    // Profiles made before passwords existed take whatever password is entered first.
    if (passwordHash !== null && hash !== passwordHash) return false;
    savePasswordHash(hash);
    setPasswordHash(hash);
    saveSignedOut(false);
    setSignedOut(false);
    return true;
  }

  function logOut() {
    saveSignedOut(true);
    setSignedOut(true);
    setGreeted(false);
    setMessages([{ role: "guide", text: GREETING }]);
    setSearch(null);
    go("home");
  }

  function applyPrefs(prefs: PlayerPrefs) {
    setTier(prefs.tier);
    setPosition(prefs.position);
    setDivision(prefs.division);
    setBudget(prefs.budget);
  }

  function updateSavedGear(list: ChatRec[]) {
    setSavedGear(list);
    saveSavedGear(list);
  }

  function isSameGear(a: ChatRec, b: ChatRec) {
    return a.brand === b.brand && a.model === b.model && a.size === b.size;
  }

  function detailProps(res: ResultEntry) {
    const top = res.top;
    const rec: ChatRec = {
      id: equipment.find((e) => e.name === res.category)?.id ?? equip,
      category: res.category,
      brand: top.brand,
      model: top.model,
      size: top.size,
      price: top.price,
    };
    const saved = savedGear.some((g) => isSameGear(g, rec));
    return {
      saved,
      onToggleSave: () => {
        if (!saved) playJingle();
        updateSavedGear(saved ? savedGear.filter((g) => !isSameGear(g, rec)) : [rec, ...savedGear]);
      },
    };
  }

  const scrollRef = useRef<HTMLDivElement>(null);
  const searchTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearInterval(searchTimer.current);
    };
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (!el) return;
      el.scrollTop = screen === "chat" ? el.scrollHeight : 0;
    });
    return () => cancelAnimationFrame(raf);
  }, [screen, messages.length, typing]);

  function go(next: Screen) {
    setScreen(next);
  }

  function startSearch() {
    go("search");
    setSearchStep(0);
    if (searchTimer.current) clearInterval(searchTimer.current);

    let timerDone = false;
    let fetchedResult: ResultEntry | null = null;
    let step = 0;

    function maybeFinish() {
      if (!timerDone || !fetchedResult) return;
      setSearch({ res: fetchedResult, tier, position, division, budget });
      setTimeout(() => go("results"), 350);
    }

    searchTimer.current = setInterval(() => {
      step += 1;
      if (step > searchSources.length) {
        if (searchTimer.current) clearInterval(searchTimer.current);
        timerDone = true;
        maybeFinish();
        return;
      }
      setSearchStep(step);
    }, 460);

    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ equip, tier, position, division, budget }),
    })
      .then((r) => {
        if (!r.ok) throw new Error("recommend request failed");
        return r.json() as Promise<ResultEntry>;
      })
      .then((data) => {
        fetchedResult = data;
        maybeFinish();
      })
      .catch(() => {
        fetchedResult = deterministicRecommendation(equip, tier, position, division, budget);
        maybeFinish();
      });
  }

  function sendChat(text?: string) {
    if (typing) return;
    const t = (text ?? draft).trim();
    if (!t) return;
    const history = messages.map(({ role, text }) => ({ role, text }));
    setMessages((m) => [...m, { role: "user", text: t }]);
    setDraft("");
    setTyping(true);

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: t, history, tier, position, division, budget }),
    })
      .then((r) => {
        if (!r.ok) throw new Error("chat request failed");
        return r.json() as Promise<ChatReply>;
      })
      .then(applyChatReply)
      .catch(() => applyChatReply(deterministicChatReply(t, tier, position, division, budget)))
      .finally(() => setTyping(false));
  }

  function applyChatReply(data: ChatReply) {
    setMessages((m) => [...m, { role: "guide", text: data.reply, rec: data.rec, sources: data.sources, searchHtml: data.searchHtml }]);
    if (data.tier) setTier(data.tier);
    if (data.position) setPosition(data.position);
    if (data.division) setDivision(data.division);
    if (data.budget) setBudget(Math.min(BMAX, Math.max(BMIN, Math.round(data.budget))));
  }

  function onSelectChatRec(rec: ChatRec, back: Screen = "chat") {
    const candidate = catalog[rec.id].candidates.find(
      (c) => c.brand === rec.brand && c.model === rec.model,
    );
    if (!candidate) return;
    setChatResult({
      category: rec.category,
      ...priceRange(rec.id, division),
      top: toTopPick(
        rec.id,
        { candidate, size: rec.size, price: rec.price },
        tier,
        position,
        "Recommended by your FitGear coach based on your level and budget.",
      ),
      alts: [],
    });
    setDetailBack(back);
    go("detail");
  }

  const catalogEntry = catalog[equip];
  const budgetRange = priceRange(equip, division);
  const showNav = !gated && (screen === "home" || screen === "results");

  const gifts = giftGuide.flatMap((g) => {
    const candidate = catalog[g.equip].candidates.find((c) => c.id === g.id);
    const size = candidate && sizeFor(candidate, division);
    if (!candidate || !size) return [];
    const rec: ChatRec = {
      id: g.equip,
      category: catalog[g.equip].category,
      brand: candidate.brand,
      model: candidate.model,
      size,
      price: candidate.prices[size]!,
    };
    return [{ label: g.label, rec }];
  });

  const quickPicks = (["helmet", "skates", "stick", "gloves"] as EquipId[]).map(
    (id) => {
      const e = equipment.find((x) => x.id === id)!;
      return {
        id,
        name: e.name,
        from: "$" + priceRange(id, division).low,
        onPick: () => {
          setEquip(id);
          setSkipTypeStep(true);
          go("level");
        },
      };
    },
  );

  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <Snowfall />
        <div ref={scrollRef} className={`${styles.scroll} fgScroll`}>
          {!greeted && (showWelcome || signedOut) && <WelcomeScreen onSave={signUp} onLogIn={logIn} />}
          {!greeted && storedName && !signedOut && (
            <GreetingScreen
              name={name}
              firstTime={justSignedUp}
              onContinue={() => {
                playJingleBellsTune();
                setJustSignedUp(false);
                setGreeted(true);
              }}
            />
          )}
          {!gated && screen === "profile" && (
            <ProfileScreen
              name={name}
              tier={tier}
              position={position}
              division={division}
              savedGear={savedGear}
              coins={wallet.currency}
              sticksOwned={wallet.ownedStickIds.length}
              onSelectTier={setTier}
              onSelectPosition={setPosition}
              onSelectDivision={setDivision}
              onRename={saveProfileName}
              onOpenGear={(rec) => onSelectChatRec(rec, "profile")}
              onRemoveGear={(rec) => updateSavedGear(savedGear.filter((g) => !isSameGear(g, rec)))}
              onBack={() => go("home")}
              onLogOut={logOut}
              onDelete={() => {
                if (window.confirm("Delete your profile, saved gear and Shootout coins from this device?")) deleteProfile();
              }}
            />
          )}
          {!gated && screen === "home" && (
            <HomeScreen
              name={name}
              onProfile={() => go("profile")}
              onFindGear={() => {
                setSkipTypeStep(false);
                go("level");
              }}
              onAskGuide={() => go("chat")}
              onPlay={() => go("game")}
              quickPicks={quickPicks}
              gifts={gifts}
              onOpenGift={(rec) => onSelectChatRec(rec, "home")}
            />
          )}
          {screen === "level" && (
            <LevelScreen
              name={name}
              tier={tier}
              position={position}
              division={division}
              onBack={() => go("home")}
              onSelectTier={setTier}
              onSelectPosition={setPosition}
              onSelectDivision={setDivision}
              onContinue={() => go(skipTypeStep ? "budget" : "type")}
            />
          )}
          {screen === "type" && (
            <TypeScreen
              equip={equip}
              onBack={() => go("level")}
              onSelectEquip={setEquip}
              onContinue={() => go("budget")}
            />
          )}
          {screen === "budget" && (
            <BudgetScreen
              budget={budget}
              bmin={BMIN}
              bmax={BMAX}
              tier={tier}
              category={catalogEntry.category}
              low={budgetRange.low}
              high={budgetRange.high}
              recapLevel={`${tier} ${position}`}
              recapDiv={division}
              recapCat={catalogEntry.category}
              onBudgetChange={setBudget}
              onBack={() => go(skipTypeStep ? "level" : "type")}
              onSearch={startSearch}
            />
          )}
          {screen === "search" && (
            <SearchScreen
              name={name}
              searchStep={searchStep}
              recapCat={catalogEntry.category}
              recapLevel={`${tier} ${position}`}
              recapBudget={"$" + budget}
            />
          )}
          {screen === "results" && search && (
            <ResultsScreen
              name={name}
              res={search.res}
              budget={search.budget}
              recapLevel={`${search.tier} ${search.position}`}
              recapDiv={search.division}
              recapCat={search.res.category}
              recapBudget={"$" + search.budget}
              onBack={() => go("budget")}
              onOpenDetail={() => {
                setDetailBack("results");
                go("detail");
              }}
              onRefine={() => go("budget")}
              onAskGuide={() => go("chat")}
            />
          )}
          {screen === "detail" && detailBack !== "results" && chatResult && (
            <DetailScreen
              name={name}
              res={chatResult}
              recapLevel={`${tier} ${position}`}
              onBack={() => go(detailBack)}
              onAskGuide={() => go("chat")}
              {...detailProps(chatResult)}
            />
          )}
          {screen === "detail" && detailBack === "results" && search && (
            <DetailScreen
              name={name}
              res={search.res}
              recapLevel={`${search.tier} ${search.position}`}
              onBack={() => go(detailBack)}
              onAskGuide={() => go("chat")}
              {...detailProps(search.res)}
            />
          )}
          {screen === "chat" && (
            <ChatScreen
              name={name}
              messages={messages}
              typing={typing}
              draft={draft}
              onDraftChange={setDraft}
              onSend={() => sendChat()}
              onSuggestion={(t) => sendChat(t)}
              onSelectRec={onSelectChatRec}
              onBack={() => go("home")}
            />
          )}
          {screen === "game" && (
            <GameScreen
              wallet={wallet}
              setWallet={setWallet}
              stickId={gameStickId}
              setStickId={setGameStickId}
              userTeamId={gameTeamId}
              setUserTeamId={setGameTeamId}
              score={gameScore}
              setScore={setGameScore}
              shots={gameShots}
              setShots={setGameShots}
              onBack={() => go("home")}
              onOpenShop={() => go("shop")}
            />
          )}
          {screen === "shop" && (
            <ShopScreen
              name={name}
              wallet={wallet}
              onBuy={(stickId, cost) =>
                setWallet((w) => ({ currency: w.currency - cost, ownedStickIds: [...w.ownedStickIds, stickId] }))
              }
              onBack={() => go("game")}
            />
          )}
        </div>

        {showNav && (
          <BottomNav
            screen={screen}
            onHome={() => go("home")}
            onFind={() => {
              setSkipTypeStep(false);
              go("level");
            }}
            onChat={() => go("chat")}
          />
        )}
      </div>
    </div>
  );
}
