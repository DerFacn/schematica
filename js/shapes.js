// Mathematical shape generation in block space.
//
// Convention: block (x,y,z) occupies [x,x+1)×[y,y+1)×[z,z+1); a block is "inside" a shape when
// its CENTER (x+.5, y+.5, z+.5) satisfies the shape's inequality. Sizes are given in blocks
// and the semi-axis of a shape with size S is S/2, which makes odd and even sizes symmetric.
// Hollow shapes are produced by morphological erosion (thin = 6-neighbourhood, thick = 26),
// which gives a watertight shell of exactly `t` blocks for ANY shape (ellipses, arches, ...).

const EPS = 1e-9;
const D2R = Math.PI / 180;

/* -------------------------------------------------------------------------- */
/* expressions                                                                */
/* -------------------------------------------------------------------------- */
const MATH_NAMES = new Set(Object.getOwnPropertyNames(Math));
export function compileExpr(args, expr) {
  const src = String(expr).replace(/\^/g, '**');
  // only arithmetic: the variables, numbers and Math functions — a formula copied from somewhere
  // cannot reach the page, the network or your data
  if (/[;{}\[\]'"`\\]|=>/.test(src)) throw new Error('Недозволений символ у формулі');
  for (const w of src.match(/[A-Za-z_$][\w$]*/g) || []) if (!args.includes(w) && !MATH_NAMES.has(w) && !/^e\d*$/.test(w)) throw new Error('Невідоме слово у формулі: ' + w);
  // eslint-disable-next-line no-new-func
  const f = new Function(...args, `with (Math) { return (${src}); }`);
  f(...args.map(() => 0.123)); // validate
  return f;
}

/* -------------------------------------------------------------------------- */
/* rotation helpers                                                           */
/* -------------------------------------------------------------------------- */
function rotMatrix(rx, ry, rz) { // R = Rz * Ry * Rx (degrees)
  const [a, b, c] = [rx * D2R, ry * D2R, rz * D2R];
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [
    cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
    sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa,
    -sb, cb * sa, cb * ca,
  ];
}

/* -------------------------------------------------------------------------- */
/* core pipeline                                                              */
/* -------------------------------------------------------------------------- */
/**
 * shape = {
 *   inside(lx,ly,lz) -> bool        (local coordinates)
 *   origin: [x,y,z]                 world continuous point of local (0,0,0)
 *   lo, hi: [..3]                   local extents of the FULL shape
 *   rot: [rx,ry,rz] degrees         optional
 *   tight: {x0,x1,y0,y1,z0,z1}      sides without padding (open ends / no floor) — ignored when rotated
 *   keep(lx,ly,lz) -> bool          clipping applied after shelling (cuts)
 *   fill: 'solid' | 'shell', t, thick
 * }
 * returns Int32Array [x,y,z, ...]
 */
export function rasterize(shape) {
  const rot = shape.rot || [0, 0, 0];
  const rotated = rot.some(v => Math.abs(v) > EPS);
  const R = rotated ? rotMatrix(rot[0], rot[1], rot[2]) : null;
  const o = shape.origin, lo = shape.lo, hi = shape.hi;
  const tight = shape.tight || {};
  const shell = shape.fill === 'shell';
  const pad = shell ? 1 : 0;

  // world bounds (block indices)
  let wmin = [0, 0, 0], wmax = [0, 0, 0];
  if (!rotated) {
    for (let i = 0; i < 3; i++) {
      wmin[i] = Math.ceil(o[i] + lo[i] - 0.5 - EPS);
      wmax[i] = Math.floor(o[i] + hi[i] - 0.5 + EPS);
    }
    if (!tight.x0) wmin[0] -= pad; if (!tight.x1) wmax[0] += pad;
    if (!tight.y0) wmin[1] -= pad; if (!tight.y1) wmax[1] += pad;
    if (!tight.z0) wmin[2] -= pad; if (!tight.z1) wmax[2] += pad;
  } else {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let c = 0; c < 8; c++) {
      const p = [c & 1 ? hi[0] : lo[0], c & 2 ? hi[1] : lo[1], c & 4 ? hi[2] : lo[2]];
      for (let i = 0; i < 3; i++) {
        const w = o[i] + R[i * 3] * p[0] + R[i * 3 + 1] * p[1] + R[i * 3 + 2] * p[2];
        mn[i] = Math.min(mn[i], w); mx[i] = Math.max(mx[i], w);
      }
    }
    for (let i = 0; i < 3; i++) { wmin[i] = Math.floor(mn[i] - 0.5) - 1; wmax[i] = Math.ceil(mx[i] - 0.5) + 1; }
  }
  const sx = wmax[0] - wmin[0] + 1, sy = wmax[1] - wmin[1] + 1, sz = wmax[2] - wmin[2] + 1;
  if (sx <= 0 || sy <= 0 || sz <= 0) return new Int32Array(0);
  const total = sx * sy * sz;
  if (total > 60e6) throw new Error(`Занадто великий об'єм (${sx}×${sy}×${sz})`);

  const local = (x, y, z, out) => {
    const dx = x + 0.5 - o[0], dy = y + 0.5 - o[1], dz = z + 0.5 - o[2];
    if (!R) { out[0] = dx; out[1] = dy; out[2] = dz; return out; }
    // R^T * d
    out[0] = R[0] * dx + R[3] * dy + R[6] * dz;
    out[1] = R[1] * dx + R[4] * dy + R[7] * dz;
    out[2] = R[2] * dx + R[5] * dy + R[8] * dz;
    return out;
  };

  const vol = new Uint8Array(total);
  const L = [0, 0, 0];
  const ins = shape.inside;
  let i = 0;
  for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++, i++) {
    local(x + wmin[0], y + wmin[1], z + wmin[2], L);
    if (ins(L[0], L[1], L[2])) vol[i] = 1;
  }

  let out = vol;
  if (shell) out = shellVolume(vol, sx, sy, sz, Math.max(1, shape.t | 0), !!shape.thick);

  const keep = shape.keep;
  const res = [];
  i = 0;
  for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++, i++) {
    if (!out[i]) continue;
    const X = x + wmin[0], Y = y + wmin[1], Z = z + wmin[2];
    if (keep) { local(X, Y, Z, L); if (!keep(L[0], L[1], L[2])) continue; }
    res.push(X, Y, Z);
  }
  return Int32Array.from(res);
}

