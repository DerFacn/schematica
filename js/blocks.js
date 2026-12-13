// Block catalogue: every Minecraft block (up to 1.21.1, the export target) -> approximate colour.
// Real textures come from a resource pack or the Minecraft client .jar (View tab → Load pack).
// Any other id (mods etc.) can be typed by hand.
const B = [];
const add = (name, color) => B.push(['minecraft:' + name, color]);
const each = (names, color) => names.forEach(n => add(n, color));

/* colours of the 16 dyes per family */
const DYES = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black'];
const WOOL = ['#e9ecec', '#f07613', '#bd44b3', '#3aafd9', '#f8c527', '#70b919', '#ed8dac', '#3e4447', '#8e8e86', '#158991', '#792aac', '#35399d', '#724728', '#546d1b', '#a12722', '#141519'];
const CONCRETE = ['#cfd5d6', '#e06100', '#a9309f', '#2489c7', '#f1af15', '#5ea918', '#d6658f', '#36393d', '#7d7d73', '#157788', '#64209c', '#2c2e8f', '#603b1f', '#495b24', '#8e2121', '#080a0f'];
const POWDER = ['#e1e3e4', '#e3843a', '#c054b9', '#4ab4d5', '#e9c737', '#7dbd2a', '#e59ab5', '#4d5155', '#9b9b94', '#24939d', '#8338b1', '#464ca6', '#7e5536', '#61772d', '#a83632', '#19191d'];
const TERRA = ['#d1b2a1', '#a15325', '#95586c', '#716c89', '#ba8523', '#677534', '#a14e4e', '#392a23', '#876a61', '#575b5b', '#764656', '#4a3b5b', '#4d3323', '#4c532a', '#8f3d2e', '#251610'];
const GLAZED = ['#bcd4ca', '#9a935b', '#d064bf', '#5ea4d0', '#eac058', '#a2c537', '#eb9ab5', '#535a5d', '#90a6a7', '#34767d', '#6d3098', '#2f408b', '#77694f', '#758e43', '#b53b35', '#431e20'];
/* stone-like families: base block + its slab / stairs / wall … */
const fam = (base, color, parts, prefix = base.replace(/s$/, '')) => {
  add(base, color);
  for (const p of parts) add(`${prefix}_${p}`, color);
};
const SSW = ['slab', 'stairs', 'wall'], SS = ['slab', 'stairs'];
fam('stone', '#7d7d7d', ['slab', 'stairs', 'button', 'pressure_plate']);
fam('cobblestone', '#6e6e6e', SSW);
fam('mossy_cobblestone', '#6e7a5d', SSW);
fam('smooth_stone', '#a0a0a0', ['slab']);
fam('stone_bricks', '#7a7a7a', SSW); fam('mossy_stone_bricks', '#737a68', SSW);
each(['cracked_stone_bricks'], '#767676'); each(['chiseled_stone_bricks'], '#777777');
each(['infested_stone', 'infested_cobblestone', 'infested_stone_bricks'], '#7a7a7a');
for (const [n, c, pc] of [['granite', '#956755', '#9a6a59'], ['diorite', '#bcbcbc', '#c3c3c5'], ['andesite', '#888888', '#848786']]) {
  fam(n, c, SSW); fam('polished_' + n, pc, SS);
}
fam('cobbled_deepslate', '#4d4d50', SSW); fam('polished_deepslate', '#484849', SSW);
fam('deepslate_bricks', '#474747', SSW); fam('deepslate_tiles', '#363636', SSW);
each(['deepslate', 'chiseled_deepslate', 'cracked_deepslate_bricks', 'cracked_deepslate_tiles', 'reinforced_deepslate'], '#505052');
fam('tuff', '#6c6d66', SSW); fam('polished_tuff', '#626862', SSW); fam('tuff_bricks', '#62675f', SSW);
each(['chiseled_tuff', 'chiseled_tuff_bricks'], '#5f645c');
fam('bricks', '#966153', SSW); fam('mud_bricks', '#8b6a4f', SSW); each(['packed_mud'], '#8e6b50'); each(['mud'], '#3c393d');
for (const [n, c] of [['sandstone', '#d8cb9b'], ['red_sandstone', '#b5621f']]) {
  fam(n, c, SSW); each(['chiseled_' + n, 'cut_' + n, 'cut_' + n + '_slab'], c); fam('smooth_' + n, c, SS);
}
fam('prismarine', '#63a296', SSW); fam('prismarine_bricks', '#63ab9e', SS); fam('dark_prismarine', '#335b4b', SS);
fam('nether_bricks', '#2c1519', [...SSW, 'fence']); fam('red_nether_bricks', '#450709', SSW);
each(['cracked_nether_bricks', 'chiseled_nether_bricks'], '#2d1618');
fam('blackstone', '#2a2328', SSW); fam('polished_blackstone', '#35303a', [...SSW, 'button', 'pressure_plate']);
fam('polished_blackstone_bricks', '#2f2a30', SSW);
each(['cracked_polished_blackstone_bricks', 'chiseled_polished_blackstone'], '#2c272d'); add('gilded_blackstone', '#382b26');
each(['basalt', 'polished_basalt'], '#515156'); add('smooth_basalt', '#48484e');
add('end_stone', '#dbde9e'); fam('end_stone_bricks', '#dae0a2', SSW);
add('purpur_block', '#a97ea9'); each(['purpur_pillar', 'purpur_slab', 'purpur_stairs'], '#ab81ab');
add('quartz_block', '#ece6df'); each(['quartz_slab', 'quartz_stairs', 'chiseled_quartz_block', 'quartz_pillar', 'quartz_bricks'], '#eae4dc');
fam('smooth_quartz', '#eee8e1', SS);
add('calcite', '#dfe0dc'); add('dripstone_block', '#866b5c'); add('pointed_dripstone', '#866b5c');

