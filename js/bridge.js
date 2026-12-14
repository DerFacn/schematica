// Bridge generator: a deck along a smooth curve through the given points, with optional railings,
// lamps, piers (supports) and arches of different styles between the piers.
// Returns [[x, y, z, id], ...]; id null = "the current block / pattern" (used for the deck by default).

/** "x y z" per line (commas / semicolons work too) */
export function parsePoints(text) {
  return String(text || '').split(/\n/).map(l => l.trim()).filter(Boolean)
    .map(l => l.split(/[\s,;]+/).map(Number)).filter(p => p.length >= 3 && p.slice(0, 3).every(isFinite)).map(p => p.slice(0, 3));
}

/** cardinal spline through the points; tension 0 = straight segments, 0.5 = Catmull-Rom, more = rounder */
function spline(P, k, steps) {
  if (P.length === 2 || k <= 0) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) for (let s = 0; s < steps; s++) out.push(P[i].map((v, j) => v + (P[i + 1][j] - v) * s / steps));
    out.push(P[P.length - 1]);
    return out;
  }
  const out = [], n = P.length;
  const at = i => P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const m1 = p1.map((_, j) => k * (p2[j] - p0[j])), m2 = p1.map((_, j) => k * (p3[j] - p1[j]));
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      out.push(p1.map((_, j) => h00 * p1[j] + h10 * m1[j] + h01 * p2[j] + h11 * m2[j]));
    }
  }
  out.push(P[n - 1]);
  return out;
}

/** arch profile: 0 at the piers, 1 at the crown */
const ARCH = {
  round: x => Math.sqrt(Math.max(0, 1 - x * x)),
  segment: x => 1 - x * x,
  pointed: x => Math.sqrt(Math.max(0, 1 - Math.abs(x))),
  basket: x => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3)), 1 / 3),
};
const id = s => !s ? null : s.includes(':') ? s : 'minecraft:' + s;

/**
 * v: { points (text), ox, oy, oz (offset), width, bend, rise, rail, railBlock, lamps, lampEvery,
 *      deck (block or ''), body (structure block), piers, pierEvery, pierWidth, baseY, arch, archH }
 * solidAt(x,y,z) — an existing block (piers stop on it)
 */
