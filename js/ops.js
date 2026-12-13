// Editing operations on the voxel grid (all run inside one undo transaction).
import { key } from './voxels.js';
import { shellVolume } from './shapes.js';
import { parseState, stateToString } from './blocks.js';

export function normBox(a, b) {
  return { min: [0, 1, 2].map(i => Math.min(a[i], b[i])), max: [0, 1, 2].map(i => Math.max(a[i], b[i])) };
}
export const boxSize = b => [b.max[0] - b.min[0] + 1, b.max[1] - b.min[1] + 1, b.max[2] - b.min[2] + 1];

/** `id` may be a block id string or a pattern function (x,y,z) -> id */
const idFn = id => typeof id === 'function' ? id : () => id;

/** the boxes of a selection: several areas (Ctrl+select) are kept in `parts`, min/max is their bounding box */
export const partsOf = box => box.parts || [box];
/** blocks inside a selection; a selection may carry `mask` (Set of keys) = only those blocks, or `parts` = several boxes */
export function blocksIn(grid, box) {
  if (box && box.parts) {
    const seen = new Set(), out = [];
    for (const p of box.parts) for (const b of grid.list(p)) { const k = key(b[0], b[1], b[2]); if (!seen.has(k)) { seen.add(k); out.push(b); } }
    return out;
  }
  const l = grid.list(box);
  return box && box.mask ? l.filter(b => box.mask.has(key(b[0], b[1], b[2]))) : l;
}
/** add a box to a selection (Ctrl+select): boxes stay separate areas; a block-mask selection grows by the blocks in the box */
export function addToSelection(grid, sel, box) {
  if (!sel) return box;
  if (sel.mask) {
    const list = [...sel.mask].map(unkeyLocal);
    for (const b of grid.list(box)) list.push(b.slice(0, 3));
    return maskSelection(list) || sel;
  }
  const parts = [...partsOf(sel).map(p => ({ min: p.min.slice(), max: p.max.slice() })), { min: box.min.slice(), max: box.max.slice() }];
  return { min: [0, 1, 2].map(i => Math.min(...parts.map(p => p.min[i]))), max: [0, 1, 2].map(i => Math.max(...parts.map(p => p.max[i]))), parts };
}
export function boxFromKeys(keys, unkeyFn) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const k of keys) { const p = unkeyFn(k); for (let i = 0; i < 3; i++) { if (p[i] < min[i]) min[i] = p[i]; if (p[i] > max[i]) max[i] = p[i]; } }
  return isFinite(min[0]) ? { min, max, mask: keys } : null;
}
/** selection made of explicit blocks */
export function maskSelection(list) {
  const keys = new Set(list.map(([x, y, z]) => key(x, y, z)));
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const [x, y, z] of list) { const p = [x, y, z]; for (let i = 0; i < 3; i++) { if (p[i] < min[i]) min[i] = p[i]; if (p[i] > max[i]) max[i] = p[i]; } }
  return list.length ? { min, max, mask: keys } : null;
}
// after a transform of a masked selection the new selection = the placed blocks (+ originals for copies)
function remask(oldBox, newBox, placed, copy) {
  if (!oldBox.mask) return newBox;
  const list = placed.map(p => p.slice(0, 3));
  if (copy) for (const k of oldBox.mask) list.push(unkeyLocal(k));
  return maskSelection(list) || newBox;
}
const OFF = 65536, S = 131072; // must match voxels.js
function unkeyLocal(k) { const z = (k % S) - OFF; k = (k - (z + OFF)) / S; const y = (k % S) - OFF; const x = (k - (y + OFF)) / S - OFF; return [x, y, z]; }

/** 26-connected group of blocks starting at a block (optionally only the same block type) */
export function connectedBlocks(grid, start, sameType = false, limit = 2e6) {
  const id0 = grid.get(...start); if (!id0) return [];
  const seen = new Set([key(...start)]); const out = []; const q = [start];
  while (q.length && out.length < limit) {
    const [x, y, z] = q.pop(); out.push([x, y, z]);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      if (!dx && !dy && !dz) continue;
      const X = x + dx, Y = y + dy, Z = z + dz, k = key(X, Y, Z);
      if (seen.has(k)) continue;
      const id = grid.get(X, Y, Z); if (!id || (sameType && id !== id0)) continue;
      seen.add(k); q.push([X, Y, Z]);
    }
  }
  return out;
}

