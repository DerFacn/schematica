// Import from CAD (Fusion 360 / any CAD): STL & OBJ meshes are voxelized, DXF sketches are rasterized.

/* --------------------------------- parsing --------------------------------- */
export function parseSTL(buf) {
  const bytes = new Uint8Array(buf);
  const head = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 512)));
  const dv = new DataView(buf);
  const triCount = bytes.length >= 84 ? dv.getUint32(80, true) : 0;
  const isBinary = bytes.length === 84 + triCount * 50;
  if (!isBinary && /^\s*solid/.test(head)) {
    const txt = new TextDecoder().decode(bytes);
    const v = []; const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g; let m;
    while ((m = re.exec(txt))) v.push(+m[1], +m[2], +m[3]);
    return Float32Array.from(v);
  }
  const out = new Float32Array(triCount * 9);
  for (let i = 0; i < triCount; i++) {
    const o = 84 + i * 50 + 12;
    for (let j = 0; j < 9; j++) out[i * 9 + j] = dv.getFloat32(o + j * 4, true);
  }
  return out;
}

export function parseOBJ(text) {
  const verts = [], tris = [];
  for (const line of text.split('\n')) {
    const p = line.trim().split(/\s+/);
    if (p[0] === 'v') verts.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === 'f') {
      const idx = p.slice(1).map(s => { const i = parseInt(s.split('/')[0], 10); return i < 0 ? verts.length + i : i - 1; });
      for (let k = 1; k + 1 < idx.length; k++) tris.push(...verts[idx[0]], ...verts[idx[k]], ...verts[idx[k + 1]]);
    }
  }
  return Float32Array.from(tris);
}

/* -------------------------------- voxelize -------------------------------- */
/**
 * tris: Float32Array (9 floats per triangle)
 * opts: { fit: max dimension in blocks (or 0), scale: blocks per model unit (used if fit=0),
 *         zUp: bool (Fusion default, converts to Minecraft Y-up), solid: bool, origin:[x,y,z] }
 * returns Int32Array of world positions
 */
export function voxelizeMesh(tris, opts) {
  const n = tris.length / 9;
  if (!n) throw new Error('Модель без трикутників');
  const t = new Float32Array(tris.length);
  for (let i = 0; i < tris.length; i += 3) {
    if (opts.zUp) { t[i] = tris[i]; t[i + 1] = tris[i + 2]; t[i + 2] = -tris[i + 1]; }
    else { t[i] = tris[i]; t[i + 1] = tris[i + 1]; t[i + 2] = tris[i + 2]; }
  }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], t[i + k]); max[k] = Math.max(max[k], t[i + k]); }
  const ext = max.map((v, k) => v - min[k]);
  const s = opts.fit > 0 ? (opts.fit - 0.001) / Math.max(...ext) : (opts.scale || 1);
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) t[i + k] = (t[i + k] - min[k]) * s;
  const dim = ext.map(e => Math.max(1, Math.floor(e * s) + 1));
  if (dim[0] * dim[1] * dim[2] > 80e6) throw new Error(`Задалеко: ${dim.join('×')} блоків. Зменшіть розмір.`);
  const [DX, DY, DZ] = dim;
  const vol = new Uint8Array(DX * DY * DZ);
  const id = (x, y, z) => (x * DY + y) * DZ + z;
  const mark = (x, y, z) => {
    x = Math.min(DX - 1, Math.max(0, Math.floor(x))); y = Math.min(DY - 1, Math.max(0, Math.floor(y))); z = Math.min(DZ - 1, Math.max(0, Math.floor(z)));
    vol[id(x, y, z)] = 1;
  };

  // surface: dense barycentric sampling
  for (let f = 0; f < n; f++) {
    const o = f * 9;
    const a = [t[o], t[o + 1], t[o + 2]], b = [t[o + 3], t[o + 4], t[o + 5]], c = [t[o + 6], t[o + 7], t[o + 8]];
    const e = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]));
    const k = Math.max(1, Math.ceil(e / 0.4));
    for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) {
      const u = i / k, v = j / k, w = 1 - u - v;
      mark(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v);
    }
  }

  // solid: parity ray casting along +Y for each column
  if (opts.solid) {
    const cols = new Map();
    for (let f = 0; f < n; f++) {
      const o = f * 9;
      const ax = t[o], az = t[o + 2], bx = t[o + 3], bz = t[o + 5], cx = t[o + 6], cz = t[o + 8];
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(DX - 1, Math.ceil(Math.max(ax, bx, cx)));
      const z0 = Math.max(0, Math.floor(Math.min(az, bz, cz) - 0.5)), z1 = Math.min(DZ - 1, Math.ceil(Math.max(az, bz, cz)));
      const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
      if (Math.abs(det) < 1e-12) continue;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const px = x + 0.5 + 1.3e-5, pz = z + 0.5 + 2.7e-5;
        const u = ((px - ax) * (cz - az) - (cx - ax) * (pz - az)) / det;
        const v = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / det;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const y = t[o + 1] + u * (t[o + 4] - t[o + 1]) + v * (t[o + 7] - t[o + 1]);
        const k = x * DZ + z; let arr = cols.get(k); if (!arr) cols.set(k, arr = []); arr.push(y);
      }
    }
    for (const [k, ys] of cols) {
      ys.sort((a, b) => a - b);
      const x = Math.floor(k / DZ), z = k % DZ;
      for (let i = 0; i + 1 < ys.length; i += 2) {
        for (let y = Math.max(0, Math.ceil(ys[i] - 0.5)); y + 0.5 <= ys[i + 1] && y < DY; y++) vol[id(x, y, z)] = 1;
      }
    }
  }

  const out = [];
  const org = opts.origin || [0, 0, 0];
  for (let x = 0; x < DX; x++) for (let y = 0; y < DY; y++) for (let z = 0; z < DZ; z++)
    if (vol[id(x, y, z)]) out.push(x + org[0], y + org[1], z + org[2]);
  return { positions: Int32Array.from(out), dims: dim };
}