/** Keeps voxels whose distance (in erosion steps) to the outside is <= t. Out-of-volume = replicate edge. */
export function shellVolume(vol, sx, sy, sz, t, thick) {
  let cur = vol;
  const idx = (x, y, z) => (x * sy + y) * sz + z;
  const nb = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
    const m = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
    if (m === 0) continue;
    if (!thick && m !== 1) continue;
    nb.push(dx, dy, dz);
  }
  for (let step = 0; step < t; step++) {
    const next = new Uint8Array(cur.length);
    let i = 0;
    for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++, i++) {
      if (!cur[i]) continue;
      let keep = 1;
      for (let n = 0; n < nb.length; n += 3) {
        let X = x + nb[n], Y = y + nb[n + 1], Z = z + nb[n + 2];
        if (X < 0) X = 0; else if (X >= sx) X = sx - 1;
        if (Y < 0) Y = 0; else if (Y >= sy) Y = sy - 1;
        if (Z < 0) Z = 0; else if (Z >= sz) Z = sz - 1;
        if (!cur[idx(X, Y, Z)]) { keep = 0; break; }
      }
      next[i] = keep;
    }
    cur = next;
  }
  const res = new Uint8Array(vol.length);
  for (let i = 0; i < vol.length; i++) res[i] = vol[i] && !cur[i] ? 1 : 0;
  return res;
}

