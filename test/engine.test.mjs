import test from "node:test";
import assert from "node:assert/strict";
import {
  DRAFT_ORDER, DEFAULT_POOL, OPPONENT_PRESETS, advanceGame, applyAction,
  compProfile, createSeries, currentAction, fearlessLocked, macroPlan,
  picksFor, recommend, seriesSummary, unavailableIds, undoAction,
  validatePoolImport,
} from "../src/engine.mjs";

const ids = DEFAULT_POOL.map((c) => c.id);

function draftFullGame(series, pool = DEFAULT_POOL) {
  let s = series;
  for (let i = 0; i < 20; i++) {
    const rec = recommend(s, { pool, limit: 1 })[0];
    s = applyAction(s, rec.champion.id, pool);
  }
  return s;
}

test("pool covers a full Bo5 Fearless series", () => {
  assert.equal(DEFAULT_POOL.length, 75);
  for (const role of ["Top", "Jungle", "Mid", "ADC", "Support"]) {
    assert.equal(DEFAULT_POOL.filter((c) => c.role === role).length, 15, role);
  }
  assert.equal(new Set(ids).size, ids.length, "ids unique");
});

test("draft order is the standard 20-action pro sequence", () => {
  assert.equal(DRAFT_ORDER.length, 20);
  assert.deepEqual(DRAFT_ORDER.slice(0, 6).map((a) => `${a.side}:${a.type}`),
    ["blue:ban", "red:ban", "blue:ban", "red:ban", "blue:ban", "red:ban"]);
  assert.deepEqual(DRAFT_ORDER.slice(6, 12).map((a) => `${a.side}:${a.type}`),
    ["blue:pick", "red:pick", "red:pick", "blue:pick", "blue:pick", "red:pick"]);
  assert.deepEqual(DRAFT_ORDER.slice(12, 16).map((a) => `${a.side}:${a.type}`),
    ["red:ban", "blue:ban", "red:ban", "blue:ban"]);
  assert.deepEqual(DRAFT_ORDER.slice(16).map((a) => `${a.side}:${a.type}`),
    ["red:pick", "blue:pick", "blue:pick", "red:pick"]);
  assert.equal(DRAFT_ORDER.filter((a) => a.type === "pick" && a.side === "blue").length, 5);
  assert.equal(DRAFT_ORDER.filter((a) => a.type === "ban" && a.side === "red").length, 5);
});

test("applyAction is immutable and rejects illegal actions", () => {
  const s0 = createSeries({ format: 5 });
  const s1 = applyAction(s0, ids[0]);
  assert.equal(s0.games[0].actions.length, 0, "input untouched");
  assert.equal(s1.games[0].actions.length, 1);
  assert.throws(() => applyAction(s1, ids[0]), /already picked or banned/);
  assert.throws(() => applyAction(s1, "nope"), /Unknown champion/);
  assert.equal(currentAction(s1.games[0]).side, "red");
});

test("undo restores the previous state", () => {
  let s = createSeries({});
  s = applyAction(s, ids[0]);
  s = applyAction(s, ids[1]);
  s = undoAction(s);
  assert.equal(s.games[0].actions.length, 1);
  assert.equal(currentAction(s.games[0]).side, "red");
});

test("recommendation-driven draft completes with 5v5 unique picks", () => {
  const s = draftFullGame(createSeries({ format: 5 }));
  const game = s.games[0];
  assert.equal(game.complete, true);
  assert.equal(picksFor(game, "blue").length, 5);
  assert.equal(picksFor(game, "red").length, 5);
  assert.equal(new Set(game.actions.map((a) => a.championId)).size, 20);
  assert.throws(() => applyAction(s, ids.find((id) => !unavailableIds(s).has(id))), /already complete/);
});

test("Fearless locks every earlier pick for both teams, bans stay available", () => {
  let s = draftFullGame(createSeries({ format: 5 }));
  const game1Picks = [...picksFor(s.games[0], "blue"), ...picksFor(s.games[0], "red")];
  const game1Bans = s.games[0].actions.filter((a) => a.type === "ban").map((a) => a.championId);
  s = advanceGame(s, "blue");
  assert.equal(s.currentGame, 1);
  assert.deepEqual([...fearlessLocked(s)].sort(), [...game1Picks].sort());
  for (const id of game1Picks) assert.throws(() => applyAction(s, id), /Fearless-locked/);
  // A champion only banned in game 1 can be banned/picked in game 2.
  const s2 = applyAction(s, game1Bans[0]);
  assert.equal(s2.games[1].actions.length, 1);
  // Recommendations never suggest locked champions.
  for (const r of recommend(s, { limit: 10 })) assert.ok(!game1Picks.includes(r.champion.id));
});

test("non-Fearless series does not lock picks", () => {
  let s = draftFullGame(createSeries({ format: 3, fearless: false }));
  const firstPick = picksFor(s.games[0], "blue")[0];
  s = advanceGame(s, "red");
  assert.equal(fearlessLocked(s).size, 0);
  assert.doesNotThrow(() => applyAction(s, firstPick));
});

test("advanceGame guards incomplete drafts and series end", () => {
  assert.throws(() => advanceGame(createSeries({ format: 1 })), /Finish the current draft/);
  const s = draftFullGame(createSeries({ format: 1 }));
  assert.throws(() => advanceGame(s), /final game/);
  assert.throws(() => createSeries({ format: 2 }), /1, 3 or 5/);
});