/* ----------------------------------- DXF ----------------------------------- */
/** Returns array of polylines: { pts:[[x,y],...], closed } */
export function parseDXF(text) {
  const lines = text.split(/\r?\n/);
  const pairs = [];
  for (let i = 0; i + 1 < lines.length; i += 2) pairs.push([parseInt(lines[i].trim(), 10), lines[i + 1].trim()]);
  const ents = [];
  let inEnt = false, cur = null;
  for (const [c, v] of pairs) {
    if (c === 2 && v === 'ENTITIES') inEnt = true;
    if (!inEnt) continue;
    if (c === 0) { if (cur) ents.push(cur); if (v === 'ENDSEC') { inEnt = false; cur = null; continue; } cur = { type: v, g: [] }; }
    else if (cur) cur.g.push([c, v]);
  }
  if (cur) ents.push(cur);

  const polys = [];
  const arcPts = (cx, cy, r, a0, a1) => {
    if (a1 < a0) a1 += 360;
    const seg = Math.max(8, Math.ceil((a1 - a0) / 3));
    const pts = []; for (let i = 0; i <= seg; i++) { const a = (a0 + (a1 - a0) * i / seg) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return pts;
  };
  const num = (g, c, d = 0) => { const e = g.find(p => p[0] === c); return e ? parseFloat(e[1]) : d; };
  let poly = null;
  for (const e of ents) {
    const g = e.g;
    switch (e.type) {
      case 'LINE': polys.push({ pts: [[num(g, 10), num(g, 20)], [num(g, 11), num(g, 21)]], closed: false }); break;
      case 'CIRCLE': polys.push({ pts: arcPts(num(g, 10), num(g, 20), num(g, 40), 0, 360), closed: true }); break;
      case 'ARC': polys.push({ pts: arcPts(num(g, 10), num(g, 20), num(g, 40), num(g, 50), num(g, 51)), closed: false }); break;
      case 'ELLIPSE': {
        const cx = num(g, 10), cy = num(g, 20), mx = num(g, 11), my = num(g, 21), ratio = num(g, 40, 1);
        let t0 = num(g, 41, 0), t1 = num(g, 42, Math.PI * 2); if (t1 < t0) t1 += Math.PI * 2;
        const a = Math.hypot(mx, my), rot = Math.atan2(my, mx), b = a * ratio;
        const pts = []; const seg = 128;
        for (let i = 0; i <= seg; i++) { const t = t0 + (t1 - t0) * i / seg; const x = a * Math.cos(t), y = b * Math.sin(t); pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); }
        polys.push({ pts, closed: Math.abs(t1 - t0 - Math.PI * 2) < 1e-6 });
        break;
      }
      case 'LWPOLYLINE': {
        const pts = []; const bul = []; let closed = (num(g, 70) & 1) === 1;
        for (const [c, v] of g) { if (c === 10) { pts.push([parseFloat(v), 0]); bul.push(0); } else if (c === 20) pts[pts.length - 1][1] = parseFloat(v); else if (c === 42) bul[bul.length - 1] = parseFloat(v); }
        polys.push({ pts: expandBulges(pts, bul, closed), closed });
        break;
      }
      case 'SPLINE': {
        const fit = [], ctl = [];
        for (const [c, v] of g) { if (c === 11) fit.push([parseFloat(v), 0]); else if (c === 21) fit[fit.length - 1][1] = parseFloat(v); if (c === 10) ctl.push([parseFloat(v), 0]); else if (c === 20) ctl[ctl.length - 1][1] = parseFloat(v); }
        const pts = fit.length >= 2 ? fit : ctl;
        polys.push({ pts, closed: (num(g, 70) & 1) === 1 });
        break;
      }
      case 'POLYLINE': poly = { pts: [], closed: (num(g, 70) & 1) === 1 }; break;
      case 'VERTEX': if (poly) poly.pts.push([num(g, 10), num(g, 20)]); break;
      case 'SEQEND': if (poly) { polys.push(poly); poly = null; } break;
    }
  }
  return polys.filter(p => p.pts.length >= 2);
}

