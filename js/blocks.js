// Block catalogue: id -> display color. Any other minecraft id can be typed by hand.
export const BLOCKS = [
  ['minecraft:stone', '#7d7d7d'],
  ['minecraft:cobblestone', '#6e6e6e'],
  ['minecraft:stone_bricks', '#7a7a7a'],
  ['minecraft:smooth_stone', '#a0a0a0'],
  ['minecraft:andesite', '#888888'],
  ['minecraft:polished_andesite', '#848786'],
  ['minecraft:diorite', '#bcbcbc'],
  ['minecraft:granite', '#956755'],
  ['minecraft:deepslate_bricks', '#474747'],
  ['minecraft:deepslate_tiles', '#363636'],
  ['minecraft:polished_blackstone_bricks', '#2f2a30'],
  ['minecraft:bricks', '#966153'],
  ['minecraft:mud_bricks', '#8b6a4f'],
  ['minecraft:sandstone', '#d8cb9b'],
  ['minecraft:smooth_sandstone', '#dfd3a5'],
  ['minecraft:red_sandstone', '#b5621f'],
  ['minecraft:quartz_block', '#ece6df'],
  ['minecraft:smooth_quartz', '#eee8e1'],
  ['minecraft:calcite', '#dfe0dc'],
  ['minecraft:tuff', '#6c6d66'],
  ['minecraft:oak_planks', '#a2834f'],
  ['minecraft:spruce_planks', '#735531'],
  ['minecraft:birch_planks', '#c0af79'],
  ['minecraft:dark_oak_planks', '#432b14'],
  ['minecraft:oak_log', '#6d5533'],
  ['minecraft:stripped_spruce_log', '#73593a'],
  ['minecraft:glass', '#c4e4ea'],
  ['minecraft:tinted_glass', '#2c2630'],
  ['minecraft:light_gray_stained_glass', '#9a9a9a'],
  ['minecraft:iron_block', '#dcdcdc'],
  ['minecraft:gold_block', '#f6d03d'],
  ['minecraft:copper_block', '#c06c50'],
  ['minecraft:cut_copper', '#bf6b51'],
  ['minecraft:waxed_oxidized_cut_copper', '#4fab90'],
  ['minecraft:white_concrete', '#cfd5d6'],
  ['minecraft:light_gray_concrete', '#7d7d73'],
  ['minecraft:gray_concrete', '#36393d'],
  ['minecraft:black_concrete', '#080a0f'],
  ['minecraft:red_concrete', '#8e2121'],
  ['minecraft:orange_concrete', '#e06101'],
  ['minecraft:yellow_concrete', '#f1af15'],
  ['minecraft:lime_concrete', '#5ea918'],
  ['minecraft:green_concrete', '#495b24'],
  ['minecraft:cyan_concrete', '#157788'],
  ['minecraft:light_blue_concrete', '#2389c7'],
  ['minecraft:blue_concrete', '#2c2e8f'],
  ['minecraft:purple_concrete', '#64209c'],
  ['minecraft:white_wool', '#e9ecec'],
  ['minecraft:terracotta', '#985e43'],
  ['minecraft:dirt', '#866043'],
  ['minecraft:grass_block', '#5f9f35'],
  ['minecraft:sand', '#dbcfa3'],
  ['minecraft:gravel', '#837f7e'],
  ['minecraft:obsidian', '#0f0b19'],
  ['minecraft:netherite_block', '#423d3f'],
  ['minecraft:sea_lantern', '#acc8be'],
  ['minecraft:glowstone', '#ac8854'],
  ['create:andesite_casing', '#a39d8e'],
  ['create:brass_casing', '#c9a45e'],
  ['create:copper_casing', '#b9714f'],
  ['create:industrial_iron_block', '#5d5f61'],
  ['create:framed_glass', '#b6d0d6'],
  ['create:cut_andesite', '#8c8c86'],
  ['create:cut_limestone', '#b9b39b'],
  ['create:cut_scoria', '#4d3a35'],
];

const COLOR_MAP = new Map(BLOCKS);

/** Base id without block state: "minecraft:oak_stairs[facing=north]" -> "minecraft:oak_stairs" */
export function baseId(id) {
  const i = id.indexOf('[');
  return i < 0 ? id : id.slice(0, i);
}

export function normalizeId(id) {
  id = id.trim();
  if (!id) return 'minecraft:stone';
  if (!id.includes(':')) id = 'minecraft:' + id;
  return id;
}

/** colors taken from a loaded resource pack (average texture color) override the built-in ones */
let colorResolver = null;
export function setColorResolver(fn) { colorResolver = fn; }

export function blockColor(id) {
  const b = baseId(id);
  const o = colorResolver?.(b); if (o) return o;
  if (COLOR_MAP.has(b)) return COLOR_MAP.get(b);
  // deterministic hash color for unknown ids
  let h = 0;
  for (let i = 0; i < b.length; i++) h = (h * 31 + b.charCodeAt(i)) | 0;
  const hue = ((h >>> 0) % 360);
  return `hsl(${hue}, 45%, 55%)`;
}

/** Parse "ns:id[a=b,c=d]" -> { Name, Properties } */
export function parseState(id) {
  const i = id.indexOf('[');
  if (i < 0) return { Name: id, Properties: null };
  const props = {};
  id.slice(i + 1, id.lastIndexOf(']')).split(',').forEach(kv => {
    const [k, v] = kv.split('=');
    if (k && v !== undefined) props[k.trim()] = v.trim();
  });
  return { Name: id.slice(0, i), Properties: Object.keys(props).length ? props : null };
}

export function stateToString(name, props) {
  if (!props) return name;
  const keys = Object.keys(props);
  if (!keys.length) return name;
  return name + '[' + keys.sort().map(k => `${k}=${props[k]}`).join(',') + ']';
}
