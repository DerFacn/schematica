// Ready-made small builds for the "Presets" tab: simple on purpose, so beginners can place one,
// move / turn it with the manipulator and take it apart. Each preset returns [x,y,z,id] from (0,0,0).
import { blockColor } from './blocks.js';

class Build {
  constructor() { this.m = new Map(); }
  set(x, y, z, id) { this.m.set(`${x},${y},${z}`, id ? [x, y, z, id.includes(':') ? id : 'minecraft:' + id] : null); }
  box(x0, y0, z0, x1, y1, z1, id) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, id); }
  /** vertical walls around a rectangle (corners can be another block) */
  walls(x0, y0, z0, x1, y1, z1, id, corner = id) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) { this.set(x, y, z0, id); this.set(x, y, z1, id); }
      for (let z = z0; z <= z1; z++) { this.set(x0, y, z, id); this.set(x1, y, z, id); }
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) this.set(x, y, z, corner);
    }
  }
  /** horizontal disc / ring around (cx, cz) */
  disc(cx, y, cz, r, id, ring = false) {
    const R = r + 0.5, inside = (i, j) => i * i + j * j <= R * R;
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      if (!inside(i, j)) continue;
      if (ring && inside(i + 1, j) && inside(i - 1, j) && inside(i, j + 1) && inside(i, j - 1)) continue;
      this.set(cx + i, y, cz + j, id);
    }
  }
  list() {
    const out = [...this.m.values()].filter(Boolean);
    const mn = [0, 1, 2].map(k => Math.min(...out.map(b => b[k])));
    return out.map(([x, y, z, id]) => [x - mn[0], y - mn[1], z - mn[2], id]);
  }
}

function house() {
  const b = new Build();
  b.box(0, 0, 0, 8, 0, 8, 'cobblestone');
  b.walls(0, 1, 0, 8, 4, 8, 'oak_planks', 'oak_log');
  for (const x of [2, 6]) for (const y of [2, 3]) { b.set(x, y, 0, 'glass_pane'); b.set(x, y, 8, 'glass_pane'); }
  for (const z of [3, 5]) for (const y of [2, 3]) { b.set(0, y, z, 'glass_pane'); b.set(8, y, z, 'glass_pane'); }
  b.set(4, 1, 8, 'oak_door[facing=south,half=lower]'); b.set(4, 2, 8, 'oak_door[facing=south,half=upper]');
  // gable roof sloping along Z
  for (let k = 0; k <= 4; k++) for (let x = -1; x <= 9; x++) {
    b.set(x, 5 + k, -1 + k, 'spruce_stairs[facing=south,half=bottom]');
    b.set(x, 5 + k, 9 - k, 'spruce_stairs[facing=north,half=bottom]');
    if (x >= 0 && x <= 8 && (x === 0 || x === 8)) for (let z = k; z <= 8 - k; z++) b.set(x, 5 + k, z, 'oak_planks');
  }
  for (let x = -1; x <= 9; x++) b.set(x, 9, 4, 'spruce_slab[type=bottom]');
  b.set(4, 4, 4, 'lantern[hanging=true]'); b.set(6, 1, 1, 'crafting_table'); b.set(7, 1, 1, 'furnace[facing=south]'); b.set(2, 1, 2, 'chest[facing=south]');
  return b.list();
}

function hangar() {
  const b = new Build(); const W = 21, H = 11, L = 26, a = (W - 1) / 2;
  const inside = (x, y) => y >= 0 && ((x - a) ** 2) / ((a + 0.5) ** 2) + (y ** 2) / ((H - 0.5) ** 2) <= 1;
  for (let z = 0; z < L; z++) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    if (!inside(x, y)) continue;
    const shell = !inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1);
    if (shell) b.set(x, y + 1, z, z % 5 === 0 ? 'gray_concrete' : y > H - 4 ? 'white_stained_glass' : 'white_concrete');
    else if (z === 0 || z === L - 1) b.set(x, y + 1, z, 'light_gray_concrete');
  }
  b.box(-1, 0, -1, W, 0, L + 3, 'smooth_stone');
  for (let x = 4; x <= W - 5; x++) for (let y = 1; y <= 8; y++) b.set(x, y, L - 1, null); // gate
  for (let z = L; z < L + 4; z++) for (const x of [5, 15]) b.set(x, 0, z, 'yellow_concrete');
  return b.list();
}