/* -------------------------------------------------------------------------- */
/* 3D primitives                                                              */
/* -------------------------------------------------------------------------- */
export const PRIMITIVES = {
  box: { name: 'Паралелепіпед (Box)' },
  bridge: { name: 'Міст (за точками)' },
  ellipsoid: { name: 'Сфера / Еліпсоїд' },
  cylinder: { name: 'Циліндр (еліптичний)', axis: true, open: true },
  cone: { name: 'Конус / Зрізаний конус', axis: true, open: true, ratio: 'Верх / низ (0 = гострий)' },
  pyramid: { name: 'Піраміда', axis: true, ratio: 'Верх / низ (0 = гостра)' },
  torus: { name: 'Тор (бублик)', axis: true },
  paraboloid: { name: 'Параболоїд (чаша)', axis: true, open: true, invert: true },
  hyperboloid: { name: 'Гіперболоїд (градирня)', axis: true, open: true, ratio: 'Талія / край' },
  superellipsoid: { name: 'Суперeліпсоїд (скруглений куб)', power: true },
  wave: { name: 'Хвиляста поверхня (синусоїда)', wave: true },
  implicit: { name: 'Своя формула F(x,y,z) ≤ 0', expr: true },
};

// permutation: local "axial" coords (u,v,w) where w = chosen axis
function axisPerm(axis) { return axis === 'x' ? [1, 2, 0] : axis === 'z' ? [0, 1, 2] : [0, 2, 1]; }

/**
 * p: { type, x,y,z, sx,sy,sz, cut, rx,ry,rz, fill, t, thick, axis, open, ratio, power, invert, amp, wlx, wlz, phase, expr }
 */
