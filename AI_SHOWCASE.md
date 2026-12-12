# AI Showcase — How FearlessForge was built with JetBrains + AI

*Bonus prize entry: Best AI-Powered Workflow Story. This is an honest account,
including the parts that did not work. Nothing here is staged.*

## The workflow in one line

An AI coding agent (Muse, directed by Bolaji Akande) designed and wrote the
code in a headless Linux workspace; **IntelliJ IDEA 2025.2.4 (Community
Edition)** was downloaded from JetBrains and used as the project's IDE —
project structure, code style, formatting and run configurations — and every
claim below was verified by running the thing, not by trusting the agent.

## What the AI did

1. **Rules first.** The agent read the official Cloud9 × JetBrains rules and
   picked Category 2 (LoL Macro Scouting & Draft Management, Fearless Draft
   blueprint) because it is fully buildable as a static web app — no GRID
   account, no sponsor account, no spend.
2. **Engine before UI.** It wrote a pure, dependency-free draft engine
   (`src/engine.mjs`): exact 20-action pro draft order, Fearless lockouts,
   explainable pick/ban scoring, composition profiling, macro-plan
   generation, roster-import validation. Then 15 Node tests — including a
   full recommendation-driven Fearless Bo5 asserting 50 unique picks — before
   any UI existed. Tests: **15/15 passing**.
3. **UI on top of the same engine.** Vanilla JS draft board, analytics,
   scouting sliders and series board import the identical module the tests
   exercise, so the demo cannot drift from the tested code.
4. **Original assets only.** The built-in pool is 75 invented archetype
   codenames with coaching-estimate stats. No Riot names/artwork, no stock
   music, no scraped data. Coaches import their own roster locally.

## What JetBrains did (verified, with limits)

- IntelliJ IDEA **2025.2.4 Community (build IC-252.27397.103)** was downloaded
  (1.2 GB tarball) and run headlessly in the build environment.
- The committed `.idea/` project — module file, per-project code style
  (`.idea/codeStyles/Project.xml`), inspection profile, and run
  configurations for **Engine Tests** and **Dev Server** — is the project's
  real IDE configuration, and the IDE generated `.idea/.gitignore` itself on
  first run, which is committed as evidence.
- IDEA's command-line formatter was run over the whole project with the
  project code style: `format.sh -r -s .idea/codeStyles/Project.xml`.
  It reformatted `index.html`. Honest limit: **Community Edition has no
  JavaScript/CSS language support** (that is WebStorm/Ultimate), so it
  reported those files "Skipped, not supported" — we did not pretend
  otherwise, and the JS/CSS style settings are committed ready for WebStorm
  or the All Products Pack licence from hackathon registration.
- A headless inspection run (`inspect.sh`) was attempted and failed in this
  environment (profile/tooling mismatch in Community); rather than fake a
  clean report, the inspection profile is committed for use in the GUI and
  correctness is evidenced by the test suite instead.
- **Junie and JetBrains Air were not used** — activating AI Ultimate needs a
  JetBrains licence/account, and this entry was deliberately built with zero
  new accounts and zero spend. The AI in this workflow is the external coding
  agent; the JetBrains contribution is the IDE project, code style,
  formatting and run configurations. If Bolaji activates the registration
  All Products Pack, the same `.idea/` opens in WebStorm with full JS
  inspections and Junie available — no migration needed.

## Where AI accelerated — and where a human still matters

- **Speed:** rules analysis → tested engine → UI → docs → demo assets in one
  working session. The Fearless semantics (picks locked for both teams, bans
  reusable) and draft order were encoded once, in tests, so the UI could not
  silently break them.
- **Verification over vibes:** every feature claim in the README maps to a
  test or a runnable demo state (`?demo=mid`, `?demo=game2`…). The agent was
  required to clone the published repo fresh and re-run tests before calling
  it done.
- **Human judgement kept:** category choice, honesty constraints (no fake
  JetBrains/Junie claims, no Riot IP, stats labelled as estimates), final
  review, Devpost/YouTube submission, and any winner paperwork are Bolaji's.
- **Known gaps, stated plainly:** archetype stats are estimates, not GRID
  data; screenshots/video frames are rendered from real engine output
  because the build sandbox's Chrome is policy-gated (the live site itself
  is the functioning demo); Community Edition formatting covered HTML only.

## Reproduce it

```bash
git clone https://github.com/Olori24/fearlessforge.git
cd fearlessforge && npm test && npm start   # http://localhost:8765
```

Open the folder in IntelliJ IDEA or WebStorm: the committed `.idea/` gives
you the code style, inspection profile and both run configurations
immediately.