function windmill() {
  const b = new Build(); const c = 5;
  for (let y = 0; y <= 6; y++) b.disc(c, y, c, 4, 'cobblestone', y > 0);
  for (let y = 7; y <= 12; y++) b.disc(c, y, c, 3, 'spruce_planks', true);
  b.disc(c, 7, c, 3, 'spruce_planks');
  for (let r = 3, y = 13; r >= 0; r--, y++) b.disc(c, y, c, r, 'dark_oak_planks');
  b.set(c, 1, c + 4, null); b.set(c, 2, c + 4, null);
  for (const y of [4, 9]) { b.set(c + 3, y, c, 'glass_pane'); b.set(c - 3, y, c, 'glass_pane'); }
  // sails on the front (+Z), hub at y = 10
  const hz = c + 4, hy = 10;
  b.set(c, hy, hz, 'oak_log[axis=z]');
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= 7; i++) {
    const x = c + dx * i, y = hy + dy * i; b.set(x, y, hz, 'oak_fence');
    if (i >= 2) { const sx = dy ? 1 : 0, sy = dx ? 1 : 0; b.set(x + sx, y - sy, hz, 'white_wool'); b.set(x + 2 * sx, y - 2 * sy, hz, 'white_wool'); }
  }
  return b.list();
}

function gasStation() {
  const b = new Build();
  b.box(0, 0, 0, 25, 0, 17, 'gray_concrete');
  for (let x = 0; x <= 25; x++) if (x % 4 < 2) b.set(x, 0, 15, 'white_concrete');
  // canopy on four pillars
  for (const [x, z] of [[3, 3], [12, 3], [3, 10], [12, 10]]) b.box(x, 1, z, x, 5, z, 'white_concrete');
  b.box(1, 6, 1, 14, 6, 12, 'white_concrete'); b.walls(1, 6, 1, 14, 6, 12, 'red_concrete');
  for (const x of [5, 10]) for (const z of [5, 8]) b.set(x, 5, z, 'sea_lantern');
  // pumps
  for (const x of [6, 9]) { b.set(x, 1, 6, 'iron_block'); b.set(x, 2, 6, 'red_concrete'); b.set(x, 3, 6, 'black_concrete'); b.set(x, 1, 7, 'iron_block'); b.set(x, 2, 7, 'red_concrete'); }
  // shop
  b.box(17, 1, 2, 24, 1, 9, 'light_gray_concrete');
  b.walls(17, 1, 2, 24, 4, 9, 'light_gray_concrete', 'gray_concrete');
  for (let z = 3; z <= 8; z++) for (let y = 2; y <= 3; y++) b.set(17, y, z, 'glass');
  b.set(17, 1, 5, null); b.set(17, 2, 5, null);
  b.box(16, 5, 1, 25, 5, 10, 'white_concrete');
  for (let z = 2; z <= 9; z++) b.set(16, 5, z, 'yellow_concrete');
  return b.list();
}

function factory() {
  const b = new Build(); const X = 19, Z = 11;
  b.box(0, 0, 0, X, 0, Z, 'stone_bricks');
  b.walls(0, 1, 0, X, 6, Z, 'bricks', 'stone_bricks');
  for (let x = 2; x < X - 1; x += 3) for (let y = 3; y <= 4; y++) { b.set(x, y, 0, 'glass'); b.set(x, y, Z, 'glass'); }
  for (let z = 4; z <= 7; z++) for (let y = 1; y <= 4; y++) b.set(0, y, z, null);              // loading gate
  for (let z = 3; z <= 8; z++) { b.set(0, 5, z, 'iron_block'); }
  // saw-tooth roof: each tooth rises along X, glazed on its steep side
  for (let t = 0; t < 4; t++) {
    const x0 = t * 5;
    for (let i = 0; i < 5; i++) for (let z = 0; z <= Z; z++) {
      const x = x0 + i; if (x > X) continue;
      b.set(x, 7 + Math.floor(i * 0.8), z, i === 4 ? 'glass' : 'stone_bricks');
      if (i === 4) for (let y = 7; y < 10; y++) b.set(x, y, z, 'glass');
    }
  }
  // chimney
  for (let y = 1; y <= 17; y++) b.box(X - 3, y, Z + 1, X - 2, y, Z + 2, y % 5 === 0 ? 'stone_bricks' : 'bricks');
  for (const [x, z] of [[X - 3, Z + 1], [X - 2, Z + 1], [X - 3, Z + 2], [X - 2, Z + 2]]) b.set(x, 18, z, 'stone_brick_wall');
  // a tank next to it
  for (let y = 1; y <= 5; y++) b.disc(X + 4, y, 3, 2, y === 5 ? 'iron_block' : 'light_gray_concrete', y < 5);
  b.disc(X + 4, 0, 3, 2, 'stone_bricks');
  return b.list();
}

