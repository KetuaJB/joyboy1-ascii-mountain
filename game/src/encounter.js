// Ordinary encounters: every fight is a tactical choice, priced on screen.
// Terrain behind the foe, the gear you carry, and your supplies all matter.
import { CREATURES, GEAR } from "./config.js";
import { tileAt, log } from "./world.js";

const TERRAIN = {
  "*": [5, "into thorn * — 5 dmg + stunned"],
  "~": [4, "into the stream ~ — 4 dmg + soaked/slow"],
  "^": [3, "against the peak ^ — 3 dmg"],
  "#": [3, "against rock # — 3 dmg + stunned"],
  "T": [2, "into the pines T — 2 dmg"],
};

export function choicesFor(s, foe) {
  const c = CREATURES[foe.kind];
  const dx = Math.sign(foe.x - s.px), dy = Math.sign(foe.y - s.py);
  const behind = tileAt(s, foe.x + dx, foe.y + dy);
  const shove = TERRAIN[behind] || [1, "onto open ground — only 1 dmg"];
  const staff = s.gear.has("staff") ? 2 : 0;
  const axe = s.gear.has("axe") ? 2 : 0;
  const strikeDmg = foe.kind === "s" ? 1 + axe : 3 + axe;
  const gearMove = gearChoice(s, foe);
  return [
    { key: "1", name: `STRIKE with ${s.gear.has("axe") ? "Ice Axe" : "bare hands"}`,
      detail: `${c.hit + 10}% to hit for ${strikeDmg} dmg${foe.kind === "s" ? " (stone armour!)" : ""} · it counters for ${c.dmg} if it lives`,
      act: () => strike(s, foe, c.hit + 10, strikeDmg) },
    { key: "2", name: `SHOVE it ${shove[1]}`,
      detail: `${80 + staff * 5}% to land · ${shove[0] + staff} dmg total · no counter if stunned/soaked`,
      act: () => shoveFoe(s, foe, dx, dy, shove[0] + staff, behind, 80 + staff * 5) },
    gearMove,
    { key: "4", name: foe.kind === "s" ? "BACK AWAY (it wants no food)" : `GIVE A RATION & walk past (${s.rations} left)`,
      detail: foe.kind === "s" ? "Retreat 2 tiles, spend 2 stamina, fight ends"
                               : "Fight ends, foe spared (+mercy), no HP lost",
      act: () => bribeOrRetreat(s, foe) },
  ];
}

function gearChoice(s, foe) {
  const has = id => s.gear.has(id);
  if (foe.kind === "w" && has("lantern"))
    return { key: "3", name: `FLASH THE LANTERN (${s.oil} oil)`,
      detail: "Wolf blinded: flees, no counter, no kill needed",
      act: () => { if (s.oil > 0) { s.oil--; endFoe(s, foe, "Lantern-light! The wolf flees blind into the pines."); } else log(s, "No oil left!"); } };
  if (foe.kind === "s" && has("salt"))
    return { key: "3", name: `THROW SALT (${s.salt} left)`,
      detail: "4 dmg through stone armour + it crumbles back, stunned",
      act: () => { if (s.salt > 0) { s.salt--; hurtFoe(s, foe, 4, "Salt cracks the stone sprite open"); foe.stun = 1; } else log(s, "Salt pouch is empty!"); } };
  if (foe.kind === "s" && has("mirror"))
    return { key: "3", name: "RAISE THE MIRROR SHIELD",
      detail: "Its own gaze reflects: 5 dmg, you take none",
      act: () => hurtFoe(s, foe, 5, "The sprite meets its own gaze in your mirror") };
  if (foe.kind === "g" && has("rope"))
    return { key: "3", name: "TRIP IT WITH YOUR ROPE",
      detail: "Goat-bandit falls: 3 dmg, drops a ration, stunned",
      act: () => { s.rations++; hurtFoe(s, foe, 3, "Rope around the ankles — down it goes, ration dropped"); foe.stun = 1; } };
  if (has("cloak"))
    return { key: "3", name: "SWIRL THE STORM CLOAK",
      detail: "Gust shoves it back 2 tiles; fight ends, spend 1 stamina",
      act: () => { s.stamina = Math.max(0, s.stamina - 1); endFoe(s, foe, "Your cloak's gust bowls it away down the pass."); } };
  const missing = GEAR.find(g => ["lantern", "salt", "mirror", "rope"].includes(g.id) && !has(g.id));
  return { key: "3", name: `NO GEAR ANSWER YET — need ${missing ? missing.name : "better gear"}`,
    detail: "Gear found in the pass opens this slot. Retreat and fetch it?",
    act: () => bribeOrRetreat(s, foe) };
}

function strike(s, foe, hitPct, dmg) {
  if (Math.random() * 100 < hitPct) hurtFoe(s, foe, dmg, `You strike the ${CREATURES[foe.kind].name}`);
  else log(s, `Your blow misses the ${CREATURES[foe.kind].name}!`);
  if (foe.hp > 0 && s.encounter) counter(s, foe);
}
function shoveFoe(s, foe, dx, dy, dmg, behind, pct) {
  if (Math.random() * 100 >= pct) { log(s, "The shove slips — it keeps its footing."); counter(s, foe); return; }
  const nx = foe.x + dx, ny = foe.y + dy;
  if (!["#", "^", "T"].includes(behind)) { foe.x = nx; foe.y = ny; }
  if (behind === "*" || behind === "#") foe.stun = 1;
  hurtFoe(s, foe, dmg, `Shoved ${behind === "*" ? "into thorn" : behind === "~" ? "into the stream" : "back hard"}`);
  if (foe.hp > 0 && !foe.stun && behind !== "~") counter(s, foe);
  else if (foe.hp > 0) log(s, `The ${CREATURES[foe.kind].name} is ${behind === "~" ? "soaked and slow" : "stunned"} — no counter. Walk on or finish it.`);
}
function bribeOrRetreat(s, foe) {
  if (foe.kind !== "s" && s.rations > 0) {
    s.rations--; s.spared++;
    endFoe(s, foe, `You share a ration. The ${CREATURES[foe.kind].name} lets you pass. Mercy noted.`);
  } else {
    s.stamina = Math.max(0, s.stamina - 2);
    s.px = Math.max(1, s.px - 2);
    s.encounter = null;
    log(s, "You back away down the path, breathing hard. It watches you go.");
  }
}
function counter(s, foe) {
  const dmg = CREATURES[foe.kind].dmg;
  s.hp -= dmg;
  log(s, `It counters for ${dmg} HP! You are at ${Math.max(0, s.hp)}/${s.maxHp}.`);
  if (foe.kind === "g" && s.rations > 0 && Math.random() < 0.5) { s.rations--; log(s, "The goat-bandit snatches a ration as it bites!"); }
  if (s.hp <= 0) { s.hp = 0; s.outcome = "death"; s.phase = "end"; s.encounter = null; }
}
function hurtFoe(s, foe, dmg, how) {
  foe.hp -= dmg;
  if (foe.hp <= 0) { s.kills++; endFoe(s, foe, `${how} — the ${CREATURES[foe.kind].name} is beaten. (${dmg} dmg)`); }
  else log(s, `${how} for ${dmg}. ${CREATURES[foe.kind].name} HP ${foe.hp}/${foe.maxHp} — choose again.`);
}
function endFoe(s, foe, msg) {
  s.foes = s.foes.filter(f => f !== foe);
  s.encounter = null;
  log(s, msg);
}
