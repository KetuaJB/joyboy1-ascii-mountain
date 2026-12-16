// Rendering: one bright screen — map left, every fact a judge needs right.
import { W, H, REGIONS, GEAR, GATES, CREATURES, TILE_COLORS } from "./config.js";
import { choicesFor } from "./encounter.js";

const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const gearName = id => GEAR.find(g => g.id === id).name;

export function render(s) {
  document.getElementById("questbar").innerHTML =
    `QUEST: <b>${s.quest.verb}</b> — ${esc(s.quest.target)} · then RETURN to Trailhead (H)`;
  document.getElementById("regionline").innerHTML =
    `<span>REGION ${s.region}/9 · ${esc(s.regionName)}</span>` +
    `<span class="phase">${s.phase === "return" ? "⚠ RETURN — THE PASS HAS CHANGED" : s.phase === "end" ? "RUN OVER" : "OUTWARD →"}</span>`;
  const hook = document.getElementById("hook");
  hook.textContent = s.encounter
    ? `⚔ ${CREATURES[s.encounter.kind].name.toUpperCase()} BLOCKS YOU — SHOVE · GEAR · FEED · FLEE: TERRAIN DECIDES!`
    : s.phase === "return" ? "⚠ QUEST DONE — THE PASS HAS CHANGED! CROSS 9 REGIONS BACK HOME TO H"
    : s.phase === "end" ? (s.outcome === "victory" ? "🏆 YOU CAME HOME — NEW SEED, NEW MOUNTAIN (N)" : "💀 THE MOUNTAIN KEEPS YOU — NEW SEED, NEW MOUNTAIN (N)")
    : `⛰ CROSS 9 REGIONS → ${s.quest.verb} → THE PASS CHANGES → GET HOME`;
  renderMap(s);
  document.getElementById("legend").innerHTML =
    `<b style="color:#fff;background:#ea580c;border-radius:5px;padding:0 6px">@ YOU</b> <b style="color:#fff;background:#dc2626;border-radius:5px;padding:0 6px">FOE</b> <b style="color:#dc2626">* thorn — shove foes in!</b> · <b style="color:#0284c7">~ stream</b> · T pine · ^ peak · <b>&gt; next</b> · gold = GEAR`;
  renderPanel(s);
  renderEncounter(s);
  // During a fight the choice card takes the log's space — all 4 tactics visible.
  document.getElementById("logcard").style.display = s.encounter ? "none" : "block";
  document.getElementById("log").innerHTML = s.log.map(m => `<div>${esc(m)}</div>`).join("");
  renderOverlay(s);
}

function renderMap(s) {
  const cells = s.grid.map(row => row.slice());
  for (const it of s.items) cells[it.y][it.x] = it.glyph;
  if (s.target) cells[s.target.y][s.target.x] = s.target.glyph;
  for (const f of s.foes) cells[f.y][f.x] = f.kind;
  cells[s.py][s.px] = "@";
  let html = "";
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ch = cells[y][x];
      const isGear = s.items.some(i => i.x === x && i.y === y);
      const col = isGear ? "#b45309" : (TILE_COLORS[ch] || "#44403c");
      const isFoe = s.foes.some(f => f.x === x && f.y === y);
      const dim = (ch === ":" || ch === ",") ? "opacity:.32;" : "";
      const bg = ch === "@" ? "background:#ea580c;color:#fff;border-radius:5px;box-shadow:0 0 0 3px #9a3412;"
        : isGear ? "background:#facc15;color:#713f12;border-radius:5px;box-shadow:0 0 0 2px #b45309;"
        : isFoe ? "background:#dc2626;color:#fff;border-radius:5px;box-shadow:0 0 0 3px #7f1d1d;"
        : (ch === ">" || ch === "<" || ch === "H" || ch === "Ω" || ch === "✦" || ch === "B") ? "background:#fef08a;border-radius:5px;box-shadow:0 0 0 2px #b91c1c;"
        : ch === "." ? "background:#fde9c8;" : "";
      html += `<span style="color:${col};${dim}${bg}">${esc(ch)}</span>`;
    }
    html += "\n";
  }
  document.getElementById("map").innerHTML = html;
}