/** mode: add | sub | replace | intersect | paint(=replace) */
export function applyPositions(grid, pos, mode, id, label) {
  const f = idFn(id);
  grid.begin();
  if (mode === 'intersect') {
    const set = new Set();
    for (let i = 0; i < pos.length; i += 3) set.add(key(pos[i], pos[i + 1], pos[i + 2]));
    for (const [x, y, z] of grid.list()) if (!set.has(key(x, y, z))) grid.set(x, y, z, null);
  } else {
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2];
      if (mode === 'add') grid.set(x, y, z, f(x, y, z));
      else if (mode === 'sub') grid.set(x, y, z, null);
      else if (mode === 'replace') { if (grid.has(x, y, z)) grid.set(x, y, z, f(x, y, z)); }
    }
  }
  grid.commit(label);
}

export function fillBox(grid, sel, id, label = 'Заповнити') {
  const f = idFn(id);
  grid.begin();
  for (const box of partsOf(sel))
    for (let x = box.min[0]; x <= box.max[0]; x++) for (let y = box.min[1]; y <= box.max[1]; y++) for (let z = box.min[2]; z <= box.max[2]; z++) grid.set(x, y, z, f(x, y, z));
  grid.commit(label);
}

export function clearBox(grid, box, label = 'Видалити') {
  grid.begin();
  for (const [x, y, z] of blocksIn(grid, box)) grid.set(x, y, z, null);
  grid.commit(label);
}

export function replaceInBox(grid, box, from, to, surfaceOnly = false) {
  const f = idFn(to);
  grid.begin();
  for (const [x, y, z, id] of blocksIn(grid, box)) {
    if (from && id !== from) continue;
    if (surfaceOnly && grid.has(x + 1, y, z) && grid.has(x - 1, y, z) && grid.has(x, y + 1, z) && grid.has(x, y - 1, z) && grid.has(x, y, z + 1) && grid.has(x, y, z - 1)) continue;
    grid.set(x, y, z, f(x, y, z));
  }
  grid.commit(surfaceOnly ? 'Перефарбувати поверхню' : 'Замінити');
}

/**
 * Smart fill of space ENCLOSED by existing blocks.
 * axis: 'x' | 'y' | 'z' => every slice perpendicular to that axis is filled separately (2D contours),
 *       '3d' => closed volumes.  floorClosed: the bottom face of the region counts as a wall
 * (so an arch / dome standing on the ground still gets filled). Returns number of filled blocks.
 */
export function fillEnclosed(grid, sel, axis, floorClosed, id, label = 'Заливка контуру') {
  const f = idFn(id);
  grid.begin();
  let count = 0;
  for (const p of partsOf(sel)) count += fillEnclosedOne(grid, { min: p.min, max: p.max }, axis, floorClosed, f);
  grid.commit(label);
  return count;
}
function fillEnclosedOne(grid, box, axis, floorClosed, f) {
  const [sx, sy, sz] = boxSize(box);
  const n = sx * sy * sz;
  if (n > 40e6) throw new Error('Область завелика для заливки');
  const idx = (x, y, z) => (x * sy + y) * sz + z;
  const solid = new Uint8Array(n);
  for (const [x, y, z] of grid.list(box)) solid[idx(x - box.min[0], y - box.min[1], z - box.min[2])] = 1;
  const ax = axis === 'x' ? 0 : axis === 'y' ? 1 : axis === 'z' ? 2 : -1;
  const S3 = [sx, sy, sz];
  const outside = new Uint8Array(n);
  const stack = [];
  const seed = (x, y, z) => { const i = idx(x, y, z); if (!solid[i] && !outside[i]) { outside[i] = 1; stack.push(x, y, z); } };
  // seeds: boundary cells of the in-plane axes
  for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
    const p = [x, y, z]; let border = false;
    for (let a = 0; a < 3; a++) {
      if (a === ax) continue;
      if (p[a] === S3[a] - 1) border = true;
      if (p[a] === 0 && !(a === 1 && floorClosed)) border = true;
    }
    if (border) seed(x, y, z);
  }
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(d => ax < 0 || d[ax] === 0);
  while (stack.length) {
    const z = stack.pop(), y = stack.pop(), x = stack.pop();
    for (const d of dirs) {
      const X = x + d[0], Y = y + d[1], Z = z + d[2];
      if (X < 0 || Y < 0 || Z < 0 || X >= sx || Y >= sy || Z >= sz) continue;
      seed(X, Y, Z);
    }
  }
  let count = 0;
  for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
    const i = idx(x, y, z);
    if (solid[i] || outside[i]) continue;
    const X = x + box.min[0], Y = y + box.min[1], Z = z + box.min[2];
    grid.set(X, Y, Z, f(X, Y, Z)); count++;
  }
  return count;
}

