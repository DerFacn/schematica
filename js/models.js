// Block models: most blocks are cubes, but stairs, slabs, doors, fences, panes, torches, plants… get their own
// shape (made of boxes or crossed sprites), still one block cell each. Also: block-state helpers and the
// "smart placement" rules (doors take 1×2, stairs face away from you, torches stick to walls…).
import * as THREE from 'three';

/* ------------------------------------------------------------------ block states */
export function parseId(id) {
  const i = id.indexOf('[');
  const base = i < 0 ? id : id.slice(0, i), props = {};
  if (i >= 0) for (const kv of id.slice(i + 1, id.lastIndexOf(']')).split(',')) { const [k, v] = kv.split('='); if (k && v !== undefined) props[k.trim()] = v.trim(); }
  return { base, name: base.replace(/^[^:]*:/, ''), props };
}
export function withProps(base, props) {
  const e = Object.entries(props);
  return e.length ? `${base}[${e.map(([k, v]) => `${k}=${v}`).join(',')}]` : base;
}
const DIRS = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0] };
const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
const LEFT = { north: 'west', west: 'south', south: 'east', east: 'north' };   // counter-clockwise seen from above
const RIGHT = { north: 'east', east: 'south', south: 'west', west: 'north' };
export const dirOfVec = v => Math.abs(v[0]) >= Math.abs(v[2]) ? (v[0] >= 0 ? 'east' : 'west') : (v[2] >= 0 ? 'south' : 'north');

