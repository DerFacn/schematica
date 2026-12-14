// Flat drawing tools (in the plane of the clicked face): polygons, thick lines, crosses, arrows.
// Everything works on 2D cell coordinates [u, w] and returns a list of cells.

const key2 = (u, w) => u + ',' + w;
function uniq(cells) { const m = new Map(); for (const c of cells) m.set(key2(c[0], c[1]), c); return [...m.values()]; }

/** cells whose centres are inside `inside(u,w)`; outline = cells with a 4-neighbour outside */
function region(box, inside, filled) {
  const out = [];
  for (let u = box[0]; u <= box[2]; u++) for (let w = box[1]; w <= box[3]; w++) {
    if (!inside(u, w)) continue;
    if (!filled && inside(u + 1, w) && inside(u - 1, w) && inside(u, w + 1) && inside(u, w - 1)) continue;
    out.push([u, w]);
  }
  return out;
}

/** regular polygon around c with "radius" r; rot = angle of the first vertex */
export function polygon(c, r, sides, rot, filled) {
  const R = r + 0.5, V = [];
  for (let k = 0; k < sides; k++) { const a = rot + k * 2 * Math.PI / sides; V.push([c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]); }
  const inside = (u, w) => {
    for (let k = 0; k < sides; k++) {
      const [x0, y0] = V[k], [x1, y1] = V[(k + 1) % sides];
      if ((x1 - x0) * (w - y0) - (y1 - y0) * (u - x0) < -1e-6) return false;
    }
    return true;
  };
  const n = Math.ceil(R) + 1;
  return region([c[0] - n, c[1] - n, c[0] + n, c[1] + n], inside, filled);
}

/** 1-wide line between cells (Bresenham-like) */
function line(a, b) {
  const du = b[0] - a[0], dw = b[1] - a[1], n = Math.max(Math.abs(du), Math.abs(dw)), out = [];
  for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; out.push([Math.round(a[0] + du * t), Math.round(a[1] + dw * t)]); }
  return out;
}
const segDist = (p, a, b) => {
  const du = b[0] - a[0], dw = b[1] - a[1], L2 = du * du + dw * dw;
  const t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * du + (p[1] - a[1]) * dw) / L2)) : 0;
  return Math.hypot(p[0] - a[0] - du * t, p[1] - a[1] - dw * t);
};
/** line of thickness T (even widths are shifted half a block so they stay straight) */
export function thickLine(a, b, T = 1) {
  if (T <= 1) return line(a, b);
  let A = a, B = b;
  if (T % 2 === 0) {
    const du = b[0] - a[0], dw = b[1] - a[1];
    const sh = Math.abs(du) >= Math.abs(dw) ? [0, 0.5] : [0.5, 0];
    A = [a[0] + sh[0], a[1] + sh[1]]; B = [b[0] + sh[0], b[1] + sh[1]];
  }
  const r = T / 2 - 0.01, n = Math.ceil(T / 2) + 1;
  const box = [Math.min(a[0], b[0]) - n, Math.min(a[1], b[1]) - n, Math.max(a[0], b[0]) + n, Math.max(a[1], b[1]) + n];
  return region(box, (u, w) => segDist([u, w], A, B) <= r, true);
}

/** cross between two corners: 'x' = both diagonals, 'plus' = through the middle */
export function cross(a, b, T, style) {
  const u0 = Math.min(a[0], b[0]), u1 = Math.max(a[0], b[0]), w0 = Math.min(a[1], b[1]), w1 = Math.max(a[1], b[1]);
  if (style === 'plus') {
    const mu = Math.round((u0 + u1) / 2), mw = Math.round((w0 + w1) / 2);
    return uniq([...thickLine([u0, mw], [u1, mw], T), ...thickLine([mu, w0], [mu, w1], T)]);
  }
  return uniq([...thickLine([u0, w0], [u1, w1], T), ...thickLine([u0, w1], [u1, w0], T)]);
}

/** arrow from a to the tip b: a shaft of thickness T and a triangular head */
export function arrow(a, b, T = 1) {
  const du = b[0] - a[0], dw = b[1] - a[1], L = Math.hypot(du, dw);
  if (L < 1) return [a.slice()];
  const d = [du / L, dw / L], p = [-d[1], d[0]];
  const hw = Math.max(3, 2 * T + 3), hl = Math.min(L, Math.max(2, hw * 0.9));
  const base = [b[0] - d[0] * hl, b[1] - d[1] * hl];
  const shaft = L - hl > 0.5 ? thickLine(a, [Math.round(base[0] + d[0] * 0.5), Math.round(base[1] + d[1] * 0.5)], T) : [];
  const V = [[b[0] + d[0] * 0.4, b[1] + d[1] * 0.4], [base[0] + p[0] * hw / 2, base[1] + p[1] * hw / 2], [base[0] - p[0] * hw / 2, base[1] - p[1] * hw / 2]];
  const sgn = Math.sign((V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[1][1] - V[0][1]) * (V[2][0] - V[0][0]));
  const inside = (u, w) => {
    for (let k = 0; k < 3; k++) {
      const [x0, y0] = V[k], [x1, y1] = V[(k + 1) % 3];
      const c = ((x1 - x0) * (w - y0) - (y1 - y0) * (u - x0)) * sgn / Math.hypot(x1 - x0, y1 - y0);
      if (c < -0.3) return false;
    }
    return true;
  };
  const n = Math.ceil(hw + hl) + 1;
  const head = region([b[0] - n, b[1] - n, b[0] + n, b[1] + n], inside, true);
  return uniq([...shaft, ...head]);
}