export function primitiveShape(p) {
  const min = [p.x, p.y, p.z], size = [Math.max(1, p.sx), Math.max(1, p.sy), Math.max(1, p.sz)];
  const a = size.map(s => s / 2), origin = min.map((m, i) => m + size[i] / 2);
  let keep = null;
  // cut = keep only one half; the cut plane passes through the centre of the first/last row
  const cutAxis = { top: 1, bottom: 1, px: 0, nx: 0, pz: 2, nz: 2 }[p.cut];
  if (cutAxis !== undefined) {
    const positive = p.cut === 'top' || p.cut === 'px' || p.cut === 'pz';
    a[cutAxis] = size[cutAxis] - 0.5;
    origin[cutAxis] = positive ? min[cutAxis] + 0.5 : min[cutAxis] + size[cutAxis] - 0.5;
    keep = positive ? (l => l[cutAxis] >= -EPS) : (l => l[cutAxis] <= EPS);
  }
  if (p.cut === 'quarter') { // quarter = +X and +Y (useful for hangar corners)
    for (const ax of [0, 1]) { a[ax] = size[ax] - 0.5; origin[ax] = min[ax] + 0.5; }
    keep = l => l[0] >= -EPS && l[1] >= -EPS;
  }
  const [ax, ay, az] = a;
  const perm = axisPerm(p.axis || 'y');
  const A = [a[perm[0]], a[perm[1]], a[perm[2]]]; // semi axes in (u,v,w)
  const uvw = (x, y, z) => { const l = [x, y, z]; return [l[perm[0]], l[perm[1]], l[perm[2]]]; };
  const ratio = p.ratio ?? 0;
  const n = Math.max(0.2, p.power ?? 4);

  let inside;
  switch (p.type) {
    case 'box': inside = (x, y, z) => Math.abs(x) <= ax + EPS && Math.abs(y) <= ay + EPS && Math.abs(z) <= az + EPS; break;
    case 'ellipsoid': inside = (x, y, z) => (x / ax) ** 2 + (y / ay) ** 2 + (z / az) ** 2 <= 1 + EPS; break;
    case 'cylinder': inside = (x, y, z) => { const [u, v, w] = uvw(x, y, z); return Math.abs(w) <= A[2] + EPS && (u / A[0]) ** 2 + (v / A[1]) ** 2 <= 1 + EPS; }; break;
    case 'cone': inside = (x, y, z) => {
      const [u, v, w] = uvw(x, y, z); if (Math.abs(w) > A[2] + EPS) return false;
      const t = (w + A[2]) / (2 * A[2]); const s = 1 - (1 - ratio) * t; if (s <= 0) return false;
      return (u / (A[0] * s)) ** 2 + (v / (A[1] * s)) ** 2 <= 1 + EPS;
    }; break;
    case 'pyramid': inside = (x, y, z) => {
      const [u, v, w] = uvw(x, y, z); if (Math.abs(w) > A[2] + EPS) return false;
      const t = (w + A[2]) / (2 * A[2]); const s = 1 - (1 - ratio) * t;
      return Math.abs(u) <= A[0] * s + EPS && Math.abs(v) <= A[1] * s + EPS;
    }; break;
    case 'torus': inside = (x, y, z) => {
      const [u, v, w] = uvw(x, y, z); const r = A[2]; const Rm = (A[0] + A[1]) / 2 - r;
      return (Math.hypot(u, v) - Rm) ** 2 + w * w <= r * r + EPS;
    }; break;
    case 'paraboloid': inside = (x, y, z) => {
      const [u, v, w] = uvw(x, y, z); if (Math.abs(w) > A[2] + EPS) return false;
      let t = (w + A[2]) / (2 * A[2]); if (p.invert) t = 1 - t;
      return (u / A[0]) ** 2 + (v / A[1]) ** 2 <= t + EPS;
    }; break;
    case 'hyperboloid': inside = (x, y, z) => {
      const [u, v, w] = uvw(x, y, z); if (Math.abs(w) > A[2] + EPS) return false;
      const r = ratio || 0.6;
      return (u / A[0]) ** 2 + (v / A[1]) ** 2 <= r * r + (1 - r * r) * (w / A[2]) ** 2 + EPS;
    }; break;
    case 'superellipsoid': inside = (x, y, z) => Math.abs(x / ax) ** n + Math.abs(y / ay) ** n + Math.abs(z / az) ** n <= 1 + EPS; break;
    case 'wave': {
      const amp = p.amp ?? 2, wlx = p.wlx ?? 16, wlz = p.wlz ?? 0, ph = (p.phase ?? 0) * D2R;
      const mid = ay - amp;
      inside = (x, y, z) => {
        if (Math.abs(x) > ax + EPS || Math.abs(z) > az + EPS || y < -ay - EPS) return false;
        const fx = wlx ? Math.sin(2 * Math.PI * (x + ax) / wlx + ph) : 1;
        const fz = wlz ? Math.cos(2 * Math.PI * (z + az) / wlz) : 1;
        return y <= mid + amp * fx * fz + EPS;
      };
      break;
    }
    case 'implicit': {
      const f = compileExpr(['x', 'y', 'z', 'a', 'b', 'c'], p.expr || 'x*x+y*y+z*z - a*a');
      inside = (x, y, z) => Math.abs(x) <= ax + EPS && Math.abs(y) <= ay + EPS && Math.abs(z) <= az + EPS && f(x, y, z, ax, ay, az) <= 0;
      break;
    }
    default: throw new Error('Невідома фігура ' + p.type);
  }

  const tight = {};
  if (p.open && PRIMITIVES[p.type]?.open) {
    const w = perm[2]; const nm = 'xyz'[w]; tight[nm + '0'] = tight[nm + '1'] = true;
  }
  if (p.type === 'wave') Object.assign(tight, { x0: 1, x1: 1, z0: 1, z1: 1, y0: 1 });
  return {
    inside, origin, lo: a.map(v => -v), hi: a.slice(), rot: [p.rx || 0, p.ry || 0, p.rz || 0],
    tight, keep: keep ? (x, y, z) => keep([x, y, z]) : null, fill: p.fill, t: p.t, thick: p.thick,
  };
}