/* ------------------------------------------------------------------ shapes */
const WOOD_FENCE = /_fence$/, PANE = /(_pane|^glass_pane|^iron_bars)$/, WALL = /_wall$/;
const CROSS = /(sapling|propagule|_tulip|dandelion|poppy|orchid|allium|azure_bluet|oxeye_daisy|cornflower|lily_of_the_valley|wither_rose|torchflower$|sunflower|lilac|rose_bush|peony|pitcher_plant|^short_grass|^grass$|^tall_grass|^fern|large_fern|dead_bush|_mushroom$|_fungus$|_roots$|^cobweb|sugar_cane|^bamboo$|_coral$|_coral_fan$|^seagrass|tall_seagrass|^kelp|kelp_plant|sweet_berry_bush|nether_sprouts|hanging_roots|^torch$|^soul_torch$|^redstone_torch$|wall_torch$|_bud$|amethyst_cluster|pointed_dripstone|^chain$|spore_blossom|cave_vines|weeping_vines|twisting_vines|glow_berries)/;
/** boxes in 1/16 units: [x0,y0,z0,x1,y1,z1] */
function boxesFor(name, p, mask) {
  const B = [];
  const box = (...a) => B.push(a);
  if (/_stairs$/.test(name)) {
    const top = p.half === 'top';
    box(0, top ? 8 : 0, 0, 16, top ? 16 : 8, 16);
    const f = p.facing || 'north', y0 = top ? 0 : 8, y1 = top ? 8 : 16;
    if (f === 'north') box(0, y0, 0, 16, y1, 8); else if (f === 'south') box(0, y0, 8, 16, y1, 16);
    else if (f === 'east') box(8, y0, 0, 16, y1, 16); else box(0, y0, 0, 8, y1, 16);
    return B;
  }
  if (/_slab$/.test(name)) { if (p.type === 'double') return null; p.type === 'top' ? box(0, 8, 0, 16, 16, 16) : box(0, 0, 0, 16, 8, 16); return B; }
  if (/_trapdoor$/.test(name)) {
    if (p.open === 'true') return [plate(OPP[p.facing || 'north'], 3)];
    return [p.half === 'top' ? [0, 13, 0, 16, 16, 16] : [0, 0, 0, 16, 3, 16]];
  }
  if (/_door$/.test(name)) {
    const f = p.facing || 'north';
    const side = p.open === 'true' ? (p.hinge === 'right' ? RIGHT[f] : LEFT[f]) : OPP[f];
    return [plate(side, 3)];
  }
  if (/_fence_gate$/.test(name)) {
    const ax = p.facing === 'east' || p.facing === 'west';
    return ax ? [[7, 5, 0, 9, 16, 2], [7, 5, 14, 9, 16, 16], [7, 6, 2, 9, 9, 14], [7, 12, 2, 9, 15, 14]] : [[0, 5, 7, 2, 16, 9], [14, 5, 7, 16, 16, 9], [2, 6, 7, 14, 9, 9], [2, 12, 7, 14, 15, 9]];
  }
  if (WOOD_FENCE.test(name)) {
    box(6, 0, 6, 10, 16, 10);
    arms(mask, (x0, z0, x1, z1) => { box(x0, 6, z0, x1, 9, z1); box(x0, 12, z0, x1, 15, z1); }, 7, 9, 6, 10);
    return B;
  }
  if (WALL.test(name)) {
    box(4, 0, 4, 12, 16, 12);
    arms(mask, (x0, z0, x1, z1) => box(x0, 0, z0, x1, 14, z1), 5, 11, 4, 12);
    return B;
  }
  if (PANE.test(name)) {
    box(7, 0, 7, 9, 16, 9);
    arms(mask, (x0, z0, x1, z1) => box(x0, 0, z0, x1, 16, z1), 7, 9, 7, 9);
    return B;
  }
  if (/(_carpet|^moss_carpet)$/.test(name)) return [[0, 0, 0, 16, 1, 16]];
  if (/pressure_plate$/.test(name)) return [[1, 0, 1, 15, 1, 15]];
  if (/rail$/.test(name)) return [[0, 0, 0, 16, 1, 16]];
  if (/_button$/.test(name)) {
    if (p.face === 'floor') return [[5, 0, 6, 11, 2, 10]];
    if (p.face === 'ceiling') return [[5, 14, 6, 11, 16, 10]];
    const s = OPP[p.facing || 'north'];
    return [{ north: [5, 6, 0, 11, 10, 2], south: [5, 6, 14, 11, 10, 16], west: [0, 6, 5, 2, 10, 11], east: [14, 6, 5, 16, 10, 11] }[s]];
  }
  if (name === 'ladder' || name === 'vine') return [plate(OPP[p.facing || 'north'], 1)];
  if (name === 'snow') { const n = +(p.layers || 1); return n >= 8 ? null : [[0, 0, 0, 16, 2 * n, 16]]; }
  if (/_bed$/.test(name)) return [[0, 0, 0, 16, 9, 16]];
  if (/^(chest|trapped_chest|ender_chest)$/.test(name)) return [[1, 0, 1, 15, 14, 15]];
  if (/lantern$/.test(name)) return [[5, 0, 5, 11, 7, 11], [6, 7, 6, 10, 9, 10]];
  if (/candle$/.test(name)) return [[7, 0, 7, 9, 6, 9]];
  if (name === 'flower_pot' || /^potted_/.test(name)) return [[5, 0, 5, 11, 6, 11]];
  if (/^(end_rod|lightning_rod)$/.test(name)) return [[7, 0, 7, 9, 16, 9]];
  if (name === 'enchanting_table') return [[0, 0, 0, 16, 12, 16]];
  if (name === 'stonecutter') return [[0, 0, 0, 16, 9, 16]];
  if (name === 'daylight_detector') return [[0, 0, 0, 16, 6, 16]];
  if (name === 'campfire' || name === 'soul_campfire') return [[0, 0, 0, 16, 7, 16]];
  if (name === 'cactus') return [[1, 0, 1, 15, 16, 15]];
  if (name === 'lily_pad') return [[0, 0, 0, 16, 1, 16]];
  if (/_head$|_skull$/.test(name)) return [[4, 0, 4, 12, 8, 12]];
  if (/^(dirt_path|farmland)$/.test(name)) return [[0, 0, 0, 16, 15, 16]];
  if (name === 'cake') return [[1, 0, 1, 15, 8, 15]];
  if (/^(repeater|comparator)$/.test(name)) return [[0, 0, 0, 16, 2, 16]];
  if (/_sign$|_banner$/.test(name)) return [[0, 0, 7, 16, 16, 9]];
  return null;   // full cube
}
/** a thin plate (thickness t/16) on one side of the cell */
function plate(side, t) {
  return { north: [0, 0, 0, 16, 16, t], south: [0, 0, 16 - t, 16, 16, 16], west: [0, 0, 0, t, 16, 16], east: [16 - t, 0, 0, 16, 16, 16] }[side];
}
/** connection arms of fences / walls / panes: mask bits N=1 E=2 S=4 W=8; lo..hi = arm width, p0..p1 = post */
function arms(mask, f, lo, hi, p0, p1) {
  if (mask & 1) f(lo, 0, hi, p0);
  if (mask & 4) f(lo, p1, hi, 16);
  if (mask & 8) f(0, lo, p0, hi);
  if (mask & 2) f(p1, lo, 16, hi);
}

