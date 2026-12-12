// FearlessForge draft + macro-scouting engine.
// Pure, dependency-free, shared by the browser UI and the Node test suite.

import { DEFAULT_POOL, ROLES } from "./pool.mjs";

export { DEFAULT_POOL, ROLES };

// Standard professional LoL draft order (20 actions).
// Ban 1: B R B R B R · Pick 1: B R R B B R · Ban 2: R B R B · Pick 2: R B B R
export const DRAFT_ORDER = [
  ...["blue", "red", "blue", "red", "blue", "red"].map((side) => ({ side, type: "ban", phase: "Ban Phase 1" })),
  ...["blue", "red", "red", "blue", "blue", "red"].map((side) => ({ side, type: "pick", phase: "Pick Phase 1" })),
  ...["red", "blue", "red", "blue"].map((side) => ({ side, type: "ban", phase: "Ban Phase 2" })),
  ...["red", "blue", "blue", "red"].map((side) => ({ side, type: "pick", phase: "Pick Phase 2" })),
];

export const OPPONENT_PRESETS = {
  balanced: { label: "Balanced pro team", earlyAggro: 5, dragon: 6, baron: 6, split: 5, teamfight: 6, vision: 6, invade: 5 },
  earlySnowball: { label: "Early snowball", earlyAggro: 9, dragon: 7, baron: 5, split: 4, teamfight: 6, vision: 5, invade: 8 },
  scaling: { label: "Late-game scaling", earlyAggro: 3, dragon: 5, baron: 7, split: 6, teamfight: 8, vision: 7, invade: 3 },
  splitPush: { label: "Split-push / side-lane", earlyAggro: 5, dragon: 4, baron: 8, split: 10, teamfight: 4, vision: 6, invade: 5 },
  teamfight: { label: "5v5 teamfight", earlyAggro: 5, dragon: 8, baron: 7, split: 2, teamfight: 10, vision: 6, invade: 4 },
};

export function createSeries({ format = 5, blueName = "Blue Side", redName = "Red Side", fearless = true } = {}) {
  if (![1, 3, 5].includes(format)) throw new Error("format must be 1, 3 or 5");
  return {
    format,
    fearless,
    blueName,
    redName,
    games: [createGame(1)],
    currentGame: 0,
  };
}

export function createGame(number) {
  return { number, actions: [], complete: false, winner: null };
}

export function currentAction(game) {
  if (game.complete || game.actions.length >= DRAFT_ORDER.length) return null;
  return { ...DRAFT_ORDER[game.actions.length], index: game.actions.length };
}

export function picksFor(game, side) {
  return game.actions.filter((a) => a.type === "pick" && a.side === side).map((a) => a.championId);
}

export function bansFor(game, side) {
  return game.actions.filter((a) => a.type === "ban" && a.side === side).map((a) => a.championId);
}

/** Champions locked out by Fearless rules: every pick from earlier games. */
export function fearlessLocked(series, gameIndex = series.currentGame) {
  if (!series.fearless) return new Set();
  const locked = new Set();
  for (let i = 0; i < gameIndex; i++) {
    for (const a of series.games[i].actions) if (a.type === "pick") locked.add(a.championId);
  }
  return locked;
}

export function unavailableIds(series, gameIndex = series.currentGame) {
  const game = series.games[gameIndex];
  const used = new Set(game.actions.map((a) => a.championId));
  for (const id of fearlessLocked(series, gameIndex)) used.add(id);
  return used;
}

export function poolById(pool) {
  return new Map(pool.map((c) => [c.id, c]));
}

/**
 * Apply the next draft action. Returns a NEW series (input untouched).
 * Throws with a coach-readable message on any illegal action.
 */
