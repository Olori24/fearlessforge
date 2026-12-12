import {
  DEFAULT_POOL, OPPONENT_PRESETS, ROLES, advanceGame, applyAction, bansFor,
  compProfile, createSeries, currentAction, fearlessLocked, macroPlan,
  picksFor, recommend, seriesSummary, unavailableIds, undoAction,
  validatePoolImport,
} from "./src/engine.mjs";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let pool = DEFAULT_POOL;
let opponent = { ...OPPONENT_PRESETS.balanced };
let series = createSeries({ format: 5, blueName: "Blue Side", redName: "Red Side" });
let roleFilter = "All";
let seconds = 30;
let timerId = null;

const byId = () => new Map(pool.map((c) => [c.id, c]));
const game = () => series.games[series.currentGame];

function save() {
  try {
    localStorage.setItem("fearlessforge", JSON.stringify({ series, opponent, pool: pool === DEFAULT_POOL ? null : pool }));
  } catch { /* private mode */ }
}
function restore() {
  try {
    const raw = localStorage.getItem("fearlessforge");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.series?.games?.length) series = data.series;
    if (data.opponent) opponent = data.opponent;
    if (data.pool) pool = validatePoolImport(data.pool);
  } catch { /* start fresh */ }
}

function showError(msg) { $("error").textContent = msg || ""; }

function act(championId) {
  try {
    series = applyAction(series, championId, pool);
    showError("");
    seconds = 30;
    save(); render();
  } catch (e) { showError(e.message); }
}

function teamHtml(side) {
  const map = byId();
  const picks = picksFor(game(), side).map((id) => map.get(id)).filter(Boolean);
  const bans = bansFor(game(), side).map((id) => map.get(id)).filter(Boolean);
  const profile = compProfile(picks.map((c) => c.id), pool);
  const name = side === "blue" ? series.blueName : series.redName;
  const slots = ROLES.map((role) => {
    const c = picks.find((p) => p.role === role);
    return c
      ? `<div class="slot"><span class="name">${esc(c.name)}</span><span class="role">${role} · ${c.damage}</span></div>`
      : `<div class="slot empty"><span>— open —</span><span class="role">${role}</span></div>`;
  }).join("");
  const banSlots = Array.from({ length: 5 }, (_, i) => bans[i]
    ? `<div class="slot ban"><span class="name">${esc(bans[i].name)}</span><span class="role">ban</span></div>`
    : `<div class="slot empty"><span>—</span><span class="role">ban</span></div>`).join("");
  return `<h2>${esc(name)} <span class="hint">${side}</span></h2>
    <p class="identity">${esc(profile.identity)}</p>
    <h3>Picks</h3>${slots}<h3>Bans</h3>${banSlots}`;
}

function poolHtml() {
  const unavailable = unavailableIds(series);
  const locked = fearlessLocked(series);
  const q = $("search").value.trim().toLowerCase();
  const list = pool.filter((c) =>
    (roleFilter === "All" || c.role === roleFilter) &&
    (!q || c.name.toLowerCase().includes(q) || c.tags.join(" ").includes(q)));
  if (!list.length) return `<p class="hint">No champions match.</p>`;
  return list.map((c) => {
    const isLocked = locked.has(c.id);
    const used = unavailable.has(c.id);
    return `<button class="champ" data-id="${c.id}" ${used ? "disabled" : ""}>
      <span class="name">${esc(c.name)}</span>
      <span class="meta">${c.role} · ${c.damage} · E${c.early}/M${c.mid}/L${c.late} · CC ${c.cc}</span>
      <span class="tags">${c.tags.slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</span>
      ${isLocked ? `<span class="lock">FEARLESS-LOCKED</span>` : used ? `<span class="lock">USED</span>` : ""}
    </button>`;
  }).join("");
}

