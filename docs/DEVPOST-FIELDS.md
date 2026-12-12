# Devpost fields — paste-ready (Cloud9 × JetBrains, Category 2)

Deadline: **12 Jan 2027, 20:00 WAT** (11:00 PT). Parent registers/joins + submits;
nothing here has been submitted yet.

## Project name
FearlessForge — LoL Macro Scouting & Fearless Draft Manager

## Tagline (elevator pitch)
Fearless draft turned pro series into a memory test tracked in spreadsheets. FearlessForge is a draft board that enforces the rules, explains its pick/ban recommendations, scouts the opponent's macro identity, and writes the game plan.

## Category
Category 2 (LoL): Macro Scouting & Draft Management System — Modular Draft Organizer supporting Fearless Draft rules.

## About the project (description)
[Paste README.md sections "What it does" + "Methodology" — they are written for this field.]

Short version if a character limit bites:

FearlessForge replaces the draft spreadsheet. It enforces the exact 20-action pro draft order for Bo1/Bo3/Bo5, locks every earlier-game pick for both teams under Fearless rules (bans stay available, like the real format), and scores the top-5 pick/ban recommendations with plain-English reasons: role need, comp holes, damage balance, synergy, counter-value vs the scouted opponent, and the Fearless cost of spending a flex pick early. Opponent scouting presets + tendency sliders generate a win condition, ranked objective priorities and a 0–14/14–25/25+ minute timeline. Coaches can import their own roster as JSON (validated, never leaves the browser); the built-in pool is 75 original archetypes, so there is no Riot IP anywhere. Zero dependencies, 15 passing engine tests, state in localStorage.

## Built with
JavaScript (vanilla, ES modules), HTML, CSS, Node.js test runner, IntelliJ IDEA 2025.2.4 (Community Edition), GitHub Pages

## JetBrains tool used (required methodology note)
IntelliJ IDEA 2025.2.4 Community Edition — project structure, per-project code style, command-line formatting, inspection profile and run configurations, all committed in `.idea/`. Junie/Air were not used (no new accounts/spend by design); full honest account in AI_SHOWCASE.md.

## Links
- Code repository (public, MIT): https://github.com/Olori24/fearlessforge
- Working demo: https://olori24.github.io/fearlessforge/ (demo states: ?demo=mid, ?demo=game2)
- Demo video (public YouTube, <3 min, captioned): [PARENT: insert after upload]
- Bonus AI workflow story: https://github.com/Olori24/fearlessforge/blob/main/AI_SHOWCASE.md

## Testing instructions for judges
Open the demo link. Click any champion or recommendation to draft; or press "Auto-draft game", then "Lock game → next" to see Fearless lockouts in Game 2. Change the opponent preset/sliders to regenerate the macro plan. No login. Locally: `npm test` (15 tests) and `npm start`.

## Images to upload
assets/screenshot-start.png, assets/screenshot-mid.png, assets/screenshot-full.png, assets/screenshot-game2.png

## YouTube upload pack
- File: demo-assets/fearlessforge-demo.mp4 (70s, 1920×1080, captioned, silent track)
- Captions: demo-assets/fearlessforge-demo.srt
- Title: FearlessForge — LoL Fearless Draft & Macro Scouting Tool (Cloud9 × JetBrains Hackathon)
- Description: FearlessForge enforces Fearless-draft lockouts, explains pick/ban recommendations, scouts opponent macro identity and generates the game plan. Built for the Cloud9 × JetBrains Sky's The Limit hackathon, Category 2, with IntelliJ IDEA. Code (MIT): https://github.com/Olori24/fearlessforge Demo: https://olori24.github.io/fearlessforge/ Frames rendered from real engine output; no third-party music or artwork.
- Visibility: Public (required by rules)
- Optional upgrade before upload: add AI narration from demo-assets/segments.txt (TTS approval pending in build env) — captions already match the script.
