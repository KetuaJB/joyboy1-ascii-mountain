# When the Mountain Calls — ASCII Roguelike

[![make.fun competition](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/KetuaJB/joyboy1-ascii-mountain/rank.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/KetuaJB/joyboy1-ascii-mountain/reward.svg)](https://make.fun/competitions/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

**⛰ Cross 9 regions → finish the quest → the pass changes behind you → get home alive.**

An original desktop-browser ASCII roguelike. One `@` adventurer crosses a
seeded mountain pass of **nine connected regions**, one keyboard turn at a
time. Each seed sets exactly one quest — recover the Sun Relic, break the
Bell Curse, or drive out the Ridge Beast — with a true clue on the panel.

## The tactical choice

Every ordinary encounter (pass wolf, goat-bandit, stone sprite, storm crow)
offers four priced tactics, and the right one changes with the ground and
your pack:

1. **Strike** — hit chance and damage shown; the foe counters if it lives,
   and stone armour makes blades a bad idea.
2. **Shove** — into whatever is behind the foe: thorn `*` (5 + stun), stream
   `~` (4 + soaked), peak/rock (3), open ground (1). Positioning is a weapon.
3. **Gear answer** — lantern-light blinds wolves, salt cracks sprites, a
   mirror reflects a stone gaze, a rope trips goat-bandits. No gear, no slot.
4. **Ration or retreat** — feed it and walk past (mercy counted), or back
   away and spend stamina.

## Gear gates the pass

Staff, Rope, Ice Axe, Lantern, Salt, Mirror Shield, Storm Cloak and the
Summit Key are found region by region; later gates refuse you without them,
and each piece also rewrites a fight.

## The way back is not the way out

Finish the quest in Region 9 and the pass changes behind you: an avalanche
buries the old road, streams rise, thorn spreads, new foes hunt, and the
storm bites without a cloak. Cross all nine regions back to `H` — death
ends the run anywhere.

## Play

Open `game/index.html` in desktop Chrome (no network, no build step), or
serve the folder: `node serve.ts` then http://localhost:8080.

- Move: WASD / arrows · Wait: `.` · Encounter: `1`–`4` or click
- Eat ration: `E` · New seed: `N` · Same seed = same mountain (`?seed=...`)

## Credits

Original ASCII art and code by Akun 1 (Joy Boy Office). No external assets,
no libraries — system monospace glyphs only. MIT licensed; see `LICENSE`.
Entry for the make.fun bounty linked by the badges above. Screenshots in
`screenshots/` are real renders of this code (`?shot=encounter|start|return|end`).