function analyticsHtml() {
  const blue = compProfile(picksFor(game(), "blue"), pool);
  const red = compProfile(picksFor(game(), "red"), pool);
  const rows = [["Early", "early"], ["Mid", "mid"], ["Late", "late"], ["Engage", "engage"],
    ["Peel", "peel"], ["CC", "cc"], ["Waveclear", "waveclear"], ["Frontline", "frontline"]]
    .map(([label, key]) => `<div class="bar-row"><span>${label}</span>
      <span class="bar"><i class="b" style="width:${blue[key] * 5}%"></i><i class="r" style="width:${red[key] * 5}%"></i></span>
      <span>${blue[key]}–${red[key]}</span></div>`).join("");
  const dmg = (p) => `AD ${p.damage.AD} · AP ${p.damage.AP} · HY ${p.damage.HY}`;
  return `${rows}
    <p class="hint">Damage — <b style="color:var(--sky)">${esc(series.blueName)}:</b> ${dmg(blue)} &nbsp; <b style="color:var(--red)">${esc(series.redName)}:</b> ${dmg(red)}</p>
    ${blue.gaps.length ? `<p class="danger">Blue gaps: ${blue.gaps.map(esc).join(" ")}</p>` : ""}
    ${red.gaps.length ? `<p class="danger">Red gaps: ${red.gaps.map(esc).join(" ")}</p>` : ""}`;
}

function drawScaling() {
  const canvas = $("scaling");
  const ctx = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#1e2c47"; ctx.fillStyle = "#93a4bd"; ctx.font = "12px system-ui";
  for (let i = 0; i <= 10; i += 5) {
    const y = h - 24 - (i / 10) * (h - 44);
    ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(w - 12, y); ctx.stroke();
    ctx.fillText(String(i), 12, y + 4);
  }
  ["Early", "Mid", "Late"].forEach((label, i) => ctx.fillText(label, 70 + i * ((w - 130) / 2), h - 6));
  const line = (ids, color) => {
    const p = compProfile(ids, pool);
    const pts = [p.early, p.mid, p.late].map((v, i) => [80 + i * ((w - 150) / 2), h - 24 - (v / 10) * (h - 44)]);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.fillStyle = color;
    pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); });
    ctx.lineWidth = 1;
  };
  line(picksFor(game(), "blue"), "#38bdf8");
  line(picksFor(game(), "red"), "#ff4655");
}

const SLIDERS = [["earlyAggro", "Early aggression"], ["dragon", "Dragon priority"], ["baron", "Baron focus"],
  ["split", "Split-push"], ["teamfight", "5v5 teamfight"], ["vision", "Vision control"], ["invade", "Invades"]];

function planHtml() {
  const plan = macroPlan(picksFor(game(), "blue"), picksFor(game(), "red"), opponent, pool);
  return `<div class="plan-box">
    <p class="wincon">Win condition (${esc(series.blueName)}): ${esc(plan.winCondition)}</p>
    <h3>Objective priorities</h3>
    <ul>${plan.objectives.map((o) => `<li>${esc(o.name)} — <b>${o.priority}/10</b></li>`).join("")}</ul>
    <h3>Timeline</h3>
    <ul>${plan.timeline.map((t) => `<li><b>${esc(t.window)}:</b> ${esc(t.plan)}</li>`).join("")}</ul>
    ${plan.dangers.length ? `<h3>Dangers</h3><ul>${plan.dangers.map((d) => `<li class="danger">${esc(d)}</li>`).join("")}</ul>` : ""}
  </div>`;
}

function seriesHtml() {
  const map = byId();
  const names = (ids) => ids.map((id) => esc(map.get(id)?.name || id)).join(", ") || "—";
  const cards = series.games.map((g, i) => `<div class="series-game">
      <b>Game ${g.number}</b> ${g.complete ? "· draft locked" : i === series.currentGame ? "· drafting…" : ""}
      ${g.winner ? `· winner: <b>${esc(g.winner === "blue" ? series.blueName : series.redName)}</b>` : ""}
      <p><span style="color:var(--sky)">${esc(series.blueName)}:</span> ${names(picksFor(g, "blue"))}</p>
      <p><span style="color:var(--red)">${esc(series.redName)}:</span> ${names(picksFor(g, "red"))}</p>
    </div>`).join("");
  const locked = [...fearlessLocked(series, series.games.length)].map((id) => map.get(id)?.name || id);
  return `<div class="series-grid">${cards}</div>
    <p>${series.fearless
      ? `<span class="locked" style="color:var(--gold);font-weight:700">Fearless-locked (${locked.length}):</span> ${locked.map(esc).join(", ") || "none yet — locks appear after Game 1 picks."}`
      : "Fearless is off for this series."}</p>`;
}

