// Built-in scouting pool.
//
// Original archetype codenames only — no Riot Games artwork, names or assets.
// A coach can import their own roster (JSON) from the UI; imported data stays
// in the browser. Stats are 0-10 coaching estimates, not live game data.
//
// Row format: [name, damage, early, mid, late, engage, peel, cc, waveclear,
//              mobility, frontline, tags]
// damage: "AD" | "AP" | "HY" (hybrid)

const ROWS = {
  Top: [
    ["Aegis Warden", "AD", 5, 7, 8, 8, 7, 8, 6, 3, 10, ["engage", "frontline", "teamfight"]],
    ["Rift Duelist", "AD", 7, 8, 7, 4, 2, 4, 7, 8, 4, ["split", "duelist", "side-lane"]],
    ["Stone Bulwark", "AP", 4, 7, 9, 7, 8, 9, 7, 2, 10, ["frontline", "peel", "scaling"]],
    ["Ember Bruiser", "AD", 8, 8, 6, 6, 3, 5, 6, 6, 6, ["early", "skirmish", "snowball"]],
    ["Void Reaver", "AP", 6, 8, 8, 5, 3, 6, 8, 7, 5, ["split", "waveclear", "flex"]],
    ["Iron Vanguard", "AD", 5, 8, 7, 9, 5, 8, 5, 5, 9, ["engage", "dive", "teamfight"]],
    ["Thorn Matriarch", "AP", 6, 7, 8, 6, 6, 7, 8, 4, 7, ["poke", "zone", "waveclear"]],
    ["Gale Skirmisher", "AD", 7, 7, 8, 4, 3, 3, 6, 10, 3, ["split", "mobility", "duelist"]],
    ["Dawn Paladin", "HY", 6, 7, 8, 6, 8, 6, 6, 5, 8, ["peel", "protect", "frontline"]],
    ["Abyssal Titan", "AP", 4, 6, 9, 8, 6, 9, 6, 3, 10, ["engage", "scaling", "teamfight"]],
    ["Scarlet Lancer", "AD", 8, 7, 6, 7, 2, 5, 5, 7, 5, ["early", "dive", "snowball"]],
    ["Frost Sentinel", "AP", 5, 7, 8, 5, 9, 8, 7, 3, 8, ["peel", "disengage", "zone"]],
    ["Sand Revenant", "HY", 6, 8, 7, 5, 4, 6, 9, 6, 6, ["waveclear", "split", "flex"]],
    ["Oathbound Giant", "AD", 4, 7, 9, 7, 7, 7, 6, 2, 10, ["frontline", "scaling", "protect"]],
    ["Night Huntress", "AD", 7, 8, 6, 5, 2, 4, 5, 9, 3, ["pick", "mobility", "skirmish"]],
  ],
  Jungle: [
    ["Skyfall Striker", "AD", 8, 8, 6, 8, 3, 7, 4, 8, 5, ["engage", "early", "dive"]],
    ["Mist Assassin", "AD", 7, 9, 6, 4, 1, 3, 4, 10, 2, ["pick", "snowball", "mobility"]],
    ["Rootbound Guardian", "AP", 5, 7, 8, 8, 8, 9, 5, 4, 9, ["engage", "peel", "frontline"]],
    ["Ember Wolf", "AD", 8, 7, 6, 6, 3, 5, 6, 7, 5, ["early", "skirmish", "objective"]],
    ["Tide Caller", "AP", 5, 8, 8, 7, 7, 8, 6, 5, 7, ["teamfight", "zone", "flex"]],
    ["Iron Boar", "AD", 6, 8, 7, 9, 5, 8, 4, 6, 9, ["engage", "frontline", "dive"]],
    ["Hextech Ranger", "HY", 6, 8, 7, 4, 4, 5, 7, 7, 4, ["poke", "objective", "waveclear"]],
    ["Shadow Panther", "AP", 7, 9, 7, 5, 2, 4, 5, 9, 3, ["pick", "mobility", "snowball"]],
    ["Dawn Herald", "HY", 5, 7, 9, 6, 9, 7, 5, 5, 7, ["protect", "scaling", "peel"]],
    ["Storm Rider", "AD", 7, 8, 7, 7, 3, 6, 5, 9, 4, ["dive", "skirmish", "mobility"]],
    ["Grave Warden", "AP", 5, 7, 9, 7, 6, 8, 6, 4, 8, ["scaling", "zone", "frontline"]],
    ["Feral Huntress", "AD", 9, 7, 5, 5, 2, 4, 5, 8, 4, ["early", "invade", "snowball"]],
    ["Crystal Scorpion", "HY", 5, 8, 8, 9, 6, 10, 4, 5, 9, ["pick", "engage", "frontline"]],
    ["Void Stalker", "AP", 6, 9, 7, 5, 3, 6, 6, 8, 4, ["pick", "flex", "skirmish"]],
    ["Oath Keeper", "AD", 5, 7, 8, 6, 8, 7, 5, 4, 8, ["peel", "protect", "objective"]],
  ],
  Mid: [
    ["Starfall Oracle", "AP", 5, 8, 10, 4, 6, 7, 9, 4, 2, ["scaling", "waveclear", "zone"]],
    ["Blade Dancer", "AD", 7, 9, 7, 6, 2, 4, 6, 10, 3, ["dive", "mobility", "skirmish"]],
    ["Hex Weaver", "AP", 6, 8, 8, 5, 5, 8, 8, 5, 3, ["poke", "zone", "pick"]],
    ["Ember Fox", "AP", 8, 8, 6, 5, 3, 6, 7, 9, 2, ["early", "pick", "mobility"]],
    ["Void Prophet", "AP", 5, 7, 10, 4, 5, 6, 10, 3, 2, ["scaling", "waveclear", "side-lane"]],
    ["Storm Sovereign", "AP", 6, 9, 8, 5, 4, 7, 8, 7, 3, ["teamfight", "poke", "flex"]],
    ["Iron Duelist", "AD", 8, 8, 7, 5, 2, 4, 7, 8, 4, ["split", "duelist", "early"]],
    ["Frost Queen", "AP", 5, 8, 9, 6, 7, 9, 9, 3, 3, ["zone", "peel", "waveclear"]],
    ["Shadow Blade", "AD", 7, 10, 6, 5, 1, 3, 6, 10, 2, ["pick", "snowball", "mobility"]],
    ["Dawn Invoker", "HY", 6, 8, 9, 5, 6, 7, 8, 5, 3, ["scaling", "teamfight", "flex"]],
    ["Tide Sorceress", "AP", 6, 8, 8, 7, 5, 8, 8, 6, 3, ["engage", "teamfight", "zone"]],
    ["Rune Sniper", "HY", 5, 8, 9, 3, 4, 5, 9, 4, 2, ["poke", "scaling", "waveclear"]],
    ["Night Herald", "AP", 7, 9, 7, 6, 3, 7, 7, 8, 3, ["roam", "pick", "skirmish"]],
    ["Stone Sage", "AP", 5, 7, 9, 5, 8, 8, 8, 3, 5, ["peel", "protect", "zone"]],
    ["Gale Assassin", "AD", 8, 9, 6, 4, 2, 3, 5, 10, 2, ["pick", "early", "mobility"]],
  ],
  ADC: [
    ["Dawn Marksman", "AD", 6, 7, 10, 2, 3, 3, 8, 4, 1, ["scaling", "hypercarry", "teamfight"]],
    ["Ember Gunner", "AD", 9, 8, 7, 3, 2, 4, 7, 6, 2, ["early", "lane", "snowball"]],
    ["Void Archer", "HY", 6, 8, 9, 3, 3, 5, 8, 6, 1, ["scaling", "poke", "flex"]],
    ["Storm Huntress", "AD", 7, 8, 8, 4, 3, 5, 7, 9, 2, ["mobility", "skirmish", "self-peel"]],
    ["Hex Artillerist", "HY", 5, 8, 9, 2, 2, 4, 10, 3, 1, ["poke", "waveclear", "scaling"]],
    ["Scarlet Duelist", "AD", 8, 9, 7, 4, 2, 3, 6, 8, 2, ["duelist", "early", "snowball"]],
    ["Frost Ranger", "AD", 6, 8, 8, 5, 4, 7, 7, 5, 2, ["pick", "utility", "zone"]],
    ["Night Sniper", "AD", 5, 8, 10, 2, 2, 4, 8, 4, 1, ["scaling", "hypercarry", "poke"]],
    ["Gale Runner", "AD", 7, 8, 8, 3, 3, 3, 7, 10, 1, ["mobility", "self-peel", "skirmish"]],
    ["Iron Cannoneer", "AD", 7, 8, 8, 4, 3, 6, 9, 4, 3, ["waveclear", "teamfight", "lane"]],
    ["Tide Harpooner", "HY", 7, 8, 7, 6, 4, 7, 6, 6, 3, ["pick", "early", "utility"]],
    ["Starlight Archer", "AP", 5, 8, 10, 3, 4, 5, 9, 5, 1, ["scaling", "poke", "waveclear"]],
    ["Ember Duelist", "AD", 8, 9, 7, 5, 2, 4, 6, 7, 2, ["dive", "snowball", "skirmish"]],
    ["Oathbound Ranger", "AD", 6, 7, 9, 3, 5, 5, 8, 5, 2, ["protect", "scaling", "utility"]],
    ["Shadow Crossbow", "AD", 7, 9, 8, 4, 2, 4, 7, 8, 2, ["pick", "mobility", "snowball"]],
  ],
  Support: [
    ["Aegis Guardian", "HY", 5, 7, 8, 9, 8, 9, 3, 5, 9, ["engage", "frontline", "peel"]],
    ["Dawn Enchanter", "AP", 5, 7, 9, 3, 10, 6, 5, 5, 2, ["protect", "scaling", "peel"]],
    ["Hook Reaver", "AD", 8, 7, 6, 8, 4, 9, 3, 5, 7, ["pick", "early", "engage"]],
    ["Mist Weaver", "AP", 6, 8, 8, 4, 8, 7, 6, 6, 3, ["poke", "peel", "zone"]],
    ["Iron Shieldmaiden", "AD", 6, 8, 7, 9, 7, 9, 3, 6, 9, ["engage", "dive", "frontline"]],
    ["Starlight Bard", "AP", 6, 8, 8, 5, 7, 7, 5, 8, 3, ["roam", "pick", "utility"]],
    ["Thorn Warden", "AP", 6, 7, 8, 7, 8, 9, 5, 4, 7, ["zone", "peel", "disengage"]],
    ["Ember Alchemist", "HY", 7, 8, 7, 5, 6, 7, 6, 7, 3, ["poke", "skirmish", "utility"]],
    ["Frost Oracle", "AP", 5, 7, 9, 4, 9, 8, 6, 4, 3, ["peel", "disengage", "scaling"]],
    ["Void Tentacle", "AP", 7, 8, 7, 7, 5, 9, 5, 4, 6, ["pick", "zone", "engage"]],
    ["Gale Trickster", "AP", 7, 8, 7, 5, 7, 6, 5, 10, 2, ["roam", "mobility", "pick"]],
    ["Oathbound Knight", "AD", 5, 7, 9, 6, 10, 7, 3, 5, 8, ["protect", "peel", "frontline"]],
    ["Storm Caller", "AP", 7, 8, 7, 6, 6, 8, 6, 6, 4, ["poke", "engage", "lane"]],
    ["Night Stalker", "AD", 8, 8, 6, 7, 3, 7, 3, 9, 4, ["pick", "roam", "early"]],
    ["Dawn Herald Support", "HY", 5, 8, 9, 6, 9, 7, 5, 5, 6, ["protect", "scaling", "teamfight"]],
  ],
};

export const ROLES = Object.keys(ROWS);

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const DEFAULT_POOL = ROLES.flatMap((role) =>
  ROWS[role].map(([name, damage, early, mid, late, engage, peel, cc, waveclear, mobility, frontline, tags]) => ({
    id: slug(name),
    name,
    role,
    damage,
    early,
    mid,
    late,
    engage,
    peel,
    cc,
    waveclear,
    mobility,
    frontline,
    tags: [...tags],
    comfort: 5,
  })),
);