/**
 * Bucket fill from a seed air cell. plane: 'xy' | 'zy' | 'xz' | '3d'. The fill may not leave `bounds`
 * (except through the floor when floorClosed) — otherwise the contour is open and nothing is filled.
 * recolor=true: seed is a block, recolors the connected region of the same block type instead.
 */
export function bucketFill(grid, seed, plane, bounds, floorClosed, id, recolor = false, limit = 3e6) {
  const f = idFn(id);
  const inPlane = { xy: [1, 1, 0], zy: [0, 1, 1], xz: [1, 0, 1], '3d': [1, 1, 1] }[plane] || [1, 1, 1];
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(d => d.every((v, i) => !v || inPlane[i]));
  const target = recolor ? grid.get(...seed) : null;
  if (recolor && !target) throw new Error('Клікніть по блоку');
  if (!recolor && grid.has(...seed)) throw new Error('Початкова точка зайнята блоком');
  const ok = (x, y, z) => recolor ? grid.get(x, y, z) === target : !grid.has(x, y, z);
  const seen = new Set([key(...seed)]); const cells = [seed]; const q = [seed];
  while (q.length) {
    const [x, y, z] = q.pop();
    for (const d of dirs) {
      const X = x + d[0], Y = y + d[1], Z = z + d[2];
      if (!recolor && bounds) {
        const out = X < bounds.min[0] || X > bounds.max[0] || Y > bounds.max[1] || Z < bounds.min[2] || Z > bounds.max[2];
        const below = Y < bounds.min[1];
        if (below && floorClosed) continue;
        if (out || below) throw new Error('Контур не замкнений — заливка "витікає" за межі. Виділіть область або закрийте контур');
      }
      const k = key(X, Y, Z); if (seen.has(k) || !ok(X, Y, Z)) continue;
      seen.add(k); cells.push([X, Y, Z]); q.push([X, Y, Z]);
      if (cells.length > limit) throw new Error('Забагато блоків для заливки');
    }
  }
  grid.begin();
  for (const [x, y, z] of cells) grid.set(x, y, z, f(x, y, z));
  grid.commit(recolor ? 'Перефарбувати область' : 'Заливка');
  return cells.length;
}

/** walls: 4 side walls (no floor/ceiling); frame: 12 edges; shellBox: all 6 faces */
export function boxOutline(grid, sel, id, kind) {
  const f = idFn(id);
  grid.begin();
  for (const box of partsOf(sel)) {
  const [x0, y0, z0] = box.min, [x1, y1, z1] = box.max;
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
    const ex = x === x0 || x === x1, ey = y === y0 || y === y1, ez = z === z0 || z === z1;
    let on = false;
    if (kind === 'walls') on = ex || ez;
    else if (kind === 'frame') on = (ex + ey + ez) >= 2;
    else on = ex || ey || ez;
    if (on) grid.set(x, y, z, f(x, y, z));
  }
  }
  grid.commit(kind === 'walls' ? 'Стіни' : kind === 'frame' ? 'Каркас' : 'Коробка');
}