function render() {
  const action = currentAction(game());
  const sideName = action ? (action.side === "blue" ? series.blueName : series.redName) : "";
  $("turnBanner").innerHTML = action
    ? `<span class="side-${action.side}">${esc(sideName)}</span> to ${action.type}
       <small>Game ${game().number} of Bo${series.format} · ${action.phase} · action ${action.index + 1}/20${series.fearless ? " · Fearless" : ""}</small>`
    : `Draft complete — Game ${game().number}
       <small>${series.games.length < series.format ? "Lock this game to start the next draft. Fearless picks stay locked." : "Series draft finished. Export the plan below."}</small>`;
  $("nextGame").disabled = !(game().complete && series.games.length < series.format);
  $("gameTabs").innerHTML = series.games.map((g, i) =>
    `<button class="btn ghost ${i === series.currentGame ? "active" : ""}" data-game="${i}">Game ${g.number}${g.complete ? " ✓" : ""}</button>`).join("");
  $("blueTeam").innerHTML = teamHtml("blue");
  $("redTeam").innerHTML = teamHtml("red");
  $("roleFilters").innerHTML = ["All", ...ROLES].map((r) =>
    `<button class="btn ghost ${r === roleFilter ? "active" : ""}" data-role="${r}">${r}</button>`).join("");
  $("pool").innerHTML = poolHtml();
  const recs = action ? recommend(series, { pool, opponent, limit: 5 }) : [];
  $("recs").innerHTML = recs.length ? recs.map((r) =>
    `<button class="rec" data-id="${r.champion.id}"><span class="score">${r.score}</span>
      <span><b>${esc(r.champion.name)}</b> <span class="hint">${r.champion.role} · ${action.type} for ${esc(sideName)}</span>
      <span class="why">${r.reasons.map(esc).join(" · ")}</span></span></button>`).join("")
    : `<p class="hint">Draft complete. Review the macro plan, then lock the game.</p>`;
  $("analytics").innerHTML = analyticsHtml();
  drawScaling();
  $("sliders").innerHTML = SLIDERS.map(([key, label]) =>
    `<div class="slider-row"><label for="sl-${key}">${label}</label>
     <input id="sl-${key}" type="range" min="0" max="10" step="1" value="${opponent[key]}" data-key="${key}">
     <span>${opponent[key]}</span></div>`).join("");
  $("plan").innerHTML = planHtml();
  $("seriesBoard").innerHTML = seriesHtml();

  document.querySelectorAll(".champ:not(:disabled), .rec").forEach((el) =>
    el.addEventListener("click", () => act(el.dataset.id)));
  document.querySelectorAll("[data-role]").forEach((el) =>
    el.addEventListener("click", () => { roleFilter = el.dataset.role; render(); }));
  document.querySelectorAll("[data-game]").forEach((el) =>
    el.addEventListener("click", () => { series = { ...series, currentGame: Number(el.dataset.game) }; render(); }));
  document.querySelectorAll("input[type=range]").forEach((el) =>
    el.addEventListener("input", () => { opponent[el.dataset.key] = Number(el.value); save(); render(); }));
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!currentAction(game())) return;
    seconds = Math.max(0, seconds - 1);
    $("timer").textContent = seconds;
    $("timer").style.color = seconds <= 5 ? "var(--red)" : "var(--gold)";
  }, 1000);
}