/* copper: 4 oxidation stages, waxed and not */
const CU = [['', '#c06c50'], ['exposed_', '#a17e68'], ['weathered_', '#6c9f6b'], ['oxidized_', '#52a284']];
for (const wax of ['', 'waxed_']) for (const [st, c] of CU) {
  add(wax + (st ? st + 'copper' : 'copper_block'), c);
  for (const p of ['cut_copper', 'cut_copper_slab', 'cut_copper_stairs', 'chiseled_copper', 'copper_grate', 'copper_door', 'copper_trapdoor', 'copper_bulb']) add(wax + st + p, c);
}

/* wood */
const WOOD = [
  ['oak', '#a2834f', '#6d5533', '#b29157', '#4b7a1f'], ['spruce', '#735531', '#3b2611', '#755a3a', '#3a5a3a'],
  ['birch', '#c0af79', '#d7d3c8', '#c5b07c', '#5c8a3c'], ['jungle', '#a07351', '#56451b', '#ab8556', '#30821a'],
  ['acacia', '#a85a32', '#676157', '#af5d3b', '#5c8a1c'], ['dark_oak', '#432b14', '#3c2e1a', '#493924', '#2f5e14'],
  ['mangrove', '#763631', '#544229', '#77362f', '#41751c'], ['cherry', '#e2b3ac', '#36202c', '#d39e94', '#e6a8c8'],
];
for (const [w, planks, log, stripped, leaves] of WOOD) {
  add(w + '_planks', planks);
  for (const p of ['slab', 'stairs', 'fence', 'fence_gate', 'door', 'trapdoor', 'button', 'pressure_plate', 'sign', 'hanging_sign']) add(`${w}_${p}`, planks);
  add(w + '_log', log); add(w + '_wood', log); add('stripped_' + w + '_log', stripped); add('stripped_' + w + '_wood', stripped);
  add(w + '_leaves', leaves);
  add(w === 'mangrove' ? 'mangrove_propagule' : w + '_sapling', leaves);
}
for (const [w, planks, stem, stripped, wart] of [['crimson', '#653147', '#5c1d1e', '#8a3a5a', '#7e0b0b'], ['warped', '#2b6963', '#3a3a4d', '#397a73', '#167879']]) {
  add(w + '_planks', planks);
  for (const p of ['slab', 'stairs', 'fence', 'fence_gate', 'door', 'trapdoor', 'button', 'pressure_plate', 'sign', 'hanging_sign']) add(`${w}_${p}`, planks);
  add(w + '_stem', stem); add(w + '_hyphae', stem); add('stripped_' + w + '_stem', stripped); add('stripped_' + w + '_hyphae', stripped);
  add(w + '_nylium', wart); add(w + '_fungus', wart); add(w + '_roots', wart);
}
add('nether_wart_block', '#730303'); add('warped_wart_block', '#167879');
add('bamboo_planks', '#c1ad50'); add('bamboo_mosaic', '#bea94c'); add('bamboo_block', '#7f9132'); add('stripped_bamboo_block', '#c4b14d');
for (const p of ['slab', 'stairs', 'fence', 'fence_gate', 'door', 'trapdoor', 'button', 'pressure_plate', 'sign', 'hanging_sign']) add('bamboo_' + p, '#c1ad50');
each(['bamboo_mosaic_slab', 'bamboo_mosaic_stairs'], '#bea94c');
each(['azalea_leaves', 'azalea'], '#5a7525'); each(['flowering_azalea_leaves', 'flowering_azalea'], '#647a34');
each(['mangrove_roots'], '#4a3b26'); add('muddy_mangrove_roots', '#45382c');