/* -------------------------------------------------------------------------- */
/* 2D profiles (sketch) + features (extrude / revolve)                        */
/* -------------------------------------------------------------------------- */
export const PROFILES = {
  rect: { name: 'Прямокутник' },
  ellipse: { name: 'Коло / Еліпс' },
  superellipse: { name: 'Суперeліпс (скруглений прямокутник)', power: true },
  polygon: { name: 'Правильний многокутник', sides: true },
  star: { name: 'Зірка', sides: true, ratio: 'Внутрішній радіус' },
  arch_ellipse: { name: 'Арка: напівеліпс (ангар)', arch: true },
  arch_parabola: { name: 'Арка: парабола', arch: true },
  arch_catenary: { name: 'Арка: ланцюгова лінія (catenary)', arch: true },
  arch_gothic: { name: 'Арка: готична (стрільчаста)', arch: true },
  arch_super: { name: 'Арка: суперeліпс', arch: true, power: true },
  points: { name: 'Свій многокутник (точки)', points: true },
  inequality: { name: 'Своя нерівність f(u,v) ≤ 0', expr: true },
};

function pointInPoly(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Solve a*(cosh(w/a)-1) = h for a (catenary through (±w,0) with apex height h). */
export function catenaryA(w, h) {
  let lo = 1e-4, hi = 1e6;
  for (let i = 0; i < 200; i++) {
    const m = Math.sqrt(lo * hi);
    const v = m * (Math.cosh(Math.min(w / m, 700)) - 1);
    if (v > h) lo = m; else hi = m;
  }
  return Math.sqrt(lo * hi);
}

/** 2D inside function in profile-local coords (u centred, v centred or from base for arches) */
function profile2D(p) {
  const W = Math.max(1, p.w), H = Math.max(1, p.h);
  const arch = PROFILES[p.profile]?.arch;
  const a = W / 2, b = arch ? H - 0.5 : H / 2;
  const n = Math.max(0.2, p.power ?? 4);
  const sides = Math.max(3, p.sides | 0 || 6);
  let f;
  switch (p.profile) {
    case 'rect': f = (u, v) => Math.abs(u) <= a + EPS && Math.abs(v) <= b + EPS; break;
    case 'ellipse': f = (u, v) => (u / a) ** 2 + (v / b) ** 2 <= 1 + EPS; break;
    case 'superellipse': f = (u, v) => Math.abs(u / a) ** n + Math.abs(v / b) ** n <= 1 + EPS; break;
    case 'polygon': case 'star': {
      const pts = [], rIn = p.profile === 'star' ? (p.ratio || 0.5) : 1;
      const cnt = p.profile === 'star' ? sides * 2 : sides;
      const rot = (p.prot || 0) * D2R;
      for (let i = 0; i < cnt; i++) {
        const t = rot + Math.PI / 2 + (i / cnt) * Math.PI * 2;
        const r = p.profile === 'star' && i % 2 ? rIn : 1;
        pts.push([Math.cos(t) * a * r, Math.sin(t) * b * r]);
      }
      f = (u, v) => pointInPoly(u, v, pts);
      break;
    }
    case 'arch_ellipse': f = (u, v) => v >= -EPS && (u / a) ** 2 + (v / b) ** 2 <= 1 + EPS; break;
    case 'arch_super': f = (u, v) => v >= -EPS && Math.abs(u / a) ** n + Math.abs(v / b) ** n <= 1 + EPS; break;
    case 'arch_parabola': f = (u, v) => v >= -EPS && Math.abs(u) <= a + EPS && v <= b * (1 - (u / a) ** 2) + EPS; break;
    case 'arch_catenary': {
      const ca = catenaryA(a, b);
      f = (u, v) => v >= -EPS && Math.abs(u) <= a + EPS && v <= b - ca * (Math.cosh(u / ca) - 1) + EPS;
      break;
    }
    case 'arch_gothic': {
      // two circles through (±a,0) meeting at apex (0,b). Needs b > a for a pointed arch.
      const c = (b * b - a * a) / (2 * a); const R = c + a;
      if (c <= 0) f = (u, v) => v >= -EPS && (u / a) ** 2 + (v / b) ** 2 <= 1 + EPS; // fallback
      else f = (u, v) => v >= -EPS && (u - c) ** 2 + v * v <= R * R + EPS && (u + c) ** 2 + v * v <= R * R + EPS;
      break;
    }
    case 'points': {
      // points relative to the profile min corner, in blocks
      const pts = String(p.points || '').split(/[;\n]/).map(s => s.trim()).filter(Boolean)
        .map(s => s.split(/[ ,]+/).map(Number)).filter(q => q.length >= 2 && q.every(isFinite))
        .map(([x, y]) => [x - a + 0.5, y - b + 0.5]);
      if (pts.length < 3) throw new Error('Потрібно щонайменше 3 точки');
      f = (u, v) => pointInPoly(u, v, pts);
      break;
    }
    case 'inequality': {
      const g = compileExpr(['u', 'v', 'a', 'b'], p.expr || 'u*u/(a*a)+v*v/(b*b)-1');
      f = (u, v) => Math.abs(u) <= a + EPS && Math.abs(v) <= b + EPS && g(u, v, a, b) <= 0;
      break;
    }
    default: throw new Error('Невідомий профіль ' + p.profile);
  }
  return { f, a, b, arch };
}

// plane: which world axes (u, v, n)
export const PLANES = { xy: [0, 1, 2], zy: [2, 1, 0], xz: [0, 2, 1] };

/**
 * p: { profile, plane, x,y,z (min corner), w,h (profile size), feature: flat|extrude|revolve, depth, angle,
 *      fill, t, thick, open, power, sides, ratio, prot, points, expr }
 */
export function sketchShape(p) {
  const { f, a, b, arch } = profile2D(p);
  const [U, V, N] = PLANES[p.plane || 'xy'];
  const min = [p.x, p.y, p.z];
  const origin = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
  origin[U] = min[U] + p.w / 2; lo[U] = -a; hi[U] = a;
  if (arch) { origin[V] = min[V] + 0.5; lo[V] = 0; hi[V] = b; } else { origin[V] = min[V] + p.h / 2; lo[V] = -b; hi[V] = b; }
  const tight = {};
  if (arch) tight['xyz'[V] + '0'] = true;
  let inside, keep = null;
  const feature = p.feature || 'extrude';
  if (feature === 'revolve') {
    // revolve around the V axis passing through the profile centre
    origin[N] = min[N] + p.w / 2; lo[N] = -a; hi[N] = a;
    const ang = (p.angle ?? 360);
    inside = (x, y, z) => { const l = [x, y, z]; const r = Math.hypot(l[U], l[N]); return f(r, l[V]) || f(-r, l[V]); };
    if (ang < 360 - EPS) {
      keep = (x, y, z) => { const l = [x, y, z]; let t = Math.atan2(l[N], l[U]) / D2R; if (t < 0) t += 360; return t <= ang + 0.5; };
    }
  } else {
    const d = feature === 'flat' ? 1 : Math.max(1, p.depth | 0);
    origin[N] = min[N] + d / 2; lo[N] = -d / 2; hi[N] = d / 2;
    inside = (x, y, z) => { const l = [x, y, z]; return Math.abs(l[N]) <= d / 2 + EPS && f(l[U], l[V]); };
    if (feature === 'flat' || p.open) { tight['xyz'[N] + '0'] = tight['xyz'[N] + '1'] = true; }
    const ribs = feature === 'extrude' ? Math.max(0, p.ribs | 0) : 0;
    if (ribs > 0) { // skeleton: keep only every `ribs`-th slice (plus the last one)
      keep = (x, y, z) => { const l = [x, y, z]; const i = Math.round(l[N] + d / 2 - 0.5); return i % ribs === 0 || i === d - 1; };
    }
  }
  return { inside, origin, lo, hi, rot: [0, 0, 0], tight, keep, fill: p.fill, t: p.t, thick: p.thick };
}

/* -------------------------------------------------------------------------- */
/* curves                                                                     */
/* -------------------------------------------------------------------------- */
export const CURVES = {
  sine: { name: 'Синусоїда', d2: true },
  parabola: { name: 'Парабола y = k·x²', d2: true },
  catenary: { name: 'Ланцюгова лінія', d2: true },
  spiral: { name: 'Спіраль Архімеда', d2: true },
  func: { name: 'Своя функція v = f(u)', d2: true, expr: true },
  helix: { name: 'Гелікс (гвинтова лінія)', d3: true },
  parametric: { name: 'Параметрична x(t), y(t), z(t)', d3: true, expr: true },
  bezier: { name: 'Крива Безьє (точки)', d3: true, points: true },
};

/**
 * Builds a list of continuous points (in block units, relative to origin block centre).
 * p: { curve, plane, x,y,z, length, amp, wavelength, phase, k, height, turns, radius, pitch, growth,
 *      expr (u -> v), ex,ey,ez (t -> ...), t0, t1, points, thickness, depth, thick }
 */
export function curvePoints(p) {
  const pts = [];
  const push2 = (u, v) => { const q = [0, 0, 0]; const [U, V] = PLANES[p.plane || 'xz']; q[U] = u; q[V] = v; pts.push(q); };
  const L = Math.max(1, p.length ?? 32);
  switch (p.curve) {
    case 'sine': {
      const A = p.amp ?? 4, wl = p.wavelength ?? 16, ph = (p.phase ?? 0) * D2R;
      const n = Math.ceil(L * 8 * (1 + A / wl * 6));
      for (let i = 0; i <= n; i++) { const u = i / n * L; push2(u, A * Math.sin(2 * Math.PI * u / wl + ph)); }
      break;
    }
    case 'parabola': {
      const k = p.k ?? 0.05; const n = Math.ceil(L * 16);
      for (let i = 0; i <= n; i++) { const u = -L / 2 + i / n * L; push2(u, k * u * u); }
      break;
    }
    case 'catenary': {
      const w = L / 2, h = p.height ?? 10; const ca = catenaryA(w, h); const n = Math.ceil(L * 16);
      for (let i = 0; i <= n; i++) { const u = -w + i / n * L; push2(u, h - ca * (Math.cosh(u / ca) - 1)); }
      break;
    }
    case 'spiral': {
      const turns = p.turns ?? 3, g = p.growth ?? 3, r0 = p.radius ?? 2;
      const n = Math.ceil(turns * 64 * (r0 + g * turns));
      for (let i = 0; i <= n; i++) { const t = i / n * turns * Math.PI * 2; const r = r0 + g * t / (Math.PI * 2); push2(r * Math.cos(t), r * Math.sin(t)); }
      break;
    }
    case 'func': {
      const f = compileExpr(['u', 'x'], p.expr || '4*sin(u/3)'); const n = Math.ceil(L * 16);
      for (let i = 0; i <= n; i++) { const u = i / n * L; const v = f(u, u); if (isFinite(v)) push2(u, v); }
      break;
    }
    case 'helix': {
      const R = p.radius ?? 6, pitch = p.pitch ?? 8, turns = p.turns ?? 3;
      const n = Math.ceil(turns * 64 * Math.max(1, R));
      for (let i = 0; i <= n; i++) { const t = i / n * turns * Math.PI * 2; pts.push([R * Math.cos(t), pitch * t / (Math.PI * 2), R * Math.sin(t)]); }
      break;
    }
    case 'parametric': {
      const fx = compileExpr(['t'], p.ex || '8*cos(t)'), fy = compileExpr(['t'], p.ey || 't'), fz = compileExpr(['t'], p.ez || '8*sin(t)');
      const t0 = p.t0 ?? 0, t1 = p.t1 ?? 12.566; const n = Math.max(200, p.samples ?? 4000);
      for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; const q = [fx(t), fy(t), fz(t)]; if (q.every(isFinite)) pts.push(q); }
      break;
    }
    case 'bezier': {
      const cp = String(p.points || '').split(/[;\n]/).map(s => s.trim()).filter(Boolean)
        .map(s => s.split(/[ ,]+/).map(Number)).filter(q => q.length >= 3 && q.every(isFinite));
      if (cp.length < 2) throw new Error('Потрібно щонайменше 2 точки x,y,z');
      let len = 0; for (let i = 1; i < cp.length; i++) len += Math.hypot(cp[i][0] - cp[i - 1][0], cp[i][1] - cp[i - 1][1], cp[i][2] - cp[i - 1][2]);
      const n = Math.ceil(len * 16) + 10;
      for (let i = 0; i <= n; i++) {
        const t = i / n; let q = cp.map(c => c.slice());
        while (q.length > 1) { const nq = []; for (let j = 0; j < q.length - 1; j++) nq.push([0, 1, 2].map(k => q[j][k] * (1 - t) + q[j + 1][k] * t)); q = nq; }
        pts.push(q[0]);
      }
      break;
    }
    default: throw new Error('Невідома крива ' + p.curve);
  }
  return pts;
}