const nameOf = id => parseId(id).name;
/** fences, walls and panes join their neighbours (computed from the grid, so they work without states) */
export function connectGroup(id) {
  const n = nameOf(id);
  if (/_fence_gate$/.test(n)) return 'fence';
  if (WOOD_FENCE.test(n)) return /nether_brick/.test(n) ? 'nfence' : 'fence';
  if (WALL.test(n)) return 'wall';
  if (PANE.test(n)) return 'pane';
  return null;
}
const kindCache = new Map();
/** 'cube' | 'cross' | 'boxes' */
export function modelKind(id) {
  let k = kindCache.get(id);
  if (k) return k;
  const { name, props } = parseId(id);
  k = CROSS.test(name) ? 'cross' : (connectGroup(id) || boxesFor(name, props, 15)) ? 'boxes' : 'cube';
  kindCache.set(id, k);
  return k;
}
export const isFullCube = id => modelKind(id) === 'cube';

/* ------------------------------------------------------------------ geometry */
// faces in BoxGeometry order: px, nx, py, ny, pz, nz — the group index is the face's material
function addBox(F, [x0, y0, z0, x1, y1, z1]) {
  [x0, y0, z0, x1, y1, z1] = [x0, y0, z0, x1, y1, z1].map(v => v / 16);
  const q = (f, n, pts, uv) => F[f].push({ n, pts, uv });
  q(0, [1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[1 - z1, y0], [1 - z0, y0], [1 - z0, y1], [1 - z1, y1]]);
  q(1, [-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
  q(2, [0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [[x0, 1 - z1], [x1, 1 - z1], [x1, 1 - z0], [x0, 1 - z0]]);
  q(3, [0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  q(4, [0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  q(5, [0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[1 - x1, y0], [1 - x0, y0], [1 - x0, y1], [1 - x1, y1]]);
}
function toGeometry(F) {
  const pos = [], nor = [], uv = [], idx = [], g = new THREE.BufferGeometry();
  let start = 0;
  F.forEach((quads, fi) => {
    for (const { n, pts, uv: t } of quads) {
      const b = pos.length / 3;
      for (let i = 0; i < 4; i++) { pos.push(pts[i][0] - 0.5, pts[i][1] - 0.5, pts[i][2] - 0.5); nor.push(...n); uv.push(...t[i]); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const count = quads.length * 6;
    if (count) g.addGroup(start, count, fi);
    start += count;
  });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
const geoCache = new Map();
/** geometry for a block id (null = plain cube); mask = neighbour connections for fences / walls / panes */
export function geometryFor(id, mask = 0) {
  const kind = modelKind(id);
  if (kind === 'cube') return null;
  const ck = id + '|' + mask;
  let g = geoCache.get(ck);
  if (g) return g;
  const F = [[], [], [], [], [], []];
  const { name, props } = parseId(id);
  if (kind === 'cross') {
    // two crossed sprites (like plants and torches in the game); wall torches lean on their wall
    let dx = 0, dz = 0;
    if (/wall_torch$/.test(name)) { const d = DIRS[OPP[props.facing || 'north']]; dx = d[0] * 0.3; dz = d[2] * 0.3; }
    const s = 0.5 - 0.5 / Math.SQRT2 * 0.98, e = 1 - s, h = /torch$/.test(name) ? 1 : 1;
    const quad = (a, b) => ({ n: [b[2] - a[2], 0, a[0] - b[0]].map(v => v / Math.hypot(b[0] - a[0], b[2] - a[2])), pts: [[a[0] + dx, 0, a[2] + dz], [b[0] + dx, 0, b[2] + dz], [b[0] + dx, h, b[2] + dz], [a[0] + dx, h, a[2] + dz]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    F[0].push(quad([s, 0, s], [e, 0, e]), quad([s, 0, e], [e, 0, s]));
  } else {
    for (const b of boxesFor(name, props, mask) || [[0, 0, 0, 16, 16, 16]]) addBox(F, b);
  }
  g = toGeometry(F);
  geoCache.set(ck, g);
  return g;
}

/* ------------------------------------------------------------------ smart placement */
const ORIENT_TO_VIEW = /(_stairs|_door|_bed|_fence_gate)$/;              // facing = where you look
const FRONT_TO_YOU = /^(furnace|smoker|blast_furnace|chest|trapped_chest|ender_chest|barrel|dispenser|dropper|observer|beehive|bee_nest|carved_pumpkin|jack_o_lantern|loom|stonecutter|lectern|crafter|piston|sticky_piston|.*_glazed_terracotta)$/;
const TALL_PLANT = /^(tall_grass|large_fern|sunflower|lilac|rose_bush|peony|pitcher_plant|tall_seagrass)$/;
/**
 * cells to set when placing `id` at t: [[x,y,z,id], ...] (empty = cannot place).
 * look = camera forward vector, normal = the clicked face, isFree(x,y,z) = cell can be used
 */
export function placement(id, t, look, normal, isFree) {
  const { base, name, props } = parseId(id);
  const p = { ...props }, explicit = id.includes('[');
  const view = dirOfVec(look), horizontal = normal && (normal[0] || normal[2]);
  if (!explicit) {
    if (ORIENT_TO_VIEW.test(name)) p.facing = view;
    if (/_stairs$/.test(name) && normal?.[1] < 0) p.half = 'top';
    if (/_slab$/.test(name) && normal?.[1] < 0) p.type = 'top';
    if (/_trapdoor$/.test(name)) { p.facing = OPP[view]; p.half = normal?.[1] < 0 ? 'top' : 'bottom'; }
    if (FRONT_TO_YOU.test(name)) p.facing = OPP[view];
    if (/(_log|_wood|_stem|_hyphae|^basalt|^polished_basalt|_pillar|^hay_block|^bone_block|^chain|^bamboo_block)$/.test(name) && normal) p.axis = normal[0] ? 'x' : normal[2] ? 'z' : 'y';
    if ((name === 'ladder' || /_button$/.test(name)) && horizontal) p.facing = dirOfVec(normal);
    if (/_button$/.test(name)) p.face = horizontal ? 'wall' : normal?.[1] < 0 ? 'ceiling' : 'floor';
  }
  // torches on a wall become wall torches
  if (/^(torch|soul_torch|redstone_torch)$/.test(name) && horizontal && !explicit) {
    return [[...t, withProps(base.replace(/torch$/, 'wall_torch'), { facing: dirOfVec(normal) })]];
  }
  if (/_door$/.test(name)) {
    if (!isFree(t[0], t[1] + 1, t[2])) return [];
    if (!p.hinge) p.hinge = 'left';
    return [[...t, withProps(base, { ...p, half: 'lower' })], [t[0], t[1] + 1, t[2], withProps(base, { ...p, half: 'upper' })]];
  }
  if (TALL_PLANT.test(name)) {
    if (!isFree(t[0], t[1] + 1, t[2])) return [];
    return [[...t, withProps(base, { half: 'lower' })], [t[0], t[1] + 1, t[2], withProps(base, { half: 'upper' })]];
  }
  if (/_bed$/.test(name)) {
    const d = DIRS[p.facing || view], h = [t[0] + d[0], t[1], t[2] + d[2]];
    if (!isFree(...h)) return [];
    return [[...t, withProps(base, { facing: p.facing || view, part: 'foot' })], [...h, withProps(base, { facing: p.facing || view, part: 'head' })]];
  }
  return [[...t, explicit ? id : withProps(base, p)]];
}
/** the other half of a door / tall plant / bed, or null */
export function partnerOf(x, y, z, id) {
  const { name, props: p } = parseId(id);
  if ((/_door$/.test(name) || TALL_PLANT.test(name)) && p.half) return [x, y + (p.half === 'lower' ? 1 : -1), z];
  if (/_bed$/.test(name) && p.part && p.facing) { const d = DIRS[p.facing], s = p.part === 'foot' ? 1 : -1; return [x + d[0] * s, y, z + d[2] * s]; }
  return null;
}
