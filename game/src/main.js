// Main loop: keyboard turns, foe turns, gates, quest, return, death.
import { GATES, CREATURES } from "./config.js";
import { newGame, loadRegion, log, tileAt, foeAt, BLOCKED } from "./world.js";
import { choicesFor } from "./encounter.js";
import { render } from "./render.js";

const params = new URLSearchParams(location.search);
let s = newGame(params.get("seed") || "FALCON-97");

function foeTurns() {
  for (const f of s.foes) {
    if (f.stun > 0) { f.stun--; continue; }
    const dist = Math.abs(f.x - s.px) + Math.abs(f.y - s.py);
    if (dist > 8 || dist <= 1) continue;
    const steps = f.kind === "w" ? 1 : 1;
    for (let i = 0; i < steps; i++) {
      const dx = Math.sign(s.px - f.x), dy = Math.sign(s.py - f.y);
      const tryMove = (nx, ny) => {
        if (!BLOCKED.has(tileAt(s, nx, ny)) && !foeAt(s, nx, ny) && !(nx === s.px && ny === s.py)) { f.x = nx; f.y = ny; return true; }
        return false;
      };
      if (Math.abs(s.px - f.x) >= Math.abs(s.py - f.y)) { if (!tryMove(f.x + dx, f.y)) tryMove(f.x, f.y + dy); }
      else { if (!tryMove(f.x, f.y + dy)) tryMove(f.x + dx, f.y); }
    }
  }
  const near = s.foes.find(f => Math.abs(f.x - s.px) + Math.abs(f.y - s.py) === 1);
  if (near && !s.encounter) {
    s.encounter = near;
    log(s, `A ${CREATURES[near.kind].name} (${near.kind}) blocks the path! Choose a tactic — terrain and gear decide this.`);
  }
}

function move(dx, dy) {
  if (s.phase === "end" || s.encounter) return;
  const nx = s.px + dx, ny = s.py + dy;
  const foe = foeAt(s, nx, ny);
  if (foe) { s.encounter = foe; log(s, `You face the ${CREATURES[foe.kind].name}. Pick 1–4.`); render(s); return; }
  const tile = tileAt(s, nx, ny);
  if (tile === ">" && s.phase === "out") {
    const gate = GATES[s.region];
    if (gate && !s.gear.has(gate.gear)) { log(s, `Blocked: ${gate.label}. Backtrack and fetch it — gear gates the pass.`); render(s); return; }
    s.turns++; loadRegion(s, s.region + 1, "west");
    log(s, `Region ${s.region}/9: ${s.regionName}.`); render(s); return;
  }
  if (tile === "<") {
    s.turns++;
    if (s.phase === "return" && s.region === 1) return finish("victory");
    loadRegion(s, s.region - 1, "east");
    log(s, s.phase === "return" ? `Back into Region ${s.region} — changed: avalanche, risen water, thorn.` : `Back to Region ${s.region}: ${s.regionName}.`);
    render(s); return;
  }
  if (tile === "H") return finish("victory");
  if (BLOCKED.has(tile)) { log(s, tile === "T" ? "Pines block you. The path winds on." : "Solid mountain. Find the path."); render(s); return; }
  s.px = nx; s.py = ny; s.turns++;
  if (tile === "~") { s.stamina = Math.max(0, s.stamina - 1); log(s, "You ford the cold stream ~. Stamina -1."); }
  if (tile === "*") { s.hp -= 1; log(s, "Thorn * tears at you: -1 HP. Shove foes in here, don't walk in yourself."); if (s.hp <= 0) return finish("death"); }
  if (tile === "!") log(s, s.quest.clue);
  const item = s.items.find(i => i.x === nx && i.y === ny);
  if (item) {
    s.items = s.items.filter(i => i !== item);
    if (item.food) { s.rations++; log(s, "A cache in the changed pass: +1 ration."); }
    else { s.gear.add(item.gear.id); log(s, `Picked up ${item.gear.glyph} ${item.gear.name} — ${item.gear.use}.`); }
  }
  if (s.target && nx === s.target.x && ny === s.target.y) {
    s.target = null; s.phase = "return";
    log(s, s.quest.done);
    log(s, "RETURN: cross all 9 regions back to H. Avalanche, risen streams and thorn have changed the pass!");
    loadRegion(s, 9, "east");
    render(s); return;
  }
  if (s.turns % 6 === 0) s.stamina = Math.min(10, s.stamina + 1);
  foeTurns();
  render(s);
}