export function buildBridge(v, solidAt = () => false) {
  const pts = parsePoints(v.points).map(p => [p[0] + (v.ox | 0), p[1] + (v.oy | 0), p[2] + (v.oz | 0)]);
  if (pts.length < 2) throw new Error('Потрібно щонайменше 2 точки');
  const W = Math.max(1, v.width | 0), deckId = id(v.deck), body = id(v.body) || 'minecraft:stone_bricks';
  // sample the centre line (in block-centre coordinates) every ~0.2 blocks
  const P = pts.map(p => [p[0] + 0.5, p[1], p[2] + 0.5]);
  let line = spline(P, Math.max(0, +v.bend || 0), 40);
  const fine = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.2);
    for (let s = 1; s <= n; s++) fine.push(a.map((q, j) => q + (b[j] - q) * s / n));
  }
  line = fine;
  const len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]));
  const L = len[len.length - 1] || 1, rise = +v.rise || 0;
  const cells = new Map();   // "x,z" -> { x, z, y (deck), s (position along) }
  const rails = new Map(), samples = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[2] - a[2]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const nx = -tz, nz = tx, s = len[i];
    const y = Math.round(line[i][1] + rise * Math.sin(Math.PI * s / L));
    samples.push({ p: line[i], nx, nz, s, y });
    for (let w = -(W - 1) / 2; w <= (W - 1) / 2 + 1e-6; w += 0.35) {
      const x = Math.floor(line[i][0] + nx * w), z = Math.floor(line[i][2] + nz * w), k = x + ',' + z;
      if (!cells.has(k)) cells.set(k, { x, z, y, s });
    }
    for (const side of [-1, 1]) {
      const w = side * ((W - 1) / 2 + 1);
      const x = Math.floor(line[i][0] + nx * w), z = Math.floor(line[i][2] + nz * w), k = x + ',' + z;
      if (!rails.has(k)) rails.set(k, { x, z, y, s, side });
    }
  }
  for (const k of cells.keys()) rails.delete(k);
  const out = [];
  for (const c of cells.values()) out.push([c.x, c.y, c.z, deckId]);
  // railings and lamps
  if (v.rail && v.rail !== 'none') {
    const rb = v.rail === 'block' ? body : id(v.railBlock) || 'minecraft:stone_brick_wall';
    const every = Math.max(2, v.lampEvery | 0);
    for (const r of rails.values()) {
      out.push([r.x, r.y, r.z, body]);
      out.push([r.x, r.y + 1, r.z, rb]);
      if (v.lamps && Math.abs((r.s % every) - every / 2) < 0.35) out.push([r.x, r.y + 2, r.z, 'minecraft:lantern']);
    }
  }
  // piers along the bridge (always at both ends when enabled), arches between them
  const piers = [];
  if (v.piers) {
    const n = Math.max(1, Math.round(L / Math.max(4, v.pierEvery | 0)));
    for (let i = 0; i <= n; i++) piers.push(L * i / n);
  }
  const spans = piers.length ? piers.slice(1).map((s, i) => [piers[i], s]) : [[0, L]];
  const pw = Math.max(1, v.pierWidth | 0), baseY = v.baseY ?? 0;
  for (const c of cells.values()) {
    const onPier = piers.some(p => Math.abs(c.s - p) <= pw / 2);
    if (onPier) {
      for (let y = c.y - 1; y >= baseY && !solidAt(c.x, y, c.z); y--) out.push([c.x, y, c.z, body]);
      continue;
    }
    if (!v.arch || v.arch === 'none') continue;
    const sp = spans.find(([a, b]) => c.s >= a && c.s <= b); if (!sp) continue;
    const [a, b] = sp, half = (b - a) / 2 - (piers.length ? pw / 2 : 0);
    if (half <= 0) continue;
    const x = (c.s - (a + b) / 2) / half;     // -1 .. 1 across the span
    if (v.arch === 'beam') { out.push([c.x, c.y - 1, c.z, body]); continue; }
    const room = c.y - baseY;                  // height available below the deck
    const H = Math.min(room, (+v.archH || 0) > 0 ? +v.archH : Math.round(half * (v.arch === 'segment' ? 0.5 : 1)));
    if (H < 1) continue;
    const under = Math.round(c.y - H + (ARCH[v.arch] || ARCH.round)(Math.max(-1, Math.min(1, x))) * (H - 1));
    for (let y = c.y - 1; y >= under && y >= baseY; y--) out.push([c.x, y, c.z, body]);
  }
  // arches above the deck along both edges, with vertical hangers down to the deck (tied-arch bridge)
  if (v.top && v.top !== 'none') {
    const tspans = v.top === 'spans' ? spans : [[0, L]];
    const prof = ARCH[v.topArch] || ARCH.round, hb = id(v.hangerBlock) || 'minecraft:chain';
    const every = Math.max(1, v.hangerEvery | 0 || 3), railTop = v.rail && v.rail !== 'none' ? 2 : 1;
    /** height of the arch above the deck at position s (−1 = no arch here) */
    const archAt = s => {
      const sp = tspans.find(([a, b]) => s >= a - 0.01 && s <= b + 0.01); if (!sp) return -1;
      const [a, b] = sp, half = (b - a) / 2, H = (+v.topH || 0) > 0 ? +v.topH : Math.max(3, Math.round(half * (v.topArch === 'segment' ? 0.4 : 0.6)));
      return Math.round(prof(Math.max(-1, Math.min(1, (s - (a + b) / 2) / half))) * H);
    };
    for (const side of [-1, 1]) {
      const rib = [...rails.values()].filter(r => r.side === side).sort((a, b) => a.s - b.s);
      const tops = rib.map(r => { const h = archAt(r.s); return h < 0 ? -1 : r.y + railTop + h; });
      rib.forEach((r, i) => {
        if (tops[i] < 0) return;
        // rib: go down far enough to touch the neighbours, so steep parts stay connected
        let lo = tops[i] - Math.max(1, v.ribT | 0 || 2) + 1;
        for (const j of [i - 1, i + 1]) if (tops[j] >= 0) lo = Math.min(lo, tops[j]);
        lo = Math.max(lo, r.y + 1);
        for (let y = lo; y <= tops[i]; y++) out.push([r.x, y, r.z, body]);
        // hangers every few blocks
        if (Math.round(r.s) % every === Math.floor(every / 2))
          for (let y = r.y + railTop; y < lo; y++) out.push([r.x, y, r.z, hb]);
      });
    }
    // cross ties at the top, where there is head room
    if (v.topBrace) {
      const tie = Math.max(2, (v.braceEvery | 0) || every * 2);
      for (const q of samples) {
        if (Math.abs(((q.s % tie) + tie) % tie - tie / 2) > 0.11) continue;
        const h = archAt(q.s); if (h < 4) continue;
        for (let w = -(W + 1) / 2; w <= (W + 1) / 2 + 1e-6; w += 0.35)
          out.push([Math.floor(q.p[0] + q.nx * w), q.y + railTop + h, Math.floor(q.p[2] + q.nz * w), body]);
      }
    }
  }
  // later entries win (railing over the deck edge, etc.)
  const m = new Map(); for (const b of out) m.set(b[0] + ',' + b[1] + ',' + b[2], b);
  return [...m.values()];
}