function renderPanel(s) {
  const dots = REGIONS.map((_, i) => {
    const n = i + 1;
    const cls = n === s.region ? "here" : s.visited.has(n) ? "done" : "todo";
    return `<span class="${cls}">${n}</span>`;
  }).join(" → ");
  const gate = s.phase === "out" ? GATES[s.region] : null;
  const gateLine = gate
    ? `<div>🚪 Gate ahead: ${gate.label} — <b>${s.gear.has(gate.gear) ? "✓ you carry it" : "✗ FIND IT FIRST"}</b></div>` : "";
  const changed = s.phase === "return"
    ? `<div style="color:#b91c1c"><b>Changed pass:</b> avalanche # buried the old road, streams ~ rose, thorn * spread, new foes hunt. ${s.gear.has("cloak") ? "Storm Cloak ✓" : "No cloak — storm bites!"}</div>` : "";
  const shownGear = s.encounter ? GEAR.filter(g => s.gear.has(g.id)) : GEAR;
  const gear = shownGear.map(g => s.gear.has(g.id)
    ? `<span title="${g.use}">${g.glyph} ${g.name}</span>`
    : `<span class="miss">${g.glyph} ${g.name} (R${g.region})</span>`).join("")
    + (s.encounter ? ` <span class="miss">+${GEAR.length - shownGear.length} not yet found</span>` : "");
  document.getElementById("panel").innerHTML = `
    <h2>🧭 SEED · REGION · QUEST · CLUE · GEAR</h2>
    <div><b>Seed:</b> <code>${esc(s.seed)}</code> &nbsp;<b>Turn:</b> ${s.turns} &nbsp;<b>Region:</b> ${s.region} of 9</div>
    <div id="regions">${dots}</div>
    ${s.encounter ? "" : `<div style="font-size:17px"><b>Quest:</b> <b style="color:#b91c1c">${s.quest.verb}</b> — ${esc(s.quest.target)}</div>
    <div>💡 ${esc(s.quest.clue)}</div>
    ${gateLine}${changed}`}
    <div style="margin-top:4px"><b>HP</b> ${s.hp}/${s.maxHp} <span class="bar"><i style="width:${100 * s.hp / s.maxHp}%"></i></span>
      <b>Stamina</b> ${s.stamina}/10 <span class="bar st"><i style="width:${10 * s.stamina}%"></i></span></div>
    <div>🍞 Rations ${s.rations} (E = eat +6 HP) · 🪔 Oil ${s.oil} · 🧂 Salt ${s.salt} · ⚔ Beaten ${s.kills} · 🤝 Spared ${s.spared}</div>
    <div id="gear"><b>Gear:</b><br>${gear}</div>`;
}

function renderEncounter(s) {
  const box = document.getElementById("encounter");
  if (!s.encounter) { box.style.display = "none"; box.innerHTML = ""; return; }
  const foe = s.encounter, c = CREATURES[foe.kind];
  box.style.display = "block";
  box.innerHTML = `<h2>⚔ ${c.name.toUpperCase()} (${foe.kind}) — HP ${foe.hp}/${foe.maxHp}</h2>
    <div><i>${c.note}.</i> <b>Pick your tactic (1–4):</b></div>` +
    choicesFor(s, foe).map(ch =>
      `<button class="choice" data-key="${ch.key}"><span class="key">${ch.key}</span>${esc(ch.name)}<small>${esc(ch.detail)}</small></button>`).join("");
}

function renderOverlay(s) {
  const o = document.getElementById("overlay");
  if (s.phase !== "end") { o.style.display = "none"; return; }
  const win = s.outcome === "victory";
  o.style.display = "block";
  o.innerHTML = `
    <div class="big">${win ? "@ ✦ H ✦ @" : "^ † ^"}</div>
    <h2>${win ? "🏆 YOU CAME HOME" : "💀 THE MOUNTAIN KEEPS YOU"}</h2>
    <p>${win
      ? `Quest complete: <b>${s.quest.verb}</b> — and you crossed the <b>changed pass</b> back to Trailhead alive.`
      : `Death ends the run in Region ${s.region} (${esc(s.regionName)}). The quest — ${s.quest.verb} — goes unfinished.`}</p>
    <p>Seed <code>${esc(s.seed)}</code> · Turns ${s.turns} · HP left ${s.hp}/${s.maxHp}<br>
       Gear carried: ${[...s.gear].map(gearName).join(", ") || "none"}<br>
       Foes beaten ${s.kills} · spared ${s.spared} · rations left ${s.rations}</p>
    <p>Press <b>N</b> for a new seed — a new mountain, a new quest.</p>
    <p style="font-size:15px">Credits: original ASCII art &amp; code by Akun 1. No external assets; system monospace glyphs only.</p>`;
}