/* dyed families */
DYES.forEach((d, i) => {
  add(d + '_wool', WOOL[i]); add(d + '_carpet', WOOL[i]); add(d + '_concrete', CONCRETE[i]); add(d + '_concrete_powder', POWDER[i]);
  add(d + '_terracotta', TERRA[i]); add(d + '_glazed_terracotta', GLAZED[i]);
  add(d + '_stained_glass', WOOL[i]); add(d + '_stained_glass_pane', WOOL[i]);
  add(d + '_bed', WOOL[i]); add(d + '_banner', WOOL[i]); add(d + '_candle', WOOL[i]); add(d + '_shulker_box', WOOL[i]);
});
each(['terracotta'], '#985e43'); each(['shulker_box'], '#8b5f8b'); each(['candle'], '#e4cfa0');
each(['glass', 'glass_pane'], '#c4e4ea'); add('tinted_glass', '#2c2630');

/* terrain & nature */
add('grass_block', '#5d8f3a'); add('dirt', '#866043'); add('coarse_dirt', '#77553b'); add('rooted_dirt', '#90674c');
add('podzol', '#5c3f18'); add('mycelium', '#6f6265'); add('dirt_path', '#94793f'); add('farmland', '#8f6646');
add('clay', '#a0a6b3'); add('gravel', '#837f7e'); add('sand', '#dbcfa3'); add('red_sand', '#be6621');
add('suspicious_sand', '#d8cb9c'); add('suspicious_gravel', '#817c7a');
add('snow_block', '#f9fefe'); add('snow', '#f9fefe'); add('powder_snow', '#f8fdfd');
add('ice', '#91b7fd'); add('packed_ice', '#8db4fa'); add('blue_ice', '#74a8fd');
add('obsidian', '#0f0b19'); add('crying_obsidian', '#200a3c'); add('bedrock', '#555555');
add('netherrack', '#622625'); add('soul_sand', '#513e32'); add('soul_soil', '#4b3a2f'); add('magma_block', '#8e3f1f');
add('glowstone', '#ac8854'); add('shroomlight', '#f1934e');
add('moss_block', '#596d2d'); add('moss_carpet', '#596d2d');
each(['sculk', 'sculk_vein', 'sculk_catalyst', 'sculk_shrieker', 'sculk_sensor', 'calibrated_sculk_sensor'], '#0d1e24');
add('sponge', '#c3c04a'); add('wet_sponge', '#ab9f38');
add('hay_block', '#a68b0c'); add('bone_block', '#e1ddc9'); add('dried_kelp_block', '#323b27');
add('honey_block', '#fbbc39'); add('honeycomb_block', '#e5941e'); add('slime_block', '#6fc05b');
add('melon', '#6f9123'); add('pumpkin', '#c67518'); add('carved_pumpkin', '#c67518'); add('jack_o_lantern', '#d6982c');
add('cactus', '#587f2a'); add('sugar_cane', '#94c065'); add('bamboo', '#5d8c1d'); add('kelp', '#57822b'); add('seagrass', '#3b8a17');
each(['short_grass', 'tall_grass', 'fern', 'large_fern', 'vine', 'lily_pad', 'big_dripleaf', 'small_dripleaf', 'hanging_roots', 'glow_lichen'], '#5f8c3a');
add('dead_bush', '#7b5a33'); add('cobweb', '#e4e9ea'); add('spore_blossom', '#cf6197');
for (const [f, c] of [['dandelion', '#f5d70f'], ['poppy', '#ce2a20'], ['blue_orchid', '#2aa2d8'], ['allium', '#b383e0'], ['azure_bluet', '#dfe6ea'],
  ['red_tulip', '#c9302a'], ['orange_tulip', '#e37a22'], ['white_tulip', '#e9ecdd'], ['pink_tulip', '#ebb6dd'], ['oxeye_daisy', '#eceddc'],
  ['cornflower', '#4f71d3'], ['lily_of_the_valley', '#e5e9e3'], ['wither_rose', '#2a2a1a'], ['sunflower', '#f6c219'], ['lilac', '#c79ac7'],
  ['rose_bush', '#a3241f'], ['peony', '#e8c3ea'], ['torchflower', '#e6872d'], ['pitcher_plant', '#7a92c7'], ['pink_petals', '#f0a6cc']]) add(f, c);
