// Block patterns: turn a list of blocks into a function (x,y,z) -> block id.
import { normalizeId } from './blocks.js';

export const PATTERNS = {
  single: 'Один блок (поточний)',
  mix: 'Випадковий мікс (за вагами)',
  checker: 'Шахівниця (чергування)',
  stripes: 'Смуги вздовж осі',
  gradient: 'Градієнт по висоті (знизу → вгору)',
  blend: 'Градієнт із шумом і міксом (дорога, перехід)',
  height: 'Мапа висот (плями з переходами)',
};
/** which plane the height map lies in */
export const HEIGHT_PLANES = { xz: 'Згори (X–Z, підлога, земля)', xy: 'Стіна X–Y', zy: 'Стіна Z–Y', xyz: 'Об’ємно (3D)' };
/** directions of the noisy gradient */
export const BLEND_DIRS = {
  x: 'Уздовж X', z: 'Уздовж Z', y: 'По висоті (Y)',
  acrossX: 'Від середини до країв по X (дорога вздовж Z)', acrossZ: 'Від середини до країв по Z (дорога вздовж X)',
  radial: 'Від центру по колу',
};

/** gradient stops: one line per stop, a stop can be a mix "id weight | id weight" */
export function parseStops(text) {
  return String(text || '').split(/[\n;]/).map(s => s.trim()).filter(Boolean)
    .map(line => parseList(line.split('|').join('\n'))).filter(st => st.length);
}

/** smooth 3D value noise in [0,1] (two octaves), cell size = scale blocks */
export function valueNoise(x, y, z, scale, seed) {
  const one = (x, y, z, sd) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), fx = x - x0, fy = y - y0, fz = z - z0;
    const s = t => t * t * (3 - 2 * t), u = s(fx), v = s(fy), w = s(fz);
    const h = (i, j, k) => hash3(x0 + i, y0 + j, z0 + k, sd);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
  };
  const k = 1 / Math.max(0.5, scale);
  return (one(x * k, y * k, z * k, seed + 11) * 2 + one(x * k * 2.3, y * k * 2.3, z * k * 2.3, seed + 23)) / 3;
}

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

/** spec: { type, list (text), axis: 0|1|2, period, y0, y1, dither, seed, dir, a0, a1, cx, cz, r, nscale, noise }, fallback block id */
export function makePattern(spec, fallback) {
  if (spec.type === 'blend') return makeBlend(spec, fallback);
  if (spec.type === 'height') return makeHeight(spec, fallback);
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

/** noisy gradient: the position along a direction picks a stop (with a smooth noise that makes the border
    wavy and a per-block jitter), then a weighted random block of that stop — e.g. a road: dirt path in the
    middle, coarse dirt and gravel towards the edges, grass at the very edge */
function makeBlend(spec, fallback) {
  const stops = parseStops(spec.list);
  if (!stops.length) return fallback;
  const n = stops.length, seed = spec.seed | 0;
  const cum = stops.map(st => { const tot = st.reduce((a, l) => a + l[1], 0); let c = 0; return st.map(([, w]) => (c += w / tot)); });
  const a0 = +spec.a0 || 0, a1 = +spec.a1 || 0, span = Math.max(1, Math.abs(a1 - a0) + 1), lo = Math.min(a0, a1), rev = a1 < a0;
  const mid = (a0 + a1) / 2, half = Math.max(0.5, span / 2);
  const cx = +spec.cx || 0, cz = +spec.cz || 0, R = Math.max(1, +spec.r || 1);
  const noise = spec.noise ?? 0.35, nscale = spec.nscale ?? 6, dither = spec.dither ?? 0.3;
  const pos = (x, y, z) => {
    switch (spec.dir) {
      case 'y': return (y - lo + 0.5) / span;
      case 'z': return (z - lo + 0.5) / span;
      case 'acrossX': return Math.abs(x + 0.5 - (mid + 0.5)) / half;
      case 'acrossZ': return Math.abs(z + 0.5 - (mid + 0.5)) / half;
      case 'radial': return Math.hypot(x + 0.5 - cx - 0.5, z + 0.5 - cz - 0.5) / R;
      default: return (x - lo + 0.5) / span;
    }
  };
  return (x, y, z) => {
    let t = pos(x, y, z);
    if (rev && (spec.dir === 'x' || spec.dir === 'y' || spec.dir === 'z' || !spec.dir)) t = 1 - t;
    t += (valueNoise(x, y, z, nscale, seed) - 0.5) * noise * 2 + (hash3(x, y, z, seed + 7) - 0.5) * dither / n;
    const i = Math.min(n - 1, Math.max(0, Math.floor(t * n)));
    const r = hash3(x, y, z, seed + 101 + i), c = cum[i];
    for (let j = 0; j < c.length; j++) if (r < c[j]) return stops[i][j][0];
    return stops[i][c.length - 1][0];
  };
}

/** height map: fractal noise 0..1 -> level; blocks listed from the lowest (heaviest) to the highest (lightest).
    Gives patches of the end blocks with gradient rings of the middle ones between them. */
export function heightValue(spec) {
  const scale = Math.max(1, +spec.hscale || 12), oct = Math.max(1, Math.min(6, spec.octaves | 0 || 3));
  const rough = spec.rough ?? 0.5, seed = spec.seed | 0, plane = spec.plane || 'xz';
  const contrast = spec.contrast ?? 1, bias = spec.bias ?? 0;
  let norm = 0; for (let o = 0, a = 1; o < oct; o++, a *= rough) norm += a;
  return (x, y, z) => {
    const p = plane === 'xy' ? [x, y, 0] : plane === 'zy' ? [z, y, 0] : plane === 'xyz' ? [x, y, z] : [x, z, 0];
    let h = 0;
    for (let o = 0, a = 1, f = 1; o < oct; o++, a *= rough, f *= 2.03)
      h += a * valueNoise(p[0] * f + o * 17.3, p[1] * f - o * 9.1, p[2] * f, scale, seed + o * 31);
    h /= norm;
    // value noise bunches up around 0.5: stretch it so every level shows up, then contrast and bias
    h = 0.5 + (h - 0.5) * 2.6 * contrast + bias * 0.5;
    return h;
  };
}
function makeHeight(spec, fallback) {
  const stops = parseStops(spec.list);
  if (!stops.length) return fallback;
  const n = stops.length, seed = spec.seed | 0, dither = spec.dither ?? 0.5, H = heightValue(spec);
  const cum = stops.map(st => { const tot = st.reduce((a, l) => a + l[1], 0); let c = 0; return st.map(([, w]) => (c += w / tot)); });
  return (x, y, z) => {
    const t = H(x, y, z) + (hash3(x, y, z, seed + 7) - 0.5) * dither / n;
    const i = Math.min(n - 1, Math.max(0, Math.floor(t * n)));
    const r = hash3(x, y, z, seed + 101 + i), c = cum[i];
    for (let j = 0; j < c.length; j++) if (r < c[j]) return stops[i][j][0];
    return stops[i][c.length - 1][0];
  };
}
