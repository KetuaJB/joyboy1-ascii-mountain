// World generation: nine seeded regions, and the changed pass on the way back.
import { W, H, REGIONS, GEAR, QUESTS, CREATURES } from "./config.js";
import { makeRng, hashSeed, irange } from "./random.js";

export function newGame(seed) {
  const quest = QUESTS[hashSeed(seed) % QUESTS.length];
  const s = {
    seed, quest, region: 1, phase: "out", // out -> return -> end
    hp: 20, maxHp: 20, stamina: 10, rations: 3, oil: 3, salt: 3,
    gear: new Set(), turns: 0, kills: 0, spared: 0, outcome: null,
    log: [`The mountain calls. Quest: ${quest.verb}.`, quest.clue],
    encounter: null, visited: new Set([1]),
  };
  loadRegion(s, 1, "west");
  return s;
}

export function loadRegion(s, region, enterFrom) {
  s.region = region;
  s.visited.add(region);
  const changed = s.phase === "return";
  const rng = makeRng(`${s.seed}|r${region}|${changed ? "back" : "out"}`);
  const grid = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) row.push("#");
      else {
        const r = rng();
        row.push(r < 0.16 ? "^" : r < 0.34 ? "T" : r < 0.42 ? "~" : r < 0.50 ? "*" : r < 0.68 ? "," : ":");
      }
    }
    grid.push(row);
  }
  // Carve a winding readable path west->east; on the return an avalanche
  // buries the old line and the safe way bends the other way.
  let py = changed ? 4 : H - 5;
  const path = [];
  for (let x = 1; x < W - 1; x++) {
    if (x > 2 && x < W - 3 && rng() < 0.45) py += rng() < 0.5 ? -1 : 1;
    py = Math.max(2, Math.min(H - 3, py));
    for (let dy = -1; dy <= 1; dy++) grid[py + dy][x] = dy === 0 ? "." : (rng() < 0.5 ? "," : ".");
    path.push([x, py]);
  }
  if (changed) {
    // Avalanche + risen stream + thorn spread: the old road is gone.
    for (let i = 0; i < 26; i++) grid[irange(rng, 2, H - 3)][irange(rng, 4, W - 5)] = "#";
    for (let i = 0; i < 22; i++) grid[irange(rng, 2, H - 3)][irange(rng, 3, W - 4)] = "~";
    for (let i = 0; i < 18; i++) grid[irange(rng, 2, H - 3)][irange(rng, 3, W - 4)] = "*";
    for (const [x, y] of path) if (grid[y][x] === "#") grid[y][x] = "."; // new line stays walkable
  }
  const midY = path[Math.floor(path.length / 2)][1];
  grid[path[0][1]][0] = region === 1 ? (changed ? "H" : "#") : "<";
  grid[path[path.length - 1][1]][W - 1] = region === 9 ? "#" : ">";
  if (region === 1 && !changed) grid[path[0][1]][1] = "!";
  // Gear sits on the path where the seed put it — you must decide to carry it.
  s.items = [];
  const gearHere = GEAR.find(g => g.region === region);
  if (gearHere && !s.gear.has(gearHere.id) && !changed) {
    const [gx, gy] = path[Math.floor(path.length * 0.62)];
    s.items.push({ x: gx, y: gy, glyph: gearHere.glyph, gear: gearHere });
  }
  if (changed && region % 3 === 0) {
    const [gx, gy] = path[Math.floor(path.length * 0.4)];
    s.items.push({ x: gx, y: gy, glyph: "%", food: true });
  }
  // The quest target waits in Summit Hollow.
  s.target = null;
  if (region === 9 && s.phase === "out") {
    const [tx, ty] = path[path.length - 3];
    s.target = { x: tx, y: ty, glyph: s.quest.glyph };
    grid[ty][tx] = ".";
  }
  // Ordinary creatures — the tactical heart of the game.
  s.foes = [];
  const kinds = region <= 2 ? ["w", "c"] : region <= 5 ? ["w", "g", "s"] : ["g", "s", "c", "w"];
  const count = region === 9 ? 2 : 2 + (region > 4 ? 1 : 0) + (changed ? 1 : 0);
  for (let i = 0; i < count; i++) {
    const [fx, fy] = path[irange(rng, 8, path.length - 4)];
    const kind = kinds[irange(rng, 0, kinds.length - 1)];
    if (!s.foes.some(f => f.x === fx && f.y === fy) && !s.items.some(i => i.x === fx && i.y === fy)
        && !(s.target && s.target.x === fx && s.target.y === fy))
      s.foes.push({ x: fx, y: fy, kind, hp: CREATURES[kind].hp, maxHp: CREATURES[kind].hp, stun: 0, id: i });
  }
  const start = enterFrom === "east" ? path[path.length - 2] : path[1];
  s.px = start[0]; s.py = start[1];
  s.grid = grid; s.pathY = midY;
  s.regionName = REGIONS[region - 1];
  if (changed && !s.gear.has("cloak") && region >= 6) {
    s.hp -= 1;
    log(s, "Storm on the changed pass bites for 1 HP — no Storm Cloak.");
  }
  return s;
}

export function log(s, msg) { s.log.unshift(msg); s.log = s.log.slice(0, 4); }
export const tileAt = (s, x, y) => (s.grid[y] && s.grid[y][x]) || "#";
export const foeAt = (s, x, y) => s.foes.find(f => f.x === x && f.y === y);
export const BLOCKED = new Set(["#", "^", "T"]);