function finish(outcome) {
  s.outcome = outcome; s.phase = "end"; s.encounter = null;
  if (outcome === "death") s.hp = 0;
  log(s, outcome === "victory" ? "Home. The mountain lets you go — this time." : "Death ends the run.");
  render(s);
}

function choose(key) {
  if (!s.encounter) return;
  const choice = choicesFor(s, s.encounter).find(c => c.key === key);
  if (!choice) return;
  s.turns++;
  choice.act();
  if (s.phase !== "end" && !s.encounter) foeTurns();
  render(s);
}

// Screenshot states (?shot=): real game states, arranged for the camera.
function applyShot(shot) {
  if (shot === "encounter") {
    s.visited = new Set([1, 2, 3, 4, 5]);
    s.gear = new Set(["staff", "rope", "axe", "lantern"]);
    loadRegion(s, 5, "west");
    s.hp = 16; s.turns = 84;
    // Wolf beside thorn: shove vs lantern vs strike vs ration, all priced.
    s.px = 18; s.py = 10;
    for (let y = 8; y <= 12; y++) for (let x = 15; x <= 22; x++) s.grid[y][x] = ".";
    s.grid[10][20] = "*"; s.grid[9][20] = "*"; s.grid[11][20] = "~"; s.grid[10][21] = "^";
    s.foes = [{ x: 19, y: 10, kind: "w", hp: 7, maxHp: 7, stun: 0, id: 0 },
              { x: 26, y: 7, kind: "s", hp: 10, maxHp: 10, stun: 0, id: 1 }];
    s.encounter = s.foes[0];
    s.log = ["A pass wolf (w) blocks the path — thorn * behind it, stream ~ below.",
             "Your lantern, rope and rations all answer differently. Choose."];
  } else if (shot === "return") {
    s.visited = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    s.gear = new Set(["staff", "rope", "axe", "lantern", "salt", "mirror", "cloak", "key"]);
    s.phase = "return"; s.hp = 13; s.turns = 231; s.kills = 6; s.spared = 2;
    loadRegion(s, 6, "east");
    s.log = ["RETURN — the pass has changed: avalanche # buried the old road.",
             "Streams rose, thorn spread, new foes hunt. Reach H in Region 1."];
  } else if (shot === "end") {
    s.visited = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    s.gear = new Set(["staff", "rope", "axe", "lantern", "salt", "mirror", "cloak", "key"]);
    s.phase = "return"; s.hp = 9; s.turns = 312; s.kills = 8; s.spared = 3; s.rations = 1;
    loadRegion(s, 1, "east");
    finish("victory");
  } else {
    s.log = ["Region 1/9 Trailhead Pines. Follow the path east (>) through 9 regions.",
             s.quest.clue];
  }
}
applyShot(params.get("shot") || "start");
render(s);

addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "n") { location.search = `?seed=MTN-${Math.floor(Math.random() * 90000 + 10000)}`; return; }
  if (s.encounter && ["1", "2", "3", "4"].includes(k)) { choose(k); return; }
  const dirs = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
                 arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };
  if (dirs[k]) { e.preventDefault(); move(...dirs[k]); }
  else if (k === ".") { s.turns++; foeTurns(); render(s); }
  else if (k === "e" && s.rations > 0 && s.phase !== "end") {
    s.rations--; s.hp = Math.min(s.maxHp, s.hp + 6); s.turns++;
    log(s, `You eat a ration: HP ${s.hp}/${s.maxHp}.`); foeTurns(); render(s);
  }
});
document.getElementById("encounter").addEventListener("click", e => {
  const btn = e.target.closest("[data-key]");
  if (btn) choose(btn.dataset.key);
});
window.__game = s; // for local playtesting