/** Hollow existing blocks inside box keeping a shell of t blocks */
export function hollow(grid, sel, t, thick) {
  grid.begin();
  for (const box of partsOf(sel)) hollowOne(grid, sel.parts ? box : sel, t, thick);
  grid.commit('Порожнина (shell)');
}
function hollowOne(grid, box, t, thick) {
  const [sx, sy, sz] = boxSize(box).map(v => v + 2);
  const vol = new Uint8Array(sx * sy * sz);
  const idx = (x, y, z) => ((x - box.min[0] + 1) * sy + (y - box.min[1] + 1)) * sz + (z - box.min[2] + 1);
  const blocks = blocksIn(grid, box);
  for (const [x, y, z] of blocks) vol[idx(x, y, z)] = 1;
  const sh = shellVolume(vol, sx, sy, sz, t, thick);
  for (const [x, y, z] of blocks) if (!sh[idx(x, y, z)]) grid.set(x, y, z, null);
}

/* ---------------- block state rotation ---------------- */
const FACING_CW = { north: 'east', east: 'south', south: 'west', west: 'north' };
function rotateStateY(id, times) {
  const s = parseState(id); if (!s.Properties) return id;
  const P = { ...s.Properties };
  for (let i = 0; i < times; i++) {
    if (P.facing && FACING_CW[P.facing]) P.facing = FACING_CW[P.facing];
    if (P.axis === 'x') P.axis = 'z'; else if (P.axis === 'z') P.axis = 'x';
  }
  return stateToString(s.Name, P);
}
function mirrorState(id, axis) {
  const s = parseState(id); if (!s.Properties) return id;
  const P = { ...s.Properties };
  const sw = axis === 0 ? { east: 'west', west: 'east' } : axis === 2 ? { north: 'south', south: 'north' } : { up: 'down', down: 'up' };
  if (P.facing && sw[P.facing]) P.facing = sw[P.facing];
  if (axis === 1 && P.half) P.half = P.half === 'top' ? 'bottom' : P.half === 'bottom' ? 'top' : P.half;
  if (axis === 1 && P.type && (P.type === 'top' || P.type === 'bottom')) P.type = P.type === 'top' ? 'bottom' : 'top';
  return stateToString(s.Name, P);
}

/**
 * Generic transform: takes blocks in box, maps each [x,y,z,id] -> [x,y,z,id] (or array of them),
 * optionally keeping originals (copy=true).
 */
export function transformBox(grid, box, fn, copy, label) {
  const blocks = blocksIn(grid, box);
  const placed = [];
  for (const b of blocks) {
    const r = fn(b);
    if (!r) continue;
    if (Array.isArray(r[0])) placed.push(...r); else placed.push(r);
  }
  grid.begin();
  if (!copy) for (const [x, y, z] of blocks) grid.set(x, y, z, null);
  for (const [x, y, z, id] of placed) grid.set(x, y, z, id);
  grid.commit(label);
  return placed;
}

export function moveBox(grid, box, d, copy) {
  const placed = transformBox(grid, box, ([x, y, z, id]) => [x + d[0], y + d[1], z + d[2], id], copy, copy ? 'Копіювати зі зсувом' : 'Перемістити');
  const shift = b => ({ min: b.min.map((v, i) => v + d[i]), max: b.max.map((v, i) => v + d[i]) });
  const moved = shift(box);
  if (box.parts) moved.parts = copy ? [...box.parts, ...box.parts.map(shift)] : box.parts.map(shift);
  if (box.parts && copy) { moved.min = [0, 1, 2].map(i => Math.min(box.min[i], moved.min[i])); moved.max = [0, 1, 2].map(i => Math.max(box.max[i], moved.max[i])); }
  return remask(box, moved, placed, copy);
}