add('brown_mushroom', '#9a7558'); add('red_mushroom', '#d63c36');
add('brown_mushroom_block', '#957051'); add('red_mushroom_block', '#c82e2d'); add('mushroom_stem', '#cbc4b9');
for (const [c, col] of [['tube', '#3157d0'], ['brain', '#d05ba0'], ['bubble', '#a518a2'], ['fire', '#a32a32'], ['horn', '#d8c642']]) {
  add(c + '_coral_block', col); add(c + '_coral', col); add(c + '_coral_fan', col);
  add('dead_' + c + '_coral_block', '#847c78'); add('dead_' + c + '_coral', '#847c78'); add('dead_' + c + '_coral_fan', '#847c78');
}
add('sea_pickle', '#6b7135'); add('turtle_egg', '#e5e2c9'); add('sniffer_egg', '#a7493a'); add('frogspawn', '#6b5b5b');
add('amethyst_block', '#8562bf'); add('budding_amethyst', '#845fbd'); each(['amethyst_cluster', 'large_amethyst_bud', 'medium_amethyst_bud', 'small_amethyst_bud'], '#a07fd8');

/* ores & mineral blocks */
for (const [o, c] of [['coal', '#6a6a6a'], ['iron', '#88807a'], ['copper', '#7f7b70'], ['gold', '#8f8a6f'], ['redstone', '#855a5a'], ['emerald', '#6c8873'], ['lapis', '#64708d'], ['diamond', '#79918f']]) {
  add(o + '_ore', c); add('deepslate_' + o + '_ore', '#4e4e52');
}
add('nether_gold_ore', '#73362a'); add('nether_quartz_ore', '#755652'); add('ancient_debris', '#5f423a');
add('coal_block', '#101010'); add('iron_block', '#dcdcdc'); add('gold_block', '#f6d03d'); add('diamond_block', '#62ede4');
add('emerald_block', '#2acb58'); add('lapis_block', '#1e43a4'); add('redstone_block', '#af1806'); add('netherite_block', '#423d3f');
add('raw_iron_block', '#a6876b'); add('raw_copper_block', '#9a6a4f'); add('raw_gold_block', '#dda92e');