function lighthouse() {
  const b = new Build(); const c = 4;
  b.disc(c, 0, c, 4, 'stone_bricks');
  for (let y = 1; y <= 17; y++) b.disc(c, y, c, y < 9 ? 3 : 2, Math.floor((y - 1) / 3) % 2 ? 'red_concrete' : 'white_concrete', true);
  b.disc(c, 18, c, 4, 'stone_bricks');
  b.disc(c, 19, c, 4, 'iron_bars', true);
  for (let y = 19; y <= 21; y++) b.disc(c, y, c, 2, 'glass', true);
  b.set(c, 19, c, 'glowstone'); b.set(c, 20, c, 'glowstone');
  b.disc(c, 22, c, 2, 'red_concrete'); b.disc(c, 23, c, 1, 'red_concrete'); b.set(c, 24, c, 'lightning_rod');
  b.set(c, 1, c + 3, null); b.set(c, 2, c + 3, null);
  return b.list();
}

/** amphitheatre: semicircle of stepped seats (real stairs) facing a stage with a colonnade and a pediment */
function theatre() {
  const b = new Build(); const cx = 20, cz = 11;
  // orchestra floor and the stage
  b.disc(cx, 0, cz, 7, 'polished_andesite');
  b.box(2, 0, 0, 38, 1, 6, 'smooth_stone');
  for (let x = 2; x <= 38; x++) b.set(x, 1, 6, 'smooth_stone_slab[type=bottom]');
  for (let x = 17; x <= 23; x++) b.set(x, 1, 6, 'stone_brick_stairs[facing=north,half=bottom]');   // steps up to the stage
  // stage building (skene): back wall with three doors
  b.box(2, 2, 0, 38, 11, 0, 'quartz_block');
  for (const dx of [11, 20, 29]) { b.set(dx, 2, 0, 'dark_oak_door[facing=south,half=lower,hinge=left]'); b.set(dx, 3, 0, 'dark_oak_door[facing=south,half=upper,hinge=left]'); b.set(dx, 4, 0, 'chiseled_quartz_block'); }
  // colonnade: pillars with capitals, an architrave and a triangular pediment
  for (let x = 4; x <= 36; x += 4) {
    b.set(x, 2, 4, 'quartz_slab[type=bottom]'); b.set(x, 2, 4, 'smooth_quartz');
    for (let y = 3; y <= 8; y++) b.set(x, y, 4, 'quartz_pillar[axis=y]');
    b.set(x, 9, 4, 'chiseled_quartz_block');
  }
  b.box(2, 10, 0, 38, 10, 5, 'smooth_quartz');
  for (let x = 2; x <= 38; x++) b.set(x, 11, 5, 'smooth_quartz_slab[type=bottom]');
  for (let k = 0; k <= 9; k++) for (let x = 2 + 2 * k; x <= 38 - 2 * k; x++) {
    const edge = x === 2 + 2 * k || x === 38 - 2 * k || x === 3 + 2 * k || x === 37 - 2 * k;
    for (let z = 0; z <= 5; z++) b.set(x, 11 + k, z, edge && z === 5 ? (x < cx ? 'quartz_stairs[facing=east,half=bottom]' : 'quartz_stairs[facing=west,half=bottom]') : 'quartz_block');
  }
  // seats: rings of stairs rising away from the orchestra, solid stone underneath, two aisles
  for (let x = cx - 19; x <= cx + 19; x++) for (let z = cz - 1; z <= cz + 19; z++) {
    const d = Math.hypot(x - cx, z - cz), r = Math.floor(d);
    if (r < 8 || r > 18) continue;
    const h = r - 7, ang = Math.atan2(z - cz, x - cx) * 180 / Math.PI;
    const aisle = Math.abs(ang - 60) < 4 || Math.abs(ang - 120) < 4;
    b.box(x, 0, z, x, h - 1, z, 'stone_bricks');
    const out = Math.abs(x - cx) > Math.abs(z - cz) ? (x > cx ? 'east' : 'west') : 'south';
    b.set(x, h, z, aisle ? 'stone_brick_slab[type=bottom]' : `${r % 3 ? 'stone_brick' : 'polished_andesite'}_stairs[facing=${out},half=bottom]`);
  }
  // lanterns along the stage front
  for (let x = 4; x <= 36; x += 8) b.set(x, 2, 6, 'lantern');
  return b.list();
}