/** a selection (box, areas or block mask) shifted by d — pure, the grid is not touched */
export function shiftSel(sel, d) {
  const sh = b => ({ min: b.min.map((v, i) => v + d[i]), max: b.max.map((v, i) => v + d[i]) });
  const out = sh(sel);
  if (sel.parts) out.parts = sel.parts.map(sh);
  if (sel.mask) { out.mask = new Set(); for (const k of sel.mask) { const [x, y, z] = unkeyLocal(k); out.mask.add(key(x + d[0], y + d[1], z + d[2])); } }
  return out;
}
/**
 * Quarter turns about an axis, right-handed (n = +1 turns +X towards +Y around Z, +Y towards +Z around X,
 * +Z towards +X around Y), keeping the box centre in place. Returns a point mapper and the new box.
 */
export function quarterTurn(box, axis, n) {
  n = ((n % 4) + 4) % 4;
  const s = boxSize(box);
  const [u, v] = axis === 0 ? [1, 2] : axis === 1 ? [2, 0] : [0, 1];
  const ns = s.slice(); if (n % 2) { ns[u] = s[v]; ns[v] = s[u]; }
  const nmin = box.min.map((m, i) => m + Math.floor((s[i] - ns[i]) / 2));
  const map = p => {
    const r = [p[0] - box.min[0], p[1] - box.min[1], p[2] - box.min[2]];
    for (let i = 0; i < n; i++) { // (u, v) -> (-v, u) inside a box of size su × sv
      const ru = r[u], rv = r[v];
      r[u] = (i % 2 ? s[u] : s[v]) - 1 - rv; r[v] = ru;
    }
    return [r[0] + nmin[0], r[1] + nmin[1], r[2] + nmin[2]];
  };
  return { map, box: { min: nmin, max: nmin.map((m, i) => m + ns[i] - 1) }, n };
}
/** blocks of a selection turned (pure): -> { placed, sel } with block states (facing / axis) rotated for Y turns */
export function turnBlocks(blocks, sel, axis, n) {
  const q = quarterTurn(sel, axis, n); if (!q.n) return null;
  const st = (4 - q.n) % 4; // rotateStateY turns clockwise seen from above = negative right-handed
  const placed = blocks.map(([x, y, z, id]) => [...q.map([x, y, z]), axis === 1 ? rotateStateY(id, st) : id]);
  const out = sel.mask || sel.parts ? maskSelection(placed) || q.box : q.box;
  return { placed, sel: out };
}

/** Rotate around axis by 90°*times, anchored at box min corner. */
export function rotateBox(grid, box, axis, times, copy) {
  times = ((times % 4) + 4) % 4; if (!times) return box;
  const [x0, y0, z0] = box.min, [x1, y1, z1] = box.max;
  const rot1 = ([x, y, z], b) => {
    // rotate once inside box b (returns new coord and new box)
    const [a0, b0, c0] = b.min, [a1, b1, c1] = b.max;
    if (axis === 1) return [a0 + (c1 - z), y, c0 + (x - a0)];      // Y: clockwise from top
    if (axis === 0) return [x, b0 + (z - c0), c0 + (b1 - y)];      // X
    return [a0 + (b1 - y), b0 + (x - a0), z];                       // Z
  };
  const nb = b => {
    const s = boxSize(b);
    const ns = axis === 1 ? [s[2], s[1], s[0]] : axis === 0 ? [s[0], s[2], s[1]] : [s[1], s[0], s[2]];
    return { min: b.min.slice(), max: b.min.map((v, i) => v + ns[i] - 1) };
  };
  let out = { min: box.min.slice(), max: box.max.slice() };
  const placed = transformBox(grid, box, ([x, y, z, id]) => {
    let p = [x, y, z], b = { min: [x0, y0, z0], max: [x1, y1, z1] };
    for (let i = 0; i < times; i++) { p = rot1(p, b); b = nb(b); }
    return [...p, axis === 1 ? rotateStateY(id, times) : id];
  }, copy, 'Поворот');
  for (let i = 0; i < times; i++) out = nb(out);
  return remask(box, out, placed, copy);
}