/* functional, decoration, light */
add('crafting_table', '#7f5d3a'); add('crafter', '#6e6464'); each(['furnace', 'blast_furnace', 'smoker'], '#6e6e6e');
each(['chest', 'trapped_chest', 'barrel', 'composter', 'beehive', 'lectern', 'cartography_table', 'fletching_table', 'loom', 'bookshelf', 'chiseled_bookshelf', 'note_block', 'jukebox'], '#9a6c3a');
add('bee_nest', '#c79b3c'); add('ender_chest', '#25343a'); add('smithing_table', '#3a3a45'); add('stonecutter', '#7c7c7c'); add('grindstone', '#8e8e8e');
each(['anvil', 'chipped_anvil', 'damaged_anvil', 'cauldron', 'hopper', 'iron_bars', 'iron_door', 'iron_trapdoor', 'chain', 'heavy_core'], '#4a4a4c');
add('enchanting_table', '#6e2133'); add('brewing_stand', '#7b6a52'); add('beacon', '#75e1d7'); add('conduit', '#9f8b6c'); add('bell', '#f0c24c');
add('lodestone', '#77787d'); add('respawn_anchor', '#2f1a4e'); add('spawner', '#243545'); add('trial_spawner', '#2f3d47'); add('vault', '#3b464f');
add('end_portal_frame', '#5b7961'); add('dragon_egg', '#0c0910'); add('flower_pot', '#7c4535'); add('decorated_pot', '#8f4f3b');
add('ladder', '#7e6033'); add('scaffolding', '#ad8a4f'); add('target', '#e6d4c4'); add('tnt', '#d7432f');
add('sea_lantern', '#acc8be'); add('redstone_lamp', '#5f3a22'); add('end_rod', '#e8dfd3'); add('lightning_rod', '#c06c50');
add('torch', '#f8d14b'); add('soul_torch', '#5fd7e0'); add('redstone_torch', '#c42b14'); add('lantern', '#4b4d52'); add('soul_lantern', '#3f585e');
add('campfire', '#7d5a36'); add('soul_campfire', '#4e5d5d');
add('ochre_froglight', '#f4e7a3'); add('verdant_froglight', '#e0f2d4'); add('pearlescent_froglight', '#f1dde7');
each(['skeleton_skull', 'wither_skeleton_skull', 'zombie_head', 'player_head', 'creeper_head', 'dragon_head', 'piglin_head'], '#9a9a8e');

/* redstone */
add('redstone_wire', '#8e0f00'); each(['repeater', 'comparator', 'daylight_detector'], '#a0a0a0');
each(['piston', 'sticky_piston', 'observer', 'dispenser', 'dropper'], '#6e6a63');
add('lever', '#6b5839'); add('tripwire_hook', '#8a7b5a');
each(['rail', 'powered_rail', 'detector_rail', 'activator_rail'], '#7c6c55');
add('light_weighted_pressure_plate', '#f6d03d'); add('heavy_weighted_pressure_plate', '#dcdcdc');

/* “air” is emptiness: placing or filling it removes blocks */
export const BLOCKS = [['minecraft:air', 'transparent'], ...new Map(B)];

const COLOR_MAP = new Map(BLOCKS);

/** Base id without block state: "minecraft:oak_stairs[facing=north]" -> "minecraft:oak_stairs" */
export function baseId(id) {
  const i = id.indexOf('[');
  return i < 0 ? id : id.slice(0, i);
}

/** block ids come from files other people made (schematics, texture packs): keep only the characters a
    block id can have, so an id can never carry HTML or script into the page */
export const safeId = id => String(id).replace(/[^A-Za-z0-9_:.\-\/\[\]=,]/g, '');

export function normalizeId(id) {
  id = safeId(String(id).trim());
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
