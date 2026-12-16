// Static data: regions, gear, quests, creatures. The rules live in world/encounter.
export const W = 40, H = 21;

export const REGIONS = [
  "Trailhead Pines", "Ropebridge Falls", "Chasm of Bells",
  "Icefall Steps", "Lantern Cave", "Mirror Tarn",
  "Storm Ridge", "Thorn Saddle", "Summit Hollow",
];

// Gear found on the path; each piece opens a later gate AND changes a fight.
export const GEAR = [
  { id: "staff",  glyph: "/", name: "Walking Staff", region: 1, use: "Shove +2, sure footing" },
  { id: "rope",   glyph: "R", name: "Climbing Rope", region: 2, use: "Cross chasm · trip foes" },
  { id: "axe",    glyph: "A", name: "Ice Axe",       region: 3, use: "Break ice gate · strike +2" },
  { id: "lantern",glyph: "L", name: "Storm Lantern", region: 4, use: "Light cave · blind wolves" },
  { id: "salt",   glyph: "S", name: "Salt Pouch",    region: 5, use: "Repel sprites & curses" },
  { id: "mirror", glyph: "M", name: "Mirror Shield", region: 6, use: "Reflect a stone gaze" },
  { id: "cloak",  glyph: "C", name: "Storm Cloak",   region: 7, use: "Survive the changed pass" },
  { id: "key",    glyph: "K", name: "Summit Key",    region: 8, use: "Open Summit Hollow" },
];

// Leaving region n eastward needs this gear (found earlier on the path).
export const GATES = {
  3: { gear: "rope",    label: "the bell chasm needs your Rope" },
  4: { gear: "axe",     label: "the ice gate needs your Ice Axe" },
  5: { gear: "lantern", label: "the dark cave needs your Lantern" },
  7: { gear: "mirror",  label: "the gaze-statues need your Mirror Shield" },
  8: { gear: "key",     label: "Summit Hollow needs the Summit Key" },
};

export const QUESTS = [
  { id: "relic", verb: "RECOVER THE SUN RELIC", glyph: "✦",
    target: "the Sun Relic (✦) in Summit Hollow",
    clue: "True clue: the Relic rests in Region 9, past the Summit Key gate. Stone sprites guard it — salt and shoves beat blades there.",
    done: "You lift the Sun Relic. The whole pass shudders — and changes behind you." },
  { id: "curse", verb: "BREAK THE BELL CURSE", glyph: "Ω",
    target: "the Cursed Bell (Ω) in Summit Hollow",
    clue: "True clue: the Cursed Bell hangs in Region 9. Only salt thrown at its rope silences it; a blade makes it ring louder.",
    done: "Salt hisses on the bell-rope. The curse breaks — and the pass changes behind you." },
  { id: "beast", verb: "DRIVE OUT THE RIDGE BEAST", glyph: "B",
    target: "the Ridge Beast (B) in Summit Hollow",
    clue: "True clue: the Beast dens in Region 9 and fears lantern-light and salt. Shove it toward thorn or stream — never trade bites.",
    done: "Blinded and salt-stung, the Beast flees over the far ridge. The pass changes behind you." },
];

export const CREATURES = {
  w: { name: "pass wolf",    hp: 7,  dmg: 3, hit: 75, note: "fast; counters hard, fears lantern-light, loves rations" },
  g: { name: "goat-bandit",  hp: 8,  dmg: 2, hit: 80, note: "steals rations; sure-footed, easy to trip with a rope" },
  s: { name: "stone sprite", hp: 10, dmg: 2, hit: 55, note: "armoured: blades glance off; shoves, salt & mirrors hurt it" },
  c: { name: "storm crow",   hp: 5,  dmg: 2, hit: 85, note: "dives at your eyes; one good shove ends it" },
};

export const TILE_COLORS = {
  "@": "#c2410c", "#": "#44403c", "^": "#292524", "T": "#166534", "~": "#0284c7",
  "*": "#dc2626", ".": "#92400e", ",": "#84cc16", ":": "#d6d3d1", ">": "#b91c1c", "✦": "#d97706", "%": "#15803d",
  "<": "#b91c1c", "!": "#7c3aed", "w": "#7c2d12", "g": "#92400e", "s": "#44403c",
  "c": "#1e3a8a", "B": "#991b1b", "Ω": "#7c3aed", "H": "#15803d", "=": "#0369a1",
};