// --- controls -------------------------------------------------------------
$("newSeries").addEventListener("click", () => {
  series = createSeries({
    format: Number($("format").value),
    fearless: $("fearless").checked,
    blueName: $("blueName").value.trim() || "Blue Side",
    redName: $("redName").value.trim() || "Red Side",
  });
  seconds = 30; showError(""); save(); render();
});
$("undo").addEventListener("click", () => { series = undoAction(series); seconds = 30; save(); render(); });
$("autoDraft").addEventListener("click", () => {
  try {
    while (currentAction(game())) {
      const [top] = recommend(series, { pool, opponent, limit: 1 });
      series = applyAction(series, top.champion.id, pool);
    }
    showError(""); save(); render();
  } catch (e) { showError(e.message); }
});
$("nextGame").addEventListener("click", () => {
  try {
    const winner = confirm(`Did ${series.blueName} win Game ${game().number}? OK = ${series.blueName}, Cancel = ${series.redName}`)
      ? "blue" : "red";
    series = advanceGame(series, winner);
    seconds = 30; showError(""); save(); render();
  } catch (e) { showError(e.message); }
});
$("search").addEventListener("input", render);
$("preset").innerHTML = Object.entries(OPPONENT_PRESETS)
  .map(([key, p]) => `<option value="${key}">${esc(p.label)}</option>`).join("");
$("preset").addEventListener("change", () => {
  opponent = { ...OPPONENT_PRESETS[$("preset").value] };
  save(); render();
});
$("importBtn").addEventListener("click", () => {
  try {
    pool = validatePoolImport(JSON.parse($("importText").value));
    series = createSeries({ format: Number($("format").value), fearless: $("fearless").checked,
      blueName: $("blueName").value.trim() || "Blue Side", redName: $("redName").value.trim() || "Red Side" });
    showError(`Imported ${pool.length} champions. New series started.`); save(); render();
  } catch (e) { showError(`Import failed: ${e.message}`); }
});
$("resetPool").addEventListener("click", () => { pool = DEFAULT_POOL; showError("Built-in pool restored."); save(); render(); });
$("exportBtn").addEventListener("click", () => {
  const out = $("exportOut");
  out.hidden = false;
  out.textContent = JSON.stringify(seriesSummary(series, pool), null, 2);
});
$("copyPlan").addEventListener("click", async () => {
  const plan = macroPlan(picksFor(game(), "blue"), picksFor(game(), "red"), opponent, pool);
  const text = `FearlessForge game plan — Game ${game().number}\nWin condition: ${plan.winCondition}\n` +
    `Objectives: ${plan.objectives.map((o) => `${o.name} ${o.priority}/10`).join(" · ")}\n` +
    plan.timeline.map((t) => `${t.window}: ${t.plan}`).join("\n");
  try { await navigator.clipboard.writeText(text); showError("Game plan copied."); }
  catch { showError("Clipboard unavailable — use Export series JSON."); }
});

// --- deterministic demo states for screenshots / video ---------------------
function demoState(mode) {
  series = createSeries({ format: 5, blueName: "Blue Side", redName: "Red Side" });
  opponent = { ...OPPONENT_PRESETS.earlySnowball };
  $("preset").value = "earlySnowball";
  const steps = { start: 0, bans: 6, mid: 13, full: 20 }[mode] ?? 0;
  for (let i = 0; i < steps; i++) {
    series = applyAction(series, recommend(series, { pool, opponent, limit: 1 })[0].champion.id, pool);
  }
  if (mode === "game2") {
    while (currentAction(game())) {
      series = applyAction(series, recommend(series, { pool, opponent, limit: 1 })[0].champion.id, pool);
    }
    series = advanceGame(series, "blue");
    for (let i = 0; i < 8; i++) {
      series = applyAction(series, recommend(series, { pool, opponent, limit: 1 })[0].champion.id, pool);
    }
  }
}

restore();
const demo = new URLSearchParams(location.search).get("demo");
if (demo) demoState(demo);
$("format").value = String(series.format);
$("fearless").checked = series.fearless;
$("blueName").value = series.blueName;
$("redName").value = series.redName;
render();
startTimer();