/** Mirror across the box centre on axis; adjacent=true makes a mirrored copy attached on + side */
export function mirrorBox(grid, box, axis, mode) {
  const lo = box.min[axis], hi = box.max[axis];
  if (mode === 'copy') {
    const placed = transformBox(grid, box, b => { const n = b.slice(); n[axis] = hi + (hi - b[axis]) + 1; n[3] = mirrorState(b[3], axis); return n; }, true, 'Дзеркальна копія');
    const nb = { min: box.min.slice(), max: box.max.slice() }; nb.max[axis] = hi + (hi - lo) + 1; return remask(box, nb, placed, true);
  }
  if (mode === 'copyShared') { // mirrored copy sharing the edge row (odd symmetric result)
    const placed = transformBox(grid, box, b => { if (b[axis] === hi) return null; const n = b.slice(); n[axis] = hi + (hi - b[axis]); n[3] = mirrorState(b[3], axis); return n; }, true, 'Дзеркальна копія');
    const nb = { min: box.min.slice(), max: box.max.slice() }; nb.max[axis] = hi + (hi - lo); return remask(box, nb, placed, true);
  }
  const placed = transformBox(grid, box, b => { const n = b.slice(); n[axis] = lo + hi - b[axis]; n[3] = mirrorState(b[3], axis); return n; }, false, 'Віддзеркалити');
  return remask(box, box, placed, false);
}

export function linearPattern(grid, box, count, step) {
  transformBox(grid, box, ([x, y, z, id]) => {
    const r = [];
    for (let i = 1; i < count; i++) r.push([x + step[0] * i, y + step[1] * i, z + step[2] * i, id]);
    return r.length ? r : null;
  }, true, 'Лінійний масив');
}

/** Circular pattern around a vertical axis through (px, pz) (block-centre coordinates, may be .5) */
export function circularPattern(grid, box, count, px, pz, totalAngle = 360) {
  const step = (totalAngle >= 360 ? 360 / count : totalAngle / Math.max(1, count - 1)) * Math.PI / 180;
  transformBox(grid, box, ([x, y, z, id]) => {
    const r = [];
    for (let i = 1; i < count; i++) {
      const a = step * i, c = Math.cos(a), s = Math.sin(a);
      const dx = x + 0.5 - px, dz = z + 0.5 - pz;
      r.push([Math.floor(px + dx * c - dz * s), y, Math.floor(pz + dx * s + dz * c), id]);
    }
    return r.length ? r : null;
  }, true, 'Круговий масив');
}

export function scaleBox(grid, box, k) {
  k = Math.max(1, k | 0); if (k === 1) return box;
  const [x0, y0, z0] = box.min;
  const placed = transformBox(grid, box, ([x, y, z, id]) => {
    const r = [];
    for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) for (let c = 0; c < k; c++)
      r.push([x0 + (x - x0) * k + a, y0 + (y - y0) * k + b, z0 + (z - z0) * k + c, id]);
    return r;
  }, false, 'Масштаб ×' + k);
  return remask(box, { min: box.min.slice(), max: box.min.map((v, i) => v + boxSize(box)[i] * k - 1) }, placed, false);
}

/* clipboard */
export function copyBox(grid, box) {
  return { size: boxSize(box), blocks: blocksIn(grid, box).map(([x, y, z, id]) => [x - box.min[0], y - box.min[1], z - box.min[2], id]) };
}
export function paste(grid, clip, at, replaceAir = false) {
  grid.begin();
  if (replaceAir) for (const [x, y, z] of grid.list({ min: at, max: at.map((v, i) => v + clip.size[i] - 1) })) grid.set(x, y, z, null);
  for (const [x, y, z, id] of clip.blocks) grid.set(at[0] + x, at[1] + y, at[2] + z, id);
  grid.commit('Вставити');
  return { min: at.slice(), max: at.map((v, i) => v + clip.size[i] - 1) };
}

/* ------------------------------------------------------------------ horizontal "smart" fill under the cursor */
/** 4-connected flood in the horizontal layer of `seed`, limited to bounds (x/z).
 *  Returns the list of cells, or null if the region leaks out of bounds. Visited cells of a leaking
 *  region are added to `leaked` so other seeds in the same region are skipped quickly. */
