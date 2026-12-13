// Built-in block textures, drawn in code (16×16, "Bare Bones"-like): every block family gets its own
// recognisable pattern — planks, bark and rings, bricks, cobble, ores, wool, glass, leaves, plants,
// furnaces, bookshelves… in the block's own colour. Real textures still come from a texture pack or
// the Minecraft .jar (those win when loaded).
import * as THREE from 'three';
import { blockColor, baseId } from './blocks.js';

const S = 16;
const WOODS = ['oak', 'spruce', 'birch', 'jungle', 'acacia', 'dark_oak', 'mangrove', 'cherry', 'crimson', 'warped', 'bamboo', 'pale_oak'];
const ORE = { coal: '#2b2b2b', iron: '#d8af93', copper: '#e0734d', gold: '#fcee4b', redstone: '#ff1a1a', emerald: '#17dd62', lapis: '#1f4fbf', diamond: '#5decf5', nether_gold: '#fcee4b', nether_quartz: '#eee6dc' };

/* ---------- colour helpers ---------- */
const probe = document.createElement('canvas').getContext('2d');
function rgb(c) {
  if (!c || c === 'transparent') return [128, 128, 128];
  probe.fillStyle = '#000'; probe.fillStyle = c; const h = probe.fillStyle;
  if (h[0] === '#') return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const m = h.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
}
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
const shade = (c, k) => k >= 0 ? c.map(v => clamp(v + (255 - v) * k)) : c.map(v => clamp(v * (1 + k)));
const mix = (a, b, t) => a.map((v, i) => clamp(v + (b[i] - v) * t));
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function rng(str) { // deterministic per block + face
  let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- drawing primitives on a 16×16 canvas ---------- */
function painter(g, R) {
  const p = {
    px(x, y, c, a = 1) { g.fillStyle = css(c, a); g.fillRect(x, y, 1, 1); },
    rect(x, y, w, h, c, a = 1) { g.fillStyle = css(c, a); g.fillRect(x, y, w, h); },
    fill(c) { p.rect(0, 0, S, S, c); },
    noise(c, amt, density = 1) { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (R() < density) p.px(x, y, shade(c, (R() - 0.5) * 2 * amt)); },
    specks(c, n, size = 1) { for (let i = 0; i < n; i++) p.rect((R() * S) | 0, (R() * S) | 0, size, size, c); },
    bevel(c, k = 0.22) { p.rect(0, 0, S, 1, shade(c, k)); p.rect(0, 0, 1, S, shade(c, k)); p.rect(0, S - 1, S, 1, shade(c, -k)); p.rect(S - 1, 0, 1, S, shade(c, -k)); },
    frame(c, w = 1) { p.rect(0, 0, S, w, c); p.rect(0, S - w, S, w, c); p.rect(0, 0, w, S, c); p.rect(S - w, 0, w, S, c); },
  };
  return p;
}

/* ---------- block families ---------- */
const STYLE = [
  [/^(.*_)?(stained_)?glass(_pane)?$/, 'glass'], [/leaves$/, 'leaves'],
  [/(sapling|propagule|_tulip|dandelion|poppy|orchid|allium|bluet|daisy|cornflower|lily_of_the_valley|wither_rose|sunflower|lilac|rose_bush|peony|torchflower|pitcher_plant|pink_petals|short_grass|tall_grass|^fern|large_fern|dead_bush|_mushroom$|_fungus|_roots$|^vine|glow_lichen|lily_pad|dripleaf|spore_blossom|seagrass|^kelp|sugar_cane|^bamboo$|_coral$|_coral_fan$|sea_pickle|cobweb|frogspawn|_bud$|amethyst_cluster|pointed_dripstone)/, 'plant'],
  [/torch$|end_rod|lightning_rod/, 'torch'], [/rail$/, 'rail'], [/^(soul_)?lantern$/, 'lantern'],
  [/_ore$|ancient_debris/, 'ore'], [/^(stripped_)?.*(_log|_wood|_stem|_hyphae)$|bamboo_block$/, 'log'],
  [/_door$/, 'door'], [/_trapdoor$/, 'trapdoor'],
  [/^(crafting_table|crafter)$/, 'crafting'], [/^(furnace|smoker|blast_furnace)$/, 'furnace'], [/bookshelf$/, 'bookshelf'],
  [/^(chest|trapped_chest|ender_chest)$/, 'chest'], [/^barrel$/, 'barrel'], [/^tnt$/, 'tnt'],
  [/pumpkin$|jack_o_lantern/, 'pumpkin'], [/^melon$/, 'melon'], [/^hay_block$/, 'hay'],
  [/piston$/, 'piston'], [/^observer$/, 'observer'], [/^(dispenser|dropper)$/, 'dispenser'], [/^hopper$/, 'hopper'],
  [/^(note_block|jukebox)$/, 'jukebox'], [/^(beehive|bee_nest)$/, 'beehive'], [/^target$/, 'target'], [/^cactus$/, 'cactus'],
  [/^ladder$/, 'ladder'], [/^scaffolding$/, 'scaffold'], [/^(iron_bars|chain|copper_grate)$|_grate$/, 'bars'],
  [/spawner$|^vault$/, 'cage'], [/^(glowstone|sea_lantern|shroomlight|redstone_lamp|beacon|.*froglight|.*copper_bulb)$/, 'lamp'],
  [/^(ice|packed_ice|blue_ice)$/, 'ice'], [/^(slime_block|honey_block)$/, 'jelly'],
  [/^(grass_block|mycelium|podzol|dirt_path|crimson_nylium|warped_nylium)$/, 'topsoil'],
  [/_wool$|_carpet$|_bed$|_banner$/, 'wool'], [/concrete_powder$/, 'powder'], [/_concrete$/, 'flat'],
  [/glazed_terracotta$/, 'glazed'], [/terracotta$/, 'terracotta'],
  [/^(sand|red_sand|suspicious_sand|snow|snow_block|powder_snow|clay|soul_sand|soul_soil|mud|dirt|coarse_dirt|rooted_dirt|farmland)$/, 'grain'],
  [/gravel$/, 'gravel'], [/_planks$|^bamboo_mosaic$/, 'planks'],
  [/bricks$|^bricks$/, 'bricks'], [/tiles$|^cut_copper$|cut_copper$/, 'tiles'], [/cobble/, 'cobble'],
  [/^chiseled_/, 'chiseled'], [/pillar$|^bone_block$|^quartz_pillar$|basalt$/, 'pillar'],
  [/^(polished_|smooth_|cut_)/, 'polished'],
  [/^(iron|gold|diamond|emerald|netherite|lapis|coal|redstone|copper|amethyst)_block$|^(exposed|weathered|oxidized)_copper$|^raw_.*_block$/, 'metal'],
  [/^(wool|candle|.*_candle|.*_shulker_box|shulker_box)$/, 'flat'],
];
function styleOf(name) {
  for (const [re, st] of STYLE) if (re.test(name)) return st;
  return 'stone';
}
/** derived blocks (stairs, slabs, walls…) look like their base block */
function baseName(name) {
  name = name.replace(/^waxed_/, '');
  const m = name.match(/^(.*?)_(slab|stairs|wall|fence_gate|fence|pressure_plate|button|hanging_sign|wall_sign|sign)$/);
  if (!m) return name;
  if (WOODS.includes(m[1])) return m[1] + '_planks';
  if (m[1] === 'bamboo_mosaic') return 'bamboo_mosaic';
  const b = m[1];
  if (/brick$/.test(b)) return b + 's'; if (/tile$/.test(b)) return b + 's';
  if (/^(stone|purpur|quartz)$/.test(b) && m[2] !== 'button' && m[2] !== 'pressure_plate') return b === 'stone' ? 'stone' : b + (b === 'purpur' ? '_block' : '_block');
  return b;
}

/* ---------- face painters: face = 'side' | 'top' | 'bottom' | 'front' ---------- */
function paint(style, name, face, p, c, R) {
  const dk = shade(c, -0.35), lt = shade(c, 0.25);
  switch (style) {
    case 'planks': {
      p.fill(c); p.noise(c, 0.06);
      for (let y = 3; y < S; y += 4) p.rect(0, y, S, 1, dk);                          // board joints
      for (let r = 0; r < 4; r++) { const x = (r * 7 + 3 + ((R() * 4) | 0)) % S; p.rect(x, r * 4, 1, 3, shade(c, -0.18)); }  // board ends
      for (let i = 0; i < 6; i++) p.rect((R() * 14) | 0, (R() * 16) | 0, 2 + ((R() * 3) | 0), 1, shade(c, -0.12)); // grain
      return 'opaque';
    }
    case 'log': {
      const stripped = /^stripped_/.test(name), endFace = (face === 'top' || face === 'bottom') && !/_wood$|_hyphae$/.test(name);
      const ring = stripped ? shade(c, 0.12) : mix(c, [190, 150, 95], 0.55);
      if (endFace) {
        p.fill(stripped ? c : dk); p.rect(1, 1, 14, 14, ring);
        for (const [o, k] of [[3, -0.12], [5, 0.05], [7, -0.15]]) { p.rect(o, o, S - 2 * o, 1, shade(ring, k)); p.rect(o, S - 1 - o, S - 2 * o, 1, shade(ring, k)); p.rect(o, o, 1, S - 2 * o, shade(ring, k)); p.rect(S - 1 - o, o, 1, S - 2 * o, shade(ring, k)); }
        return 'opaque';
      }
      p.fill(c);
      for (let x = 0; x < S; x++) { const k = (R() - 0.5) * 0.35; for (let y = 0; y < S; y++) if (R() < 0.85) p.px(x, y, shade(c, k + (R() - 0.5) * 0.08)); }
      for (let i = 0; i < 5; i++) { const x = (R() * S) | 0; p.rect(x, (R() * 10) | 0, 1, 4 + ((R() * 5) | 0), stripped ? shade(c, -0.15) : dk); }
      return 'opaque';
    }
    case 'bricks': {
      const mortar = /nether|blackstone|deepslate|end_stone|tuff/.test(name) ? shade(c, -0.45) : mix(c, [200, 195, 185], 0.55);
      p.fill(mortar);
      for (let row = 0; row < 4; row++) for (let col = -1; col < 2; col++) {
        const x = col * 8 + (row % 2) * 4, y = row * 4;
        const bc = shade(c, (R() - 0.5) * 0.2); p.rect(x + 1, y + 1, 7, 3, bc); p.rect(x + 1, y + 1, 7, 1, shade(bc, 0.12));
      }
      return 'opaque';
    }
    case 'tiles': {
      p.fill(dk);
      for (const [x, y] of [[0, 0], [8, 0], [0, 8], [8, 8]]) { const tc = shade(c, (R() - 0.5) * 0.15); p.rect(x + 1, y + 1, 7, 7, tc); p.rect(x + 1, y + 1, 7, 1, shade(tc, 0.15)); p.rect(x + 1, y + 1, 1, 7, shade(tc, 0.1)); }
      return 'opaque';
    }
    case 'cobble': {
      p.fill(shade(c, -0.4));
      for (let i = 0; i < 11; i++) {
        const w = 3 + ((R() * 4) | 0), h = 3 + ((R() * 3) | 0), x = ((R() * S) | 0) - 1, y = ((R() * S) | 0) - 1, sc = shade(c, (R() - 0.4) * 0.3);
        p.rect(x + 1, y, w - 2, h, sc); p.rect(x, y + 1, w, h - 2, sc); p.rect(x + 1, y, w - 2, 1, shade(sc, 0.18));
      }
      if (/mossy/.test(name)) p.specks([86, 120, 52], 18, 2);
      return 'opaque';
    }
    case 'chiseled': {
      p.fill(c); p.noise(c, 0.05); p.bevel(c, 0.25);
      p.rect(3, 3, 10, 10, dk); p.rect(4, 4, 8, 8, lt); p.rect(6, 6, 4, 4, dk); p.rect(7, 7, 2, 2, c);
      return 'opaque';
    }
    case 'pillar': {
      if (face === 'top' || face === 'bottom') { p.fill(c); p.bevel(c, 0.2); p.rect(4, 4, 8, 8, shade(c, -0.1)); p.rect(5, 5, 6, 6, shade(c, 0.08)); return 'opaque'; }
      p.fill(c); p.noise(c, 0.04);
      for (let x = 2; x < S; x += 4) p.rect(x, 0, 1, S, shade(c, -0.15));
      p.rect(0, 0, S, 1, lt); p.rect(0, S - 1, S, 1, dk);
      return 'opaque';
    }
    case 'polished': { p.fill(c); p.noise(c, 0.035); p.bevel(c, 0.25); if (/^cut_/.test(name)) { p.rect(0, 7, S, 1, dk); p.rect(7, 0, 1, 7, dk); p.rect(4, 8, 1, 8, dk); p.rect(11, 8, 1, 8, dk); } return 'opaque'; }
    case 'metal': {
      const raw = /^raw_/.test(name);
      p.fill(c); p.noise(c, raw ? 0.22 : 0.04);
      if (!raw) { p.bevel(c, 0.35); p.rect(2, 2, 12, 1, lt); p.rect(2, 2, 1, 12, lt); p.rect(2, 13, 12, 1, dk); p.rect(13, 2, 1, 12, dk); p.rect(4, 4, 3, 1, shade(c, 0.5)); p.rect(4, 5, 1, 2, shade(c, 0.5)); }
      return 'opaque';
    }
    case 'ore': {
      const deep = /deepslate/.test(name), nether = /nether|ancient/.test(name);
      const base = rgb(deep ? '#4e4e52' : nether ? '#622625' : '#7d7d7d');
      p.fill(base); p.noise(base, 0.16);
      if (/ancient/.test(name)) { for (let r = 2; r < 8; r += 2) p.frame(shade([95, 66, 58], r / 20)); return 'opaque'; }
      const key = Object.keys(ORE).sort((a, b) => b.length - a.length).find(k => name.includes(k));
      const oc = rgb(ORE[key] || '#ffffff');
      for (let i = 0; i < 5; i++) { const x = 1 + ((R() * 12) | 0), y = 1 + ((R() * 12) | 0); p.rect(x, y, 2, 2, oc); p.px(x, y, shade(oc, 0.35)); p.px(x + 2, y + 1, shade(oc, -0.25)); }
      return 'opaque';
    }
    case 'wool': {
      p.fill(c);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = ((x + y) % 4 < 2 ? 0.07 : -0.07) + ((x - y + 32) % 6 === 0 ? -0.1 : 0) + (R() - 0.5) * 0.05; p.px(x, y, shade(c, k)); }
      return 'opaque';
    }
    case 'flat': { p.fill(c); p.noise(c, 0.03); return 'opaque'; }
    case 'powder': { p.fill(c); p.noise(c, 0.18); p.specks(shade(c, 0.25), 14); return 'opaque'; }
    case 'terracotta': { p.fill(c); for (let i = 0; i < 9; i++) p.rect((R() * 14) | 0, (R() * 14) | 0, 3, 2, shade(c, (R() - 0.5) * 0.14)); p.noise(c, 0.04, 0.3); return 'opaque'; }
    case 'glazed': {
      const a = lt, b = dk; p.fill(c);
      for (let i = 0; i < S; i++) { p.px(i, i, a); p.px(S - 1 - i, i, b); }
      p.rect(0, 0, 5, 5, b); p.rect(1, 1, 3, 3, a); p.rect(11, 11, 5, 5, a); p.rect(12, 12, 3, 3, b);
      p.rect(6, 6, 4, 4, shade(c, 0.45)); p.frame(shade(c, -0.2));
      return 'opaque';
    }
    case 'grain': { p.fill(c); p.noise(c, /snow|clay/.test(name) ? 0.05 : 0.13); p.specks(shade(c, -0.25), 8); p.specks(shade(c, 0.2), 6); if (name === 'farmland' && face === 'top') for (let y = 1; y < S; y += 4) p.rect(0, y, S, 2, shade(c, -0.25)); return 'opaque'; }
    case 'gravel': {
      p.fill(shade(c, -0.25));
      for (let i = 0; i < 22; i++) { const pc = shade(c, (R() - 0.5) * 0.5); const x = (R() * 15) | 0, y = (R() * 15) | 0; p.rect(x, y, 2, 2, pc); p.px(x, y, shade(pc, 0.2)); }
      return 'opaque';
    }
    case 'topsoil': {
      const dirt = rgb(/nylium/.test(name) ? '#622625' : '#866043');
      if (face === 'top') { p.fill(c); p.noise(c, 0.15); p.specks(shade(c, 0.18), 10); if (name === 'dirt_path') p.frame(shade(c, -0.15)); return 'opaque'; }
      p.fill(dirt); p.noise(dirt, 0.12); p.specks(shade(dirt, -0.25), 8);
      if (face === 'bottom') return 'opaque';
      p.rect(0, 0, S, 3, c); for (let x = 0; x < S; x++) if (R() < 0.6) p.rect(x, 3, 1, 1 + ((R() * 2) | 0), shade(c, -0.08));
      return 'opaque';
    }
    case 'glass': {
      const tinted = /tinted/.test(name), pane = /pane$/.test(name);
      p.rect(0, 0, S, S, c, tinted ? 0.75 : 0.22);
      p.frame(shade(c, -0.25)); if (pane) { p.rect(7, 0, 2, S, shade(c, -0.25)); }
      for (let i = 0; i < 4; i++) p.px(3 + i, 7 - i, [255, 255, 255], 0.7);
      for (let i = 0; i < 2; i++) p.px(10 + i, 12 - i, [255, 255, 255], 0.6);
      return 'blend';
    }
    case 'ice': { p.fill(c); p.noise(c, 0.05); for (let i = 0; i < 4; i++) { const x = (R() * 12) | 0, y = (R() * 12) | 0; for (let k = 0; k < 4; k++) p.px(x + k, y + k, shade(c, 0.4)); } p.bevel(c, 0.15); return 'opaque'; }
    case 'jelly': { p.rect(0, 0, S, S, c, 0.65); p.frame(shade(c, -0.25)); p.rect(4, 4, 8, 8, shade(c, -0.15), 0.9); p.rect(5, 5, 2, 2, shade(c, 0.5)); return 'blend'; }
    case 'leaves': {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (R() < 0.82) p.px(x, y, shade(c, (R() - 0.5) * 0.45));
      if (/flowering|cherry/.test(name)) p.specks(/cherry/.test(name) ? [245, 170, 210] : [210, 120, 220], 9, 2);
      return 'cutout';
    }
    case 'plant': {
      const stem = rgb(/mushroom|fungus|_roots|coral|bud|cluster|dripstone|cobweb|pickle|frogspawn/.test(name) ? '#00000000' : '#4e7a2e');
      if (name === 'cobweb') { for (let i = 0; i < S; i++) { p.px(i, i, [235, 235, 235]); p.px(S - 1 - i, i, [235, 235, 235]); p.px(i, 8, [235, 235, 235]); p.px(8, i, [235, 235, 235]); } return 'cutout'; }
      const flower = !/grass|fern|bush|kelp|seagrass|sugar_cane|bamboo|vine|lichen|lily_pad|dripleaf|roots|sapling|propagule/.test(name);
      if (!/mushroom|fungus|coral|bud|cluster|dripstone|pickle/.test(name)) for (let i = 0; i < 4; i++) { const x = 3 + ((R() * 10) | 0); p.rect(x, 6 + ((R() * 4) | 0), 1, 10, stem); }
      if (flower) { p.rect(5, 2, 6, 5, c); p.rect(6, 1, 4, 7, c); p.rect(7, 3, 2, 2, shade(c, 0.45)); }
      else if (/mushroom|fungus/.test(name)) { p.rect(7, 8, 2, 8, [220, 210, 190]); p.rect(3, 4, 10, 5, c); p.rect(5, 3, 6, 1, c); p.specks([255, 255, 255], 3); }
      else { for (let i = 0; i < 16; i++) p.rect(2 + ((R() * 12) | 0), 1 + ((R() * 12) | 0), 1, 3, shade(c, (R() - 0.5) * 0.4)); }
      return 'cutout';
    }
    case 'torch': { const fl = rgb(/soul/.test(name) ? '#5fd7e0' : /redstone/.test(name) ? '#ff2a1a' : '#ffd24a'); p.rect(7, 6, 2, 10, /rod/.test(name) ? c : [120, 88, 50]); p.rect(6, 3, 4, 4, fl); p.rect(7, 2, 2, 2, shade(fl, 0.5)); return 'cutout'; }
    case 'lantern': { const fl = rgb(/soul/.test(name) ? '#5fd7e0' : '#ffc94a'); p.rect(4, 5, 8, 10, [60, 62, 68]); p.rect(5, 7, 6, 6, fl); p.rect(6, 2, 4, 3, [60, 62, 68]); return 'cutout'; }
    case 'rail': { if (face !== 'top') return null; for (let y = 1; y < S; y += 4) p.rect(1, y, 14, 2, [110, 80, 45]); p.rect(3, 0, 2, S, /powered/.test(name) ? [210, 170, 40] : [150, 150, 150]); p.rect(11, 0, 2, S, /powered/.test(name) ? [210, 170, 40] : [150, 150, 150]); return 'cutout'; }
    case 'door': case 'door_upper': case 'trapdoor': {
      p.fill(c); p.noise(c, 0.06); p.frame(dk);
      if (style === 'door_upper') { p.rect(0, 15, S, 1, c); p.rect(3, 3, 4, 9, dk, 0.95); p.rect(9, 3, 4, 9, dk, 0.95); }
      else if (style === 'door') { p.rect(0, 0, S, 1, c); p.rect(3, 3, 10, 4, shade(c, -0.15)); p.rect(3, 9, 10, 4, shade(c, -0.15)); p.rect(12, 1, 2, 2, [40, 40, 40]); }
      else { for (const [x, y] of [[3, 3], [9, 3], [3, 9], [9, 9]]) p.rect(x, y, 4, 4, dk); }
      return 'opaque';
    }
    case 'crafting': {
      const wood = rgb('#a2834f');
      if (face === 'top') { p.fill(wood); p.frame(dk); for (let i = 4; i < S; i += 4) { p.rect(i, 1, 1, 14, shade(wood, -0.3)); p.rect(1, i, 14, 1, shade(wood, -0.3)); } return 'opaque'; }
      p.fill(c); p.noise(c, 0.06); p.rect(0, 0, S, 3, wood); p.rect(0, 3, S, 1, dk);
      p.rect(3, 6, 1, 7, [130, 130, 130]); p.rect(2, 6, 3, 2, [160, 160, 160]); p.rect(10, 6, 1, 7, [110, 80, 45]); p.rect(9, 6, 4, 2, [150, 150, 150]);
      return 'opaque';
    }
    case 'furnace': {
      const st = rgb('#7d7d7d'); p.fill(st); p.noise(st, 0.12); p.bevel(st, 0.2);
      if (face === 'front') { p.rect(3, 8, 10, 6, [30, 30, 30]); p.rect(4, 11, 8, 2, name === 'blast_furnace' ? [120, 160, 255] : [255, 140, 40]); p.rect(3, 3, 10, 2, shade(st, -0.3)); }
      if (name === 'smoker' && face !== 'front') p.rect(0, 0, S, 4, [90, 70, 50]);
      if (name === 'blast_furnace' && face !== 'front') p.rect(0, 0, S, 4, [70, 70, 75]);
      return 'opaque';
    }
    case 'bookshelf': {
      const wood = rgb('#a2834f');
      if (face === 'top' || face === 'bottom') { paint('planks', 'oak_planks', face, p, wood, R); return 'opaque'; }
      p.fill(wood); p.rect(0, 7, S, 2, shade(wood, -0.3));
      for (const y0 of [1, 9]) for (let x = 1; x < 15;) { const w = 1 + ((R() * 2) | 0); p.rect(x, y0 + ((R() * 2) | 0), w, 6 - ((R() * 2) | 0), [[160, 40, 40], [40, 80, 160], [60, 120, 50], [180, 150, 60], [90, 50, 120]][(R() * 5) | 0]); x += w + 1; }
      return 'opaque';
    }
    case 'chest': {
      p.fill(c); p.noise(c, 0.05); p.frame(dk); p.rect(0, 5, S, 1, dk);
      if (face !== 'top' && face !== 'bottom') { p.rect(7, 4, 2, 4, name === 'ender_chest' ? [80, 200, 170] : [200, 200, 200]); }
      return 'opaque';
    }
    case 'barrel': {
      if (face === 'top' || face === 'bottom') { p.fill(c); p.frame(dk); p.rect(3, 3, 10, 10, shade(c, -0.1)); p.rect(6, 6, 4, 4, dk); return 'opaque'; }
      p.fill(c); for (let x = 0; x < S; x += 3) p.rect(x, 0, 1, S, shade(c, -0.2)); p.rect(0, 3, S, 1, [70, 70, 70]); p.rect(0, 12, S, 1, [70, 70, 70]);
      return 'opaque';
    }
    case 'tnt': {
      if (face === 'top' || face === 'bottom') { p.fill([200, 60, 40]); p.rect(6, 6, 4, 4, [40, 40, 40]); p.frame([150, 40, 30]); return 'opaque'; }
      p.fill([210, 60, 45]); for (let x = 0; x < S; x += 3) p.rect(x, 0, 1, S, [170, 45, 35]);
      p.rect(0, 5, S, 6, [235, 235, 230]); p.rect(2, 6, 3, 1, [40, 40, 40]); p.rect(3, 7, 1, 3, [40, 40, 40]); p.rect(6, 6, 1, 4, [40, 40, 40]); p.rect(9, 6, 1, 4, [40, 40, 40]); p.px(7, 7, [40, 40, 40]); p.px(8, 8, [40, 40, 40]); p.rect(11, 6, 3, 1, [40, 40, 40]); p.rect(12, 7, 1, 3, [40, 40, 40]);
      return 'opaque';
    }
    case 'pumpkin': {
      p.fill(c); for (let x = 1; x < S; x += 4) p.rect(x, 0, 1, S, shade(c, -0.2));
      if (face === 'top') { p.rect(6, 6, 4, 4, [90, 110, 40]); return 'opaque'; }
      if (face === 'front' && name !== 'pumpkin') { const e = name === 'jack_o_lantern' ? [255, 220, 90] : [40, 25, 10]; p.rect(3, 4, 3, 3, e); p.rect(10, 4, 3, 3, e); p.rect(3, 10, 10, 2, e); p.rect(5, 12, 2, 1, e); p.rect(9, 12, 2, 1, e); }
      return 'opaque';
    }
    case 'melon': { p.fill(c); for (let x = 0; x < S; x += 3) p.rect(x, 0, 1, S, shade(c, 0.25)); p.noise(c, 0.05, 0.2); return 'opaque'; }
    case 'hay': { p.fill(c); for (let y = 0; y < S; y += 2) p.rect(0, y, S, 1, shade(c, (R() - 0.3) * 0.25)); if (face !== 'top' && face !== 'bottom') { p.rect(0, 3, S, 2, [120, 70, 30]); p.rect(0, 11, S, 2, [120, 70, 30]); } return 'opaque'; }
    case 'piston': {
      const wood = rgb('#a2834f'), st = rgb('#7d7d7d');
      if (face === 'top') { p.fill(wood); p.frame(shade(wood, -0.3)); if (/sticky/.test(name)) p.rect(3, 3, 10, 10, [110, 190, 90]); else p.rect(6, 6, 4, 4, [150, 150, 150]); return 'opaque'; }
      if (face === 'bottom') { p.fill(st); p.noise(st, 0.1); p.rect(5, 5, 6, 6, [60, 60, 60]); return 'opaque'; }
      p.fill(st); p.noise(st, 0.1); p.rect(0, 0, S, 4, wood); p.rect(6, 4, 4, 12, [110, 110, 110]);
      return 'opaque';
    }
    case 'observer': { const st = rgb('#6e6a63'); p.fill(st); p.noise(st, 0.1); if (face === 'front') { p.rect(2, 4, 4, 3, [30, 30, 30]); p.rect(10, 4, 4, 3, [30, 30, 30]); p.rect(4, 10, 8, 2, [30, 30, 30]); } else p.rect(0, 7, S, 2, [150, 40, 30]); return 'opaque'; }
    case 'dispenser': { const st = rgb('#7d7d7d'); p.fill(st); p.noise(st, 0.12); p.bevel(st, 0.2); if (face === 'front') { p.rect(5, 5, 6, 6, [30, 30, 30]); if (name === 'dispenser') p.rect(6, 6, 4, 4, [70, 70, 70]); } return 'opaque'; }
    case 'hopper': { p.fill(c); p.bevel(c, 0.25); p.rect(3, 3, 10, 10, shade(c, -0.25)); p.rect(5, 5, 6, 6, [25, 25, 28]); return 'opaque'; }
    case 'jukebox': { p.fill(c); p.frame(dk); p.bevel(c, 0.2); if (face === 'top') { p.rect(4, 4, 8, 8, [30, 30, 30]); p.rect(7, 7, 2, 2, [200, 60, 60]); } else { p.rect(4, 4, 8, 8, dk); p.rect(6, 6, 4, 4, [60, 40, 30]); } return 'opaque'; }
    case 'beehive': { p.fill(c); p.noise(c, 0.06); if (face === 'front') { p.rect(5, 8, 6, 4, [40, 30, 20]); } for (let y = 4; y < S; y += 5) p.rect(0, y, S, 1, dk); return 'opaque'; }
    case 'target': { p.fill([230, 220, 210]); p.frame([200, 40, 40], 2); p.rect(5, 5, 6, 6, [200, 40, 40]); p.rect(7, 7, 2, 2, [230, 220, 210]); return 'opaque'; }
    case 'cactus': { p.fill(c); for (let x = 1; x < S; x += 4) p.rect(x, 0, 2, S, shade(c, 0.15)); p.specks([230, 230, 200], 8); return 'opaque'; }
    case 'ladder': { const w = [126, 96, 51]; p.rect(2, 0, 2, S, w); p.rect(12, 0, 2, S, w); for (let y = 2; y < S; y += 4) p.rect(2, y, 12, 2, shade(w, 0.1)); return 'cutout'; }
    case 'scaffold': { const w = c; p.frame(w, 2); for (let i = 0; i < S; i++) p.px(i, i, w); return 'cutout'; }
    case 'bars': { for (let x = 1; x < S; x += 5) p.rect(x, 0, 2, S, c); if (/grate/.test(name)) for (let y = 1; y < S; y += 5) p.rect(0, y, S, 2, c); else { p.rect(0, 0, S, 1, c); p.rect(0, S - 1, S, 1, c); } return 'cutout'; }
    case 'cage': { p.rect(0, 0, S, S, [20, 25, 30], 0.6); for (let i = 0; i < S; i += 4) { p.rect(i, 0, 1, S, c); p.rect(0, i, S, 1, c); } p.frame(shade(c, 0.2)); return 'cutout'; }
    case 'lamp': {
      p.fill(shade(c, 0.1));
      for (const [x, y] of [[1, 1], [9, 1], [1, 9], [9, 9]]) { p.rect(x, y, 6, 6, shade(c, 0.4)); p.rect(x + 1, y + 1, 3, 3, shade(c, 0.7)); }
      if (/redstone_lamp/.test(name)) p.frame([70, 45, 25]); return 'opaque';
    }
    default: { // stone-like: soft speckles in the block colour
      p.fill(c); p.noise(c, 0.1);
      const contrast = /granite|diorite|andesite|calcite|end_stone|netherrack|obsidian|blackstone|basalt|deepslate|tuff|dripstone/.test(name) ? 0.3 : 0.15;
      p.specks(shade(c, -contrast), 10); p.specks(shade(c, contrast * 0.8), 7);
      if (/obsidian/.test(name)) p.specks([90, 40, 140], 6);
      if (/netherrack/.test(name)) for (let i = 0; i < 4; i++) p.rect((R() * 14) | 0, (R() * 16) | 0, 3, 1, shade(c, -0.4));
      return 'opaque';
    }
  }
}

