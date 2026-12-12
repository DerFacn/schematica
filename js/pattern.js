// Block patterns: turn a list of blocks into a function (x,y,z) -> block id.
import { normalizeId } from './blocks.js';

export const PATTERNS = {
  single: 'Один блок (поточний)',
  mix: 'Випадковий мікс (за вагами)',
  checker: 'Шахівниця (чергування)',
  stripes: 'Смуги вздовж осі',
  gradient: 'Градієнт по висоті (знизу → вгору)',
};

/** "id weight" per line (weight optional) -> [[id, weight], ...] */
export function parseList(text) {
  return String(text || '').split(/[\n;]/).map(s => s.trim()).filter(Boolean).map(line => {
    const m = line.split(/[\s,=*]+/).filter(Boolean);
    const w = m.length > 1 && isFinite(+m[m.length - 1]) ? +m.pop() : 1;
    return [normalizeId(m.join('')), Math.max(0, w)];
  }).filter(([id, w]) => id && w > 0);
}

// deterministic per-block random in [0,1): previews and re-applies give the same result
export function hash3(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144269504) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** spec: { type, list (text), axis: 0|1|2, period, y0, y1, dither, seed }, fallback block id */
export function makePattern(spec, fallback) {
  const list = parseList(spec.list);
  if (spec.type === 'single' || !list.length) return fallback;
  const ids = list.map(l => l[0]);
  const n = ids.length;
  const seed = spec.seed | 0;
  switch (spec.type) {
    case 'mix': {
      const total = list.reduce((a, l) => a + l[1], 0);
      const cum = []; let c = 0; for (const [, w] of list) { c += w / total; cum.push(c); }
      return (x, y, z) => { const r = hash3(x, y, z, seed); for (let i = 0; i < n; i++) if (r < cum[i]) return ids[i]; return ids[n - 1]; };
    }
    case 'checker': return (x, y, z) => ids[(((x + y + z) % n) + n) % n];
    case 'stripes': {
      const ax = spec.axis | 0, per = Math.max(1, spec.period | 0);
      return (x, y, z) => { const v = [x, y, z][ax]; return ids[((Math.floor(v / per) % n) + n) % n]; };
    }
    case 'gradient': {
      const y0 = spec.y0 ?? 0, y1 = spec.y1 ?? 32, dither = spec.dither ?? 0.6;
      return (x, y, z) => {
        const t = (y - y0 + 0.5) / Math.max(1, y1 - y0 + 1);
        let i = Math.floor(t * n + (hash3(x, y, z, seed) - 0.5) * dither);
        return ids[Math.min(n - 1, Math.max(0, i))];
      };
    }
  }
  return fallback;
}