test("compProfile identifies identity, damage split and gaps", () => {
  const engageComp = ["aegis-warden", "iron-boar", "tide-sorceress", "iron-cannoneer", "aegis-guardian"];
  const p = compProfile(engageComp);
  assert.equal(p.count, 5);
  assert.equal(p.rolesCovered.length, 5);
  assert.ok(p.engage >= 7);
  assert.match(p.identity, /engage/i);
  const noEngage = compProfile(["rift-duelist", "mist-assassin", "starfall-oracle", "dawn-marksman", "dawn-enchanter"]);
  assert.ok(noEngage.gaps.some((g) => /engage/i.test(g)));
  assert.equal(compProfile([]).identity, "No picks yet");
});

test("recommendations are explainable and role-aware on picks", () => {
  let s = createSeries({ format: 5 });
  // Six bans, then blue first pick.
  for (let i = 0; i < 6; i++) s = applyAction(s, recommend(s, { limit: 1 })[0].champion.id);
  const recs = recommend(s, { limit: 5, opponent: OPPONENT_PRESETS.earlySnowball });
  assert.equal(recs.length, 5);
  for (const r of recs) {
    assert.ok(r.reasons.length >= 1, "every rec explains itself");
    assert.ok(Number.isFinite(r.score));
  }
  assert.ok(recs[0].score >= recs[4].score, "sorted by score");
  // After blue locks a Top, Top recommendations for blue are penalised away.
  const top = DEFAULT_POOL.find((c) => c.role === "Top" && !unavailableIds(s).has(c.id));
  s = applyAction(s, top.id); // blue pick
  s = applyAction(s, recommend(s, { limit: 1 })[0].champion.id); // red
  s = applyAction(s, recommend(s, { limit: 1 })[0].champion.id); // red
  const blueRecs = recommend(s, { limit: 5 }); // blue again
  assert.ok(blueRecs.every((r) => r.champion.role !== "Top"), "no duplicate-role top recs");
});

test("ban recommendations deny the scouted identity", () => {
  const s = createSeries({ format: 5 });
  const recs = recommend(s, { limit: 5, opponent: OPPONENT_PRESETS.splitPush });
  assert.ok(recs.some((r) => r.reasons.join(" ").match(/split|power|open/i)));
});

test("macroPlan produces objectives, timeline, win condition and dangers", () => {
  const blue = ["aegis-warden", "iron-boar", "starfall-oracle", "dawn-marksman", "dawn-enchanter"];
  const red = ["ember-bruiser", "feral-huntress", "ember-fox", "ember-gunner", "hook-reaver"];
  const plan = macroPlan(blue, red, OPPONENT_PRESETS.earlySnowball);
  assert.equal(plan.objectives.length, 5);
  assert.ok(plan.objectives[0].priority >= plan.objectives[4].priority);
  assert.equal(plan.timeline.length, 3);
  assert.match(plan.winCondition, /Outscale|Snowball|Force|1-3-1|pick/i);
  assert.ok(plan.dangers.some((d) => /Early aggression/.test(d)));
});

test("validatePoolImport accepts good pools and rejects bad ones", () => {
  const good = validatePoolImport(DEFAULT_POOL.map((c) => ({ ...c })));
  assert.equal(good.length, 75);
  assert.throws(() => validatePoolImport([{ name: "X", role: "Top" }]), /at least 20/);
  const dup = DEFAULT_POOL.slice(0, 25).map((c) => ({ ...c }));
  dup[1] = { ...dup[1], name: dup[0].name, id: dup[0].id };
  assert.throws(() => validatePoolImport(dup), /duplicate/);
  const badRole = DEFAULT_POOL.slice(0, 25).map((c) => ({ ...c }));
  badRole[0] = { ...badRole[0], role: "Coach" };
  assert.throws(() => validatePoolImport(badRole), /role must be/);
  const badStat = DEFAULT_POOL.slice(0, 25).map((c) => ({ ...c }));
  badStat[0] = { ...badStat[0], early: 99 };
  assert.throws(() => validatePoolImport(badStat), /0-10/);
});

test("seriesSummary exports names and the Fearless lockout list", () => {
  let s = draftFullGame(createSeries({ format: 5, blueName: "Cloud9-style Blue", redName: "Rivals" }));
  s = advanceGame(s, "blue");
  const summary = seriesSummary(s);
  assert.equal(summary.format, "Best of 5");
  assert.equal(summary.games[0].bluePicks.length, 5);
  assert.equal(summary.fearlessLocked.length, 10);
  assert.equal(summary.games[0].winner, "blue");
});

test("a full Bo5 Fearless series drafts cleanly end to end", () => {
  let s = createSeries({ format: 5 });
  for (let g = 0; g < 5; g++) {
    s = draftFullGame(s);
    assert.equal(s.games[g].complete, true, `game ${g + 1}`);
    if (g < 4) s = advanceGame(s, g % 2 ? "red" : "blue");
  }
  const allPicks = s.games.flatMap((g) => g.actions.filter((a) => a.type === "pick").map((a) => a.championId));
  assert.equal(allPicks.length, 50);
  assert.equal(new Set(allPicks).size, 50, "no champion picked twice in a Fearless Bo5");
});