const FRONTED = new Set(['furnace', 'observer', 'dispenser', 'pumpkin', 'beehive']);
const cache = new Map();
function makeFace(id, name, style, face, color) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const alpha = paint(style, name, face, painter(g, rng(id + '|' + face)), color, rng(id + '#' + face));
  if (!alpha) return null;
  const texture = new THREE.CanvasTexture(cv);
  texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.NearestMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, color: css(color), url: cv.toDataURL(), alpha, proc: true };
}
/** [px, nx, py, ny, pz, nz] face textures for a block id (same shape as texture-pack faces) */
export function procFaces(id) {
  const b = baseId(id), upper = /_door$/.test(b) && /half=upper/.test(id);   // doors: windows on the upper half
  const ck = upper ? b + '|upper' : b;
  if (cache.has(ck)) return cache.get(ck);
  const name = b.split(':')[1] || b;
  const base = baseName(name), style = upper ? 'door_upper' : styleOf(base);
  const color = rgb(blockColor(b));
  const side = makeFace(b, base, style, 'side', color) || makeFace(b, base, 'flat', 'side', color);
  const top = makeFace(b, base, style, 'top', color) || side, bottom = makeFace(b, base, style, 'bottom', color) || top;
  const front = FRONTED.has(style) || (style === 'pumpkin' && name !== 'pumpkin') ? makeFace(b, base, style, 'front', color) : side;
  const res = [side, side, top, bottom, front, side];
  cache.set(ck, res);
  return res;
}
/** css background for palette swatches */
export function procSwatch(id) { const f = procFaces(id); const t = f[4] !== f[0] ? f[4] : f[2]; return `url(${t.url}) center/cover`; }
