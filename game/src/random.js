// Seeded randomness: one seed = one mountain, one quest, every time.
export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedText) {
  let a = hashSeed(String(seedText)) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const chance = pct => Math.random() * 100 < pct;
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const irange = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
