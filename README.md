# FearlessForge — LoL Macro Scouting & Fearless Draft Manager

**Cloud9 × JetBrains: Sky's The Limit — Category 2 (LoL): Macro Scouting & Draft Management System**

Fearless draft turned pro series into a memory test: across a Bo5, 50 different
champions get picked, none can repeat, and coaches still track it in
spreadsheets. FearlessForge replaces the spreadsheet with a draft board that
knows the rules, explains its recommendations, scouts the opponent's macro
identity, and writes the game plan — in the browser, with no account and no
server.

![Draft board mid-draft](assets/screenshot-mid.png)

## What it does

- **Exact pro draft order** — the standard 20-action sequence (Ban 1 → Pick 1 →
  Ban 2 → Pick 2), Bo1/Bo3/Bo5, 30-second pick clock, undo, auto-draft.
- **Fearless lockouts enforced in code** — every pick from earlier games is
  locked for *both* teams; bans stay available, exactly like the real format.
  Illegal actions are rejected with a coach-readable reason.
- **Explainable recommendations** — top-5 pick/ban suggestions with scores and
  plain-English reasons: role need, comp holes (engage/frontline/CC/waveclear),
  damage balance, synergy tags, counter-value vs the scouted opponent, and the
  Fearless cost of spending a flex pick early. No black box.
- **Composition analytics** — live identity detection (hard-engage,
  protect-the-carry, poke & siege, 1-3-1…), gap warnings, damage split, and an
  early→mid→late power-curve chart for both teams.
- **Opponent macro scouting** — presets (early snowball, scaling, split-push,
  5v5 teamfight…) plus 7 tendency sliders. Output: win condition, ranked
  objective priorities, a 0–14 / 14–25 / 25+ minute timeline plan, and danger
  warnings.
- **Series board + export** — every game's picks, the Fearless-locked list,
  JSON export, copyable game plan. State auto-saves in `localStorage`.
- **Bring your own roster** — import your real champion pool as JSON
  (validated: ≥20 champions, ≥3 per role, stats 0–10). Imported data never
  leaves the browser. The built-in pool uses 75 original archetype codenames
  (15 per role) — no Riot artwork or assets.

## Run it

No build step, no dependencies.

```bash
git clone https://github.com/Olori24/fearlessforge.git
cd fearlessforge
python3 -m http.server 8765   # or: npm start
# open http://localhost:8765
```

Or open the hosted demo (GitHub Pages) linked in the Devpost submission.
Demo states: `?demo=start|bans|mid|full|game2`.

## Test it

```bash
npm test        # node --test test/engine.test.mjs — 15 tests
```

Tests cover the exact draft order, Fearless lockout semantics (picks locked,
bans reusable), immutability, illegal-action rejection, recommendation
explainability and role-awareness, macro-plan generation, roster-import
validation, and a full recommendation-driven Fearless Bo5 (50 unique picks).

## Architecture

```
index.html / styles.css / app.js   UI (vanilla JS, no framework)
src/engine.mjs                     pure draft + scouting engine (browser & Node)
src/pool.mjs                       75-champion archetype pool
test/engine.test.mjs               15 Node tests, zero dependencies
.idea/                             JetBrains project (code style, run configs)
AI_SHOWCASE.md                     honest AI-workflow write-up (bonus prize)
```

The engine is a pure, immutable state machine: `applyAction` returns a new
series or throws; recommendations and macro plans are deterministic functions
of state + opponent profile. That is what makes the whole thing testable
headlessly and safe to run courtside on a laptop with no network.

## JetBrains tooling

Built and formatted with **IntelliJ IDEA 2025.2.4 (Community Edition)** — the
committed `.idea/` folder carries the project code style, inspection profile
and run configurations (Engine Tests, Dev Server). See
[AI_SHOWCASE.md](AI_SHOWCASE.md) for exactly how JetBrains + AI were used,
including what the free edition could not do.

## Methodology (Category 2 problem)

Spreadsheet draft prep fails in three places: (1) Fearless lockouts are
tracked by hand and mistakes surface mid-draft; (2) pick suggestions from
stats sites don't know *this* series, *this* opponent, or what spending a
champion now costs in Game 5; (3) the draft and the macro plan live in
different documents. FearlessForge models the series as state, scores every
legal action against comp fit + opponent identity + Fearless cost with
reasons a coach can argue with, and derives the objective timeline from the
same state — so draft, scouting and game plan can never disagree.

## Honesty notes

- Stats are coaching estimates for archetypes, not live GRID/Riot data
  (GRID was optional in this category and needs an account we chose not to
  create). Import your own pool for real scrims.
- Not affiliated with Riot Games, Cloud9 or JetBrains. No third-party
  artwork, names or music anywhere in the project or demo video.
- AI assistance is disclosed in full in [AI_SHOWCASE.md](AI_SHOWCASE.md).

## License

MIT © 2026 Bolaji Akande