function expandBulges(pts, bul, closed) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    out.push(pts[i]);
    const j = (i + 1) % n; if (!closed && j === 0) break;
    const b = bul[i]; if (!b) continue;
    const [x1, y1] = pts[i], [x2, y2] = pts[j];
    const theta = 4 * Math.atan(b), d = Math.hypot(x2 - x1, y2 - y1); if (d < 1e-12) continue;
    // centre lies on the left normal of the chord at distance d*(1-b²)/(4b) from its midpoint
    const off = d * (1 - b * b) / (4 * b);
    const nx = -(y2 - y1) / d, ny = (x2 - x1) / d;
    const cx = (x1 + x2) / 2 + nx * off, cy = (y1 + y2) / 2 + ny * off;
    const r = Math.hypot(x1 - cx, y1 - cy);
    const a0 = Math.atan2(y1 - cy, x1 - cx);
    const seg = Math.max(4, Math.ceil(Math.abs(theta) / 0.08));
    for (let k = 1; k < seg; k++) { const a = a0 + theta * k / seg; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  }
  return out;
}

/**
 * Rasterize DXF polylines onto a plane.
 * opts: { scale: blocks per unit (0 = fit), fit, fill: bool (even-odd fill of closed loops), plane: 'xz'|'xy'|'zy', origin, depth }
 */
export function rasterizeDXF(polys, opts) {
  const all = polys.flatMap(p => p.pts);
  const minX = Math.min(...all.map(p => p[0])), minY = Math.min(...all.map(p => p[1]));
  const maxX = Math.max(...all.map(p => p[0])), maxY = Math.max(...all.map(p => p[1]));
  const s = opts.fit > 0 ? (opts.fit - 0.001) / Math.max(maxX - minX, maxY - minY, 1e-9) : (opts.scale || 1);
  const P = polys.map(p => ({ closed: p.closed, pts: p.pts.map(([x, y]) => [(x - minX) * s, (y - minY) * s]) }));
  const W = Math.floor((maxX - minX) * s) + 1, H = Math.floor((maxY - minY) * s) + 1;
  if (W * H > 16e6) throw new Error(`Задалеко: ${W}×${H}`);
  const cells = new Uint8Array(W * H);
  const set = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H) cells[y * W + x] = 1; };
  for (const p of P) {
    const pts = p.closed ? [...p.pts, p.pts[0]] : p.pts;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const k = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.25));
      for (let j = 0; j <= k; j++) set(x1 + (x2 - x1) * j / k, y1 + (y2 - y1) * j / k);
    }
  }
  if (opts.fill) {
    const loops = P.filter(p => p.closed || (p.pts.length > 2 && Math.hypot(p.pts[0][0] - p.pts.at(-1)[0], p.pts[0][1] - p.pts.at(-1)[1]) < 1e-6 * s + 1e-9));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x + 0.5, py = y + 0.5; let c = false;
      for (const l of loops) {
        const pts = l.pts;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
        }
      }
      if (c) cells[y * W + x] = 1;
    }
  }
  const out = [];
  const plane = opts.plane || 'xz';
  const o = opts.origin || [0, 0, 0];
  const depth = Math.max(1, opts.depth | 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!cells[y * W + x]) continue;
    for (let d = 0; d < depth; d++) {
      if (plane === 'xz') out.push(o[0] + x, o[1] + d, o[2] + (H - 1 - y));   // DXF Y -> -Z (north up on screen)
      else if (plane === 'xy') out.push(o[0] + x, o[1] + y, o[2] + d);
      else out.push(o[0] + d, o[1] + y, o[2] + x);
    }
  }
  return { positions: Int32Array.from(out), dims: [W, H] };
}