export function applyAction(series, championId, pool = DEFAULT_POOL) {
  const byId = poolById(pool);
  if (!byId.has(championId)) throw new Error(`Unknown champion: ${championId}`);
  const game = series.games[series.currentGame];
  const action = currentAction(game);
  if (!action) throw new Error("Draft is already complete");
  if (fearlessLocked(series).has(championId)) {
    throw new Error(`${byId.get(championId).name} is Fearless-locked from an earlier game`);
  }
  if (game.actions.some((a) => a.championId === championId)) {
    throw new Error(`${byId.get(championId).name} is already picked or banned in this game`);
  }
  const nextGame = {
    ...game,
    actions: [...game.actions, { side: action.side, type: action.type, championId }],
  };
  nextGame.complete = nextGame.actions.length === DRAFT_ORDER.length;
  const games = series.games.map((g, i) => (i === series.currentGame ? nextGame : g));
  return { ...series, games };
}

export function undoAction(series) {
  const game = series.games[series.currentGame];
  if (!game.actions.length) return series;
  const nextGame = { ...game, actions: game.actions.slice(0, -1), complete: false };
  return { ...series, games: series.games.map((g, i) => (i === series.currentGame ? nextGame : g)) };
}

export function advanceGame(series, winner = null) {
  const game = series.games[series.currentGame];
  if (!game.complete) throw new Error("Finish the current draft before starting the next game");
  if (series.games.length >= series.format) throw new Error("Series is already at its final game");
  const games = series.games.map((g, i) => (i === series.currentGame ? { ...g, winner } : g));
  games.push(createGame(games.length + 1));
  return { ...series, games, currentGame: games.length - 1 };
}

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const round1 = (n) => Math.round(n * 10) / 10;

/** Aggregate coaching profile of a (partial or full) composition. */
export function compProfile(championIds, pool = DEFAULT_POOL) {
  const byId = poolById(pool);
  const champs = championIds.map((id) => byId.get(id)).filter(Boolean);
  const tags = {};
  for (const c of champs) for (const t of c.tags) tags[t] = (tags[t] || 0) + 1;
  const damage = { AD: 0, AP: 0, HY: 0 };
  for (const c of champs) damage[c.damage] += 1;
  const profile = {
    count: champs.length,
    rolesCovered: [...new Set(champs.map((c) => c.role))],
    early: round1(avg(champs.map((c) => c.early))),
    mid: round1(avg(champs.map((c) => c.mid))),
    late: round1(avg(champs.map((c) => c.late))),
    engage: round1(avg(champs.map((c) => c.engage))),
    peel: round1(avg(champs.map((c) => c.peel))),
    cc: round1(avg(champs.map((c) => c.cc))),
    waveclear: round1(avg(champs.map((c) => c.waveclear))),
    mobility: round1(avg(champs.map((c) => c.mobility))),
    frontline: round1(avg(champs.map((c) => c.frontline))),
    damage,
    tags,
  };
  profile.identity = identityOf(profile);
  profile.gaps = gapsOf(profile);
  return profile;
}

function identityOf(p) {
  if (!p.count) return "No picks yet";
  const scores = [
    ["Hard-engage teamfight", p.engage * 1.4 + p.cc + p.frontline],
    ["Protect-the-carry", p.peel * 1.5 + p.late + (p.tags.protect || 0) * 2],
    ["Poke & siege", (p.tags.poke || 0) * 3 + p.waveclear + p.cc * 0.5],
    ["Split-push / 1-3-1", (p.tags.split || 0) * 3 + p.mobility + p.waveclear * 0.6],
    ["Early snowball", p.early * 1.6 + (p.tags.early || 0) * 2],
    ["Late scaling", p.late * 1.6 + p.waveclear + (p.tags.scaling || 0) * 2],
    ["Pick & skirmish", (p.tags.pick || 0) * 3 + p.mobility + p.cc * 0.6],
  ].sort((a, b) => b[1] - a[1]);
  return scores[0][0];
}