export function enclosedLayer(grid, seed, bounds, leaked, limit = 2e6) {
  const [sx, y, sz] = seed;
  const k0 = key(sx, y, sz);
  if (grid.has(sx, y, sz) || leaked.has(k0)) return null;
  const seen = new Set([k0]); const cells = [seed]; const q = [seed];
  let leak = false;
  while (q.length && !leak) {
    const [x, , z] = q.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Z = z + dz;
      if (X < bounds.min[0] || X > bounds.max[0] || Z < bounds.min[2] || Z > bounds.max[2]) { leak = true; break; }
      const k = key(X, y, Z);
      if (seen.has(k) || grid.has(X, y, Z)) continue;
      if (leaked.has(k)) { leak = true; break; }
      seen.add(k); cells.push([X, y, Z]); q.push([X, y, Z]);
      if (cells.length > limit) { leak = true; break; }
    }
  }
  if (leak) { for (const k of seen) leaked.add(k); return null; }
  return cells;
}

/** try candidate empty cells (front to back along the view ray) until one lies in a closed horizontal region */
export function fillLayerAlongRay(grid, candidates, bounds, id) {
  const leaked = new Set();
  for (const c of candidates) {
    const cells = enclosedLayer(grid, c, bounds, leaked);
    if (!cells) continue;
    const f = idFn(id);
    grid.begin();
    for (const [x, y, z] of cells) grid.set(x, y, z, f(x, y, z));
    grid.commit('Заливка шару');
    return { count: cells.length, y: c[1] };
  }
  return null;
}

/* ------------------------------------------------------------------ paint helpers */
/** cells of an N×N square brush lying in the plane of the clicked face */
export function brushCells(center, normal, size) {
  const r = Math.floor(size / 2), ax = normal.findIndex(v => v !== 0);
  const [u, v] = [0, 1, 2].filter(i => i !== (ax < 0 ? 1 : ax));
  const out = [];
  for (let a = -r; a <= size - 1 - r; a++) for (let b = -r; b <= size - 1 - r; b++) {
    const p = center.slice(); p[u] += a; p[v] += b; out.push(p);
  }
  return out;
}
/** repaint the connected visible surface: same block type, same plane, face towards `normal` uncovered */
export function paintFace(grid, start, normal, id, limit = 1e6) {
  const from = grid.get(...start); if (!from) return 0;
  const f = idFn(id);
  const ax = normal.findIndex(v => v !== 0);
  const [u, v] = [0, 1, 2].filter(i => i !== ax);
  const front = p => { const q = p.slice(); q[ax] += normal[ax]; return q; };
  const ok = p => grid.get(...p) === from && !grid.has(...front(p));
  const seen = new Set([key(...start)]); const q = [start]; const cells = [start];
  while (q.length) {
    const p = q.pop();
    for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = p.slice(); n[u] += du; n[v] += dv;
      const k = key(...n); if (seen.has(k)) continue; seen.add(k);
      if (!ok(n)) continue;
      cells.push(n); q.push(n);
      if (cells.length > limit) break;
    }
  }
  grid.begin(); for (const p of cells) grid.set(...p, f(...p)); grid.commit('Фарбувати грань');
  return cells.length;
}
/** repaint every block of the same type connected (by faces) to `start` */
export function paintRegion(grid, start, id, limit = 3e6) {
  const from = grid.get(...start); if (!from) return 0;
  const f = idFn(id);
  const seen = new Set([key(...start)]); const q = [start]; const cells = [start];
  while (q.length) {
    const [x, y, z] = q.pop();
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const n = [x + dx, y + dy, z + dz]; const k = key(...n);
      if (seen.has(k)) continue; seen.add(k);
      if (grid.get(...n) !== from) continue;
      cells.push(n); q.push(n);
      if (cells.length > limit) break;
    }
  }
  grid.begin(); for (const p of cells) grid.set(...p, f(...p)); grid.commit('Фарбувати фігуру');
  return cells.length;
}
