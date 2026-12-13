import { safeId } from './blocks.js';
// Sparse voxel storage + undo/redo history.
const OFF = 65536, S = 131072; // coords in [-65536, 65535]; max key ≈ 2.25e15 < 2^53

/** minecraft:air / cave_air / void_air (with or without block state) */
export const AIR = /^(minecraft:)?(cave_|void_)?air(\[|$)/;

export const key = (x, y, z) => ((x + OFF) * S + (y + OFF)) * S + (z + OFF);
export function unkey(k) {
  const z = (k % S) - OFF;
  k = (k - (z + OFF)) / S;
  const y = (k % S) - OFF;
  const x = (k - (y + OFF)) / S - OFF;
  return [x, y, z];
}

export class VoxelGrid {
  constructor() {
    this.map = new Map();      // key -> palette index
    this.palette = [];         // index -> block id
    this.paletteIdx = new Map();
    this.undoStack = [];
    this.redoStack = [];
    this.tx = null;
    this.listeners = [];
    this.version = 0;
  }

  onChange(fn) { this.listeners.push(fn); }
  emit() { this.version++; this.listeners.forEach(f => f(this)); }

  idx(id) {
    let i = this.paletteIdx.get(id);
    if (i === undefined) {
      const clean = safeId(id);   // ids from imported files: no HTML-capable characters
      if (clean !== id) return this.idx(clean || 'minecraft:stone');
      i = this.palette.length; this.palette.push(id); this.paletteIdx.set(id, i);
    }
    return i;
  }

  get count() { return this.map.size; }
  get(x, y, z) { const i = this.map.get(key(x, y, z)); return i === undefined ? null : this.palette[i]; }
  has(x, y, z) { return this.map.has(key(x, y, z)); }

  begin() { if (!this.tx) this.tx = new Map(); }

  /** id === null removes the block; air ids are emptiness too (filling with air carves) */
  set(x, y, z, id) {
    if (id != null && AIR.test(id)) id = null;
    if (x < -OFF || x >= OFF || y < -OFF || y >= OFF || z < -OFF || z >= OFF) return;
    const k = key(x, y, z);
    const old = this.map.has(k) ? this.map.get(k) : -1;
    const nw = id == null ? -1 : this.idx(id);
    if (old === nw) return;
    const auto = !this.tx;
    if (auto) this.begin();
    if (!this.tx.has(k)) this.tx.set(k, [old, nw]); else this.tx.get(k)[1] = nw;
    if (nw < 0) this.map.delete(k); else this.map.set(k, nw);
    if (auto) this.commit();
  }

  commit(label = '') {
    if (!this.tx) return;
    const changes = [];
    for (const [k, [o, n]] of this.tx) if (o !== n) changes.push(k, o, n);
    this.tx = null;
    if (changes.length) {
      this.undoStack.push({ label, changes });
      if (this.undoStack.length > 200) this.undoStack.shift();
      this.redoStack.length = 0;
    }
    this.emit();
  }

  /** merge the last n undo entries into one (a whole gizmo drag = one undo step) */
  mergeLast(n, label) {
    if (n < 2) return this.undoStack.at(-1);
    const m = new Map();
    for (const e of this.undoStack.splice(-n)) for (let i = 0; i < e.changes.length; i += 3) {
      const k = e.changes[i]; if (m.has(k)) m.get(k)[1] = e.changes[i + 2]; else m.set(k, [e.changes[i + 1], e.changes[i + 2]]);
    }
    const changes = []; for (const [k, [o, nw]] of m) if (o !== nw) changes.push(k, o, nw);
    const e = { label, changes }; this.undoStack.push(e); return e;
  }
  _apply(changes, useNew) {
    for (let i = 0; i < changes.length; i += 3) {
      const k = changes[i], v = useNew ? changes[i + 2] : changes[i + 1];
      if (v < 0) this.map.delete(k); else this.map.set(k, v);
    }
  }
  undo() { const e = this.undoStack.pop(); if (!e) return false; this._apply(e.changes, false); this.redoStack.push(e); this.emit(); return true; }
  redo() { const e = this.redoStack.pop(); if (!e) return false; this._apply(e.changes, true); this.undoStack.push(e); this.emit(); return true; }

  forEach(cb) {
    for (const [k, i] of this.map) { const [x, y, z] = unkey(k); cb(x, y, z, this.palette[i]); }
  }

  /** returns array of [x,y,z,id] (snapshot) optionally restricted to box */
  list(box = null) {
    const out = [];
    this.forEach((x, y, z, id) => {
      if (box && (x < box.min[0] || x > box.max[0] || y < box.min[1] || y > box.max[1] || z < box.min[2] || z > box.max[2])) return;
      out.push([x, y, z, id]);
    });
    return out;
  }

  bounds() {
    if (!this.map.size) return null;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    this.forEach((x, y, z) => {
      if (x < min[0]) min[0] = x; if (y < min[1]) min[1] = y; if (z < min[2]) min[2] = z;
      if (x > max[0]) max[0] = x; if (y > max[1]) max[1] = y; if (z > max[2]) max[2] = z;
    });
    return { min, max };
  }

  materials(box = null) {
    const counts = new Map();
    for (const [k, i] of this.map) {
      if (box) { const [x, y, z] = unkey(k); if (x < box.min[0] || x > box.max[0] || y < box.min[1] || y > box.max[1] || z < box.min[2] || z > box.max[2]) continue; }
      const id = this.palette[i]; counts.set(id, (counts.get(id) || 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1]);
  }

  clearAll(label = 'Очистити') {
    this.begin();
    for (const k of [...this.map.keys()]) { const [x, y, z] = unkey(k); this.set(x, y, z, null); }
    this.commit(label);
  }

  toJSON() {
    const blocks = [];
    const used = new Map(); const pal = [];
    for (const [k, i] of this.map) {
      let j = used.get(i); if (j === undefined) { j = pal.length; pal.push(this.palette[i]); used.set(i, j); }
      const [x, y, z] = unkey(k); blocks.push(x, y, z, j);
    }
    return { format: 'schematica-project', version: 1, palette: pal, blocks };
  }

  loadJSON(data, label = 'Відкрити проект') {
    if (!data || data.format !== 'schematica-project') throw new Error('Невідомий формат проекту');
    this.begin();
    for (const k of [...this.map.keys()]) { const [x, y, z] = unkey(k); this.set(x, y, z, null); }
    const b = data.blocks;
    for (let i = 0; i < b.length; i += 4) this.set(b[i], b[i + 1], b[i + 2], data.palette[b[i + 3]]);
    this.commit(label);
  }
}