function gapsOf(p) {
  if (p.count < 3) return [];
  const gaps = [];
  if (p.engage < 4.5) gaps.push("No reliable engage — fights start on the enemy's terms");
  if (p.frontline < 4) gaps.push("Thin frontline — carries will be exposed");
  if (p.cc < 4.5) gaps.push("Low crowd control — hard to lock down mobile targets");
  if (p.waveclear < 5) gaps.push("Weak waveclear — siege and Baron defence suffer");
  if (p.damage.AD >= 4) gaps.push("Almost full AD — armour stacking punishes this");
  if (p.damage.AP >= 4) gaps.push("Almost full AP — magic resist stacking punishes this");
  if (p.late < 6 && p.count === 5) gaps.push("Falls off late — must close before 30 minutes");
  if (p.early < 5 && p.count === 5) gaps.push("Weak early game — concede first dragon/herald setups");
  return gaps;
}

const SYNERGY = [
  ["engage", "teamfight", 2.2, "engage feeds the teamfight plan"],
  ["protect", "hypercarry", 2.6, "protect tools for a hypercarry"],
  ["peel", "hypercarry", 2.0, "peel for the late-game carry"],
  ["poke", "waveclear", 1.6, "poke + waveclear wins siege"],
  ["split", "waveclear", 1.6, "side-lane pressure with waveclear"],
  ["pick", "mobility", 1.6, "mobile pick threat"],
  ["early", "snowball", 1.8, "early lane pressure that snowballs"],
  ["scaling", "peel", 1.8, "scaling protected by peel"],
  ["dive", "engage", 1.8, "dive follows the engage"],
  ["zone", "poke", 1.6, "zone control extends poke range"],
];

/**
 * Explainable recommendations for the side to act.
 * Picks: role need, comp fit, damage balance, counter-value, Fearless cost.
 * Bans: deny value vs opponent profile + comfort.
 */