/** castle: curtain wall with battlements, four round towers with cone roofs, a gatehouse and a keep */
function castle() {
  const b = new Build(); const A = 3, Z = 31;
  b.box(A, 0, A, Z, 0, Z, 'grass_block');
  b.walls(A, 1, A, Z, 8, Z, 'stone_bricks');
  for (let i = A; i <= Z; i++) for (const [x, z] of [[i, A], [i, Z], [A, i], [Z, i]]) {
    if (i % 2 === 0) b.set(x, 9, z, 'stone_bricks');
    if (i % 6 === 0 && i > A + 2 && i < Z - 2) b.set(x, 5, z, 'iron_bars');           // arrow slits
  }
  // wall walk on the inside
  for (let i = A + 1; i < Z; i++) for (const [x, z] of [[i, A + 1], [i, Z - 1], [A + 1, i], [Z - 1, i]]) b.set(x, 8, z, 'spruce_slab[type=top]');
  // round towers
  for (const [x, z] of [[A, A], [Z, A], [A, Z], [Z, Z]]) {
    for (let y = 1; y <= 12; y++) b.disc(x, y, z, 3, y % 4 === 0 ? 'cracked_stone_bricks' : 'stone_bricks', true);
    b.disc(x, 0, z, 3, 'stone_bricks');
    b.disc(x, 12, z, 3, 'spruce_planks');
    for (let r = 4, y = 13; r >= 0; r--, y++) b.disc(x, y, z, r, 'dark_oak_planks', r > 0);
    b.set(x, 18, z, 'red_banner');
    for (const y of [5, 9]) { b.set(x + 3, y, z, 'glass_pane'); b.set(x - 3, y, z, 'glass_pane'); b.set(x, y, z + 3, 'glass_pane'); b.set(x, y, z - 3, 'glass_pane'); }
  }
  // gatehouse in the south wall
  const g = (A + Z) / 2;
  b.box(g - 4, 1, Z - 1, g + 4, 11, Z + 1, 'stone_bricks');
  for (let x = g - 4; x <= g + 4; x += 2) { b.set(x, 12, Z - 1, 'stone_bricks'); b.set(x, 12, Z + 1, 'stone_bricks'); }
  for (let x = g - 2; x <= g + 2; x++) for (let y = 1; y <= (Math.abs(x - g) === 2 ? 4 : 5); y++) for (let z = Z - 1; z <= Z + 1; z++) b.set(x, y, z, null);
  for (let x = g - 2; x <= g + 2; x++) b.set(x, Math.abs(x - g) === 2 ? 4 : 5, Z + 1, 'iron_bars');   // portcullis
  b.set(g - 3, 4, Z + 2, 'wall_torch[facing=south]'); b.set(g + 3, 4, Z + 2, 'wall_torch[facing=south]');
  // path and the keep
  for (let z = 18; z < Z - 1; z++) for (let x = g - 1; x <= g + 1; x++) b.set(x, 0, z, 'dirt_path');
  b.box(g - 5, 0, 8, g + 5, 0, 17, 'stone_bricks');
  b.walls(g - 5, 1, 8, g + 5, 14, 17, 'cobblestone', 'stone_bricks');
  for (const y of [5, 9]) b.box(g - 4, y, 9, g + 4, y, 16, 'spruce_planks');
  for (const y of [3, 7, 11]) for (let x = g - 3; x <= g + 3; x += 3) { b.set(x, y, 8, 'glass_pane'); b.set(x, y, 17, 'glass_pane'); }
  b.set(g, 1, 17, 'oak_door[facing=south,half=lower,hinge=left]'); b.set(g, 2, 17, 'oak_door[facing=south,half=upper,hinge=left]');
  b.box(g - 5, 15, 8, g + 5, 15, 17, 'stone_bricks');
  for (let x = g - 5; x <= g + 5; x++) for (let z = 8; z <= 17; z++) if ((x === g - 5 || x === g + 5 || z === 8 || z === 17) && (x + z) % 2 === 0) b.set(x, 16, z, 'stone_bricks');
  for (const [x, z] of [[g - 3, 19], [g + 3, 19]]) { b.set(x, 1, z, 'oak_fence'); b.set(x, 2, z, 'lantern'); }
  return b.list();
}