/** Rasterizes a curve with a round brush of diameter `thickness`; optional extrusion along plane normal. */
export function rasterizeCurve(p) {
  const pts = curvePoints(p);
  const set = new Set();
  const out = [];
  const add = (x, y, z) => { const k = `${x},${y},${z}`; if (!set.has(k)) { set.add(k); out.push(x, y, z); } };
  const th = Math.max(1, p.thickness ?? 1);
  const r = th / 2;
  const o = [p.x, p.y, p.z];
  const d3 = CURVES[p.curve]?.d3;
  const N = d3 ? -1 : PLANES[p.plane || 'xz'][2];
  let prev = null;
  for (const q of pts) {
    const c = [o[0] + 0.5 + q[0], o[1] + 0.5 + q[1], o[2] + 0.5 + q[2]];
    if (th <= 1) {
      const b = c.map(Math.floor);
      if (prev && p.thick) { // make 4/6-connected: fill corner steps one axis at a time
        const cur = prev.slice();
        for (let ax = 0; ax < 3; ax++) { if (cur[ax] !== b[ax]) { cur[ax] = b[ax]; add(cur[0], cur[1], cur[2]); } }
      }
      add(b[0], b[1], b[2]); prev = b;
    } else {
      const lo = c.map(v => Math.floor(v - r)), hi = c.map(v => Math.floor(v + r));
      for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
        const dx = x + 0.5 - c[0], dy = y + 0.5 - c[1], dz = z + 0.5 - c[2];
        const d2 = (N === 0 ? 0 : dx * dx) + (N === 1 ? 0 : dy * dy) + (N === 2 ? 0 : dz * dz);
        if (d2 <= r * r + EPS) add(x, y, z);
      }
    }
  }
  // extrusion along plane normal (e.g. sine wave wall)
  const depth = Math.max(1, p.depth | 0);
  if (!d3 && depth > 1) {
    const base = out.slice();
    for (let i = 0; i < base.length; i += 3) for (let d = 1; d < depth; d++) {
      const q = [base[i], base[i + 1], base[i + 2]]; q[N] += d; add(q[0], q[1], q[2]);
    }
  }
  return Int32Array.from(out);
}

/** 3D Bresenham (thin line) between two blocks */
export function line3D(a, b) {
  const out = [];
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const n = Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2]));
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0;
    out.push(Math.round(a[0] + d[0] * t), Math.round(a[1] + d[1] * t), Math.round(a[2] + d[2] * t));
  }
  return Int32Array.from(out);
}