export function recommend(series, { pool = DEFAULT_POOL, opponent = OPPONENT_PRESETS.balanced, limit = 5 } = {}) {
  const game = series.games[series.currentGame];
  const action = currentAction(game);
  if (!action) return [];
  const byId = poolById(pool);
  const unavailable = unavailableIds(series);
  const myPicks = picksFor(game, action.side).map((id) => byId.get(id));
  const enemySide = action.side === "blue" ? "red" : "blue";
  const enemyPicks = picksFor(game, enemySide).map((id) => byId.get(id));
  const myProfile = compProfile(myPicks.map((c) => c.id), pool);
  const gamesLeft = series.format - series.currentGame;
  const candidates = pool.filter((c) => !unavailable.has(c.id));

  const scored = candidates.map((c) => {
    const reasons = [];
    let score = 0;
    if (action.type === "pick") {
      const roleOpen = !myPicks.some((p) => p.role === c.role);
      if (roleOpen) { score += 14; reasons.push(`fills open ${c.role}`); }
      else score -= 18;
      // Fill the comp's biggest holes.
      if (myProfile.engage < 5 && c.engage >= 7) { score += 6; reasons.push("adds the engage this comp lacks"); }
      if (myProfile.frontline < 4.5 && c.frontline >= 7) { score += 5; reasons.push("gives the comp a frontline"); }
      if (myProfile.cc < 5 && c.cc >= 7) { score += 4; reasons.push("adds reliable crowd control"); }
      if (myProfile.waveclear < 5.5 && c.waveclear >= 8) { score += 4; reasons.push("fixes waveclear for siege defence"); }
      if (myProfile.damage.AD >= 2 && c.damage === "AP") { score += 5; reasons.push("balances damage toward AP"); }
      if (myProfile.damage.AP >= 2 && c.damage === "AD") { score += 5; reasons.push("balances damage toward AD"); }
      for (const [mine, theirs, pts, why] of SYNERGY) {
        if (c.tags.includes(mine) && myPicks.some((p) => p.tags.includes(theirs))) {
          score += pts; reasons.push(why);
        }
      }
      // Counter the opponent's scouted identity.
      if (opponent.earlyAggro >= 7 && c.early >= 7) { score += 4; reasons.push("matches their early aggression"); }
      if (opponent.split >= 7 && (c.tags.includes("waveclear") || c.cc >= 8)) { score += 4; reasons.push("answers split-push with waveclear/CC"); }
      if (opponent.teamfight >= 8 && (c.tags.includes("disengage") || c.peel >= 8)) { score += 4; reasons.push("disengage vs their 5v5"); }
      if (enemyPicks.some((p) => p.tags.includes("hypercarry")) && c.tags.includes("pick")) {
        score += 4; reasons.push("pick threat into their hypercarry");
      }
      score += (c.early + c.mid + c.late) / 3; // raw power curve
      score += (c.comfort || 5) * 0.6;
      // Fearless cost: spending a flexible power pick early removes it later.
      if (series.fearless && gamesLeft > 1 && c.tags.includes("flex")) {
        score -= 2.5; reasons.push("Fearless cost: flex pick spent early");
      }
    } else {
      // Ban value = deny opponent comfort, identity and counters to us.
      score += (c.comfort || 5) * 1.2;
      score += (c.early + c.mid + c.late) / 2.5;
      if (opponent.earlyAggro >= 7 && c.tags.includes("early")) { score += 5; reasons.push("denies their early-snowball identity"); }
      if (opponent.split >= 7 && c.tags.includes("split")) { score += 5; reasons.push("denies a split-push win condition"); }
      if (opponent.teamfight >= 8 && c.tags.includes("teamfight")) { score += 5; reasons.push("denies a teamfight cornerstone"); }
      if (myPicks.some((p) => p.tags.includes("hypercarry")) && c.tags.includes("dive")) {
        score += 5; reasons.push("protects our hypercarry from dive");
      }
      if (enemyPicks.length && !enemyPicks.some((p) => p.role === c.role)) {
        score += 3; reasons.push(`targets their open ${c.role} slot`);
      }
      if (!reasons.length) reasons.push("high power-curve deny");
    }
    return { champion: c, score: Math.round(score * 10) / 10, reasons: reasons.slice(0, 3) };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Macro game plan from both comps + scouted opponent tendencies (0-10). */
export function macroPlan(blueIds, redIds, opponent = OPPONENT_PRESETS.balanced, pool = DEFAULT_POOL) {
  const blue = compProfile(blueIds, pool);
  const red = compProfile(redIds, pool);
  const objectives = [
    { name: "First dragon", priority: Math.round((opponent.dragon + blue.early + blue.waveclear) / 3 * 10) / 10 },
    { name: "Void grubs / Herald", priority: Math.round((opponent.earlyAggro + blue.early) / 2 * 10) / 10 },
    { name: "Baron Nashor", priority: Math.round((opponent.baron + blue.late + blue.waveclear) / 3 * 10) / 10 },
    { name: "Side-lane towers", priority: Math.round(((blue.tags.split || 0) * 3 + opponent.split) / 2 * 10) / 10 },
    { name: "Vision denial (deep wards)", priority: Math.round((opponent.vision + blue.mobility) / 2 * 10) / 10 },
  ].sort((a, b) => b.priority - a.priority);

  const winCondition =
    blue.late >= red.late + 1
      ? "Outscale: trade early objectives, protect carries, fight at 3 items."
      : blue.early >= red.early + 1
        ? "Snowball: invade on lane priority, stack early dragons, close before 30:00."
        : blue.engage >= 6.5
          ? "Force fights on your engage cooldowns around dragon/Baron setups."
          : (blue.tags.split || 0) >= 2
            ? "1-3-1 side-lane pressure; never take a fair 5v5 without a numbers edge."
            : "Play for pick windows and objective trades; avoid coin-flip 5v5s.";

  const timeline = [
    { window: "0–14 min (laning)", plan: opponent.invade >= 7
        ? "Ward river entrances at 1:20; expect invades — lanes must hold priority or collapse."
        : "Play for lane priority into first dragon; jungler paths toward winning lane." },
    { window: "14–25 min (mid game)", plan: opponent.dragon >= 7
        ? "They stack dragons: contest third dragon even at item disadvantage, or trade Herald + top tower."
        : "Group for Herald charge and first Baron vision; catch side-lane overextensions." },
    { window: "25+ min (late game)", plan: opponent.split >= 7
        ? "Keep a waveclear answer in the long lane; force Baron when their splitter shows opposite side."
        : "Set Baron vision 60s early; fight only with engage/peel cooldowns available." },
  ];

  const dangers = [];
  if (opponent.earlyAggro >= 7) dangers.push("Early aggression: first 10 minutes decide their win condition.");
  if (opponent.baron >= 8) dangers.push("Baron-focused: never recall all five after 25:00 without vision.");
  if (opponent.vision >= 8) dangers.push("Vision-heavy: sweep before every objective; expect flank wards.");
  if (red.engage >= 7) dangers.push("Enemy hard engage: carries hold Flash for the first engage layer.");
  for (const g of blue.gaps) dangers.push(g);

  return { blue, red, objectives, winCondition, timeline, dangers };
}

/** Validate a coach-imported pool. Returns {pool} or throws listing problems. */
export function validatePoolImport(data) {
  const rows = Array.isArray(data) ? data : data?.champions;
  if (!Array.isArray(rows) || rows.length < 20) {
    throw new Error("Import must be a JSON array (or {champions:[...]}) with at least 20 champions");
  }
  const seen = new Set();
  const pool = rows.map((r, i) => {
    const where = `row ${i + 1}`;
    if (!r || typeof r.name !== "string" || !r.name.trim()) throw new Error(`${where}: name is required`);
    if (!ROLES.includes(r.role)) throw new Error(`${where}: role must be one of ${ROLES.join(", ")}`);
    const id = r.id || r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (seen.has(id)) throw new Error(`${where}: duplicate champion id "${id}"`);
    seen.add(id);
    const num = (key, fallback = 5) => {
      const v = r[key] === undefined ? fallback : Number(r[key]);
      if (!Number.isFinite(v) || v < 0 || v > 10) throw new Error(`${where}: ${key} must be 0-10`);
      return v;
    };
    return {
      id,
      name: r.name.trim(),
      role: r.role,
      damage: ["AD", "AP", "HY"].includes(r.damage) ? r.damage : "HY",
      early: num("early"), mid: num("mid"), late: num("late"),
      engage: num("engage"), peel: num("peel"), cc: num("cc"),
      waveclear: num("waveclear"), mobility: num("mobility"), frontline: num("frontline"),
      tags: Array.isArray(r.tags) ? r.tags.filter((t) => typeof t === "string").slice(0, 6) : [],
      comfort: num("comfort"),
    };
  });
  for (const role of ROLES) {
    if (pool.filter((c) => c.role === role).length < 3) {
      throw new Error(`Pool needs at least 3 champions per role (missing ${role} depth)`);
    }
  }
  return pool;
}

export function seriesSummary(series, pool = DEFAULT_POOL) {
  const byId = poolById(pool);
  return {
    format: `Best of ${series.format}`,
    fearless: series.fearless,
    blueName: series.blueName,
    redName: series.redName,
    games: series.games.map((g) => ({
      game: g.number,
      complete: g.complete,
      winner: g.winner,
      bluePicks: picksFor(g, "blue").map((id) => byId.get(id)?.name || id),
      redPicks: picksFor(g, "red").map((id) => byId.get(id)?.name || id),
      blueBans: bansFor(g, "blue").map((id) => byId.get(id)?.name || id),
      redBans: bansFor(g, "red").map((id) => byId.get(id)?.name || id),
    })),
    fearlessLocked: [...fearlessLocked(series, series.games.length)].map((id) => byId.get(id)?.name || id),
  };
}