/** stone bridge with three round arches, walls as railings and lanterns */
function bridge() {
  const b = new Build(); const L = 44, W = 6, D = 9, arches = [[8, 5], [22, 7], [36, 5]];
  for (let x = 0; x <= L; x++) {
    // the deck rises a little towards the middle
    const deck = D + Math.round(2 - Math.abs(x - L / 2) / (L / 4));
    for (let y = 0; y < deck; y++) {
      if (arches.some(([c, r]) => (x - c) ** 2 + y * y * (r === 7 ? 0.8 : 1) < r * r + 0.5)) continue;
      for (let z = 0; z <= W; z++) b.set(x, y, z, z === 0 || z === W ? 'stone_bricks' : 'cobblestone');
    }
    for (let z = 0; z <= W; z++) b.set(x, deck, z, z === 0 || z === W ? 'stone_bricks' : 'smooth_stone');
    b.set(x, deck + 1, 0, 'stone_brick_wall'); b.set(x, deck + 1, W, 'stone_brick_wall');
    if (x % 8 === 4) { b.set(x, deck + 2, 0, 'lantern'); b.set(x, deck + 2, W, 'lantern'); }
  }
  return b.list();
}

export const PRESETS = [
  { id: 'house', name: 'Будиночок', note: 'дерев\'яний дім з двосхилим дахом', build: house },
  { id: 'hangar', name: 'Ангар', note: 'еліптична арка з воротами', build: hangar },
  { id: 'windmill', name: 'Млин', note: 'кам\'яна вежа з крилами', build: windmill },
  { id: 'gas', name: 'Заправка', note: 'навіс, колонки й магазинчик', build: gasStation },
  { id: 'factory', name: 'Заводик', note: 'цех із пилчастим дахом і трубою', build: factory },
  { id: 'lighthouse', name: 'Маяк', note: 'смугаста вежа з ліхтарем', build: lighthouse },
  { id: 'theatre', name: 'Театр', note: 'амфітеатр зі сценою, колонадою й фронтоном', build: theatre },
  { id: 'castle', name: 'Замок', note: 'мури, круглі вежі, брама й донжон', build: castle },
  { id: 'bridge', name: 'Міст', note: 'кам\'яний міст із трьома арками', build: bridge },
];
const cache = new Map();
export function presetBlocks(id) {
  if (!cache.has(id)) cache.set(id, PRESETS.find(p => p.id === id).build());
  return cache.get(id);
}

/** small isometric picture of a preset (canvas), drawn from the block colours */
export function presetThumb(id, w = 150, h = 104) {
  const bl = presetBlocks(id);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const has = new Set(bl.map(b => b.slice(0, 3).join(',')));
  const vis = bl.filter(([x, y, z]) => !has.has(`${x + 1},${y},${z}`) || !has.has(`${x},${y + 1},${z}`) || !has.has(`${x},${y},${z + 1}`));
  const P = (x, y, z) => [(x - z) * 0.866, (x + z) * 0.5 - y];
  let mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
  for (const [x, y, z] of bl) for (const [dx, dy, dz] of [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0]]) {
    const [sx, sy] = P(x + dx, y + dy, z + dz); mnx = Math.min(mnx, sx); mxx = Math.max(mxx, sx); mny = Math.min(mny, sy); mxy = Math.max(mxy, sy);
  }
  const k = Math.min((w - 8) / (mxx - mnx), (h - 8) / (mxy - mny));
  const T = (x, y, z) => { const [sx, sy] = P(x, y, z); return [(sx - mnx) * k + (w - (mxx - mnx) * k) / 2, (sy - mny) * k + (h - (mxy - mny) * k) / 2]; };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const probe = document.createElement('canvas').getContext('2d');
  const shadeHex = (c, f) => { probe.fillStyle = c; const hx = probe.fillStyle; const v = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) || 128); return `rgb(${v.map(q => Math.min(255, Math.round(q * f))).join(',')})`; };
  vis.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  for (const [x, y, z, id] of vis) {
    const c = blockColor(id);
    poly([T(x, y + 1, z), T(x + 1, y + 1, z), T(x + 1, y + 1, z + 1), T(x, y + 1, z + 1)], shadeHex(c, 1.12));
    poly([T(x + 1, y, z), T(x + 1, y + 1, z), T(x + 1, y + 1, z + 1), T(x + 1, y, z + 1)], shadeHex(c, 0.78));
    poly([T(x, y, z + 1), T(x + 1, y, z + 1), T(x + 1, y + 1, z + 1), T(x, y + 1, z + 1)], shadeHex(c, 0.92));
  }
  return cv;
}
