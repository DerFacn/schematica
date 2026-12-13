// Resource-pack textures: read a Minecraft resource pack (.zip) or a mod / client .jar,
// pull out block textures, build per-face textures for blocks and keep them in IndexedDB.
import * as THREE from 'three';

/* ------------------------------------------------------------------ zip reader (stored + deflate) */
async function inflateRaw(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}

/** returns [{ name, read: () => Promise<Uint8Array> }] for entries whose name passes filter */
export function readZipEntries(buffer, filter = () => true) {
  const u8 = new Uint8Array(buffer), dv = new DataView(buffer);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Це не zip/jar архів');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out = [];
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const loc = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    if (name.endsWith('/') || !filter(name)) continue;
    out.push({
      name,
      read: async () => {
        const ln = dv.getUint16(loc + 26, true), lx = dv.getUint16(loc + 28, true);
        const data = u8.subarray(loc + 30 + ln + lx, loc + 30 + ln + lx + csize);
        if (method === 0) return data.slice();
        if (method === 8) return inflateRaw(data);
        throw new Error('Непідтримуване стиснення zip: ' + method);
      },
    });
  }
  return out;
}

/* ------------------------------------------------------------------ IndexedDB */
const DB = 'schematica', STORE = 'packs';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, mode); const st = t.objectStore(STORE);
    const r = fn(st); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error);
  });
}
const dbAll = () => tx('readonly', st => st.getAll());
const dbPut = v => tx('readwrite', st => st.put(v));
const dbDel = id => tx('readwrite', st => st.delete(id));

/* ------------------------------------------------------------------ texture registry */
// grayscale textures that the game tints by biome
const TINT = [
  [/^(birch_leaves)$/, '#80a755'], [/^(spruce_leaves)$/, '#619961'],
  [/^(grass_block_top|short_grass|grass|tall_grass_(top|bottom)|fern|large_fern_(top|bottom)|vine|lily_pad|sugar_cane|(oak|jungle|acacia|dark_oak|mangrove)_leaves)$/, '#79c05a'],
  [/^water_(still|flow)$/, '#3f76e4'],
];
const FACE_SUFFIX = /_(top|bottom|side|end|front|back|inner|overlay|side_overlay|snow|on|off|lit|particle)$/;

function shortName(id) { const b = id.indexOf('['); id = b < 0 ? id : id.slice(0, b); return id.includes(':') ? id : 'minecraft:' + id; }

export class TexturePacks {
  constructor() {
    this.packs = [];           // [{id, name, files: Map<texKey, Blob>}] in load order (later wins)
    this.tex = new Map();      // texKey "ns:name" -> { texture, color, url, alpha }
    this.blockCache = new Map();
    this.enabled = localStorage.getItem('schematica.textures') !== '0';
    this.onChange = null;
  }
  get loaded() { return this.tex.size > 0; }

  async restore() {
    try {
      const all = (await dbAll()) || [];
      all.sort((a, b) => a.order - b.order);
      for (const p of all) this.packs.push({ id: p.id, name: p.name, order: p.order, files: new Map(Object.entries(p.files)) });
      await this.rebuild();
    } catch (e) { console.warn('texture packs restore failed', e); }
  }

  /** load a resource pack / jar File; returns number of textures */
  async addFile(file) {
    const buf = await file.arrayBuffer();
    const re = /^assets\/([^/]+)\/textures\/blocks?\/([^/]+)\.png$/;
    const entries = readZipEntries(buf, n => re.test(n));
    if (!entries.length) throw new Error('У архіві немає текстур блоків (assets/<ns>/textures/block/*.png)');
    const files = {};
    for (const e of entries) {
      const [, ns, name] = e.name.match(re);
      files[`${ns}:${name}`] = new Blob([await e.read()], { type: 'image/png' });
    }
    const pack = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), name: file.name, order: Date.now(), files };
    await dbPut(pack);
    this.packs.push({ ...pack, files: new Map(Object.entries(files)) });
    await this.rebuild();
    return entries.length;
  }
  async remove(id) { await dbDel(id); this.packs = this.packs.filter(p => p.id !== id); await this.rebuild(); }
  setEnabled(on) { this.enabled = on; localStorage.setItem('schematica.textures', on ? '1' : '0'); this.blockCache.clear(); this.onChange?.(); }

  async rebuild() {
    for (const t of this.tex.values()) t.texture.dispose();
    this.tex.clear(); this.blockCache.clear();
    const merged = new Map();
    for (const p of this.packs) for (const [k, b] of p.files) merged.set(k, b);
    await Promise.all([...merged].map(async ([k, blob]) => {
      try { this.tex.set(k, await makeTex(k, blob)); } catch (e) { /* broken png */ }
    }));
    this.onChange?.();
  }

  /** face textures for a block id: [px, nx, py, ny, pz, nz] entries or null */
  faces(id) {
    if (!this.enabled || !this.tex.size) return null;
    const b = shortName(id);
    if (this.blockCache.has(b)) return this.blockCache.get(b);
    const [ns, name] = b.split(':');
    const T = n => this.tex.get(`${ns}:${n}`) || null;
    const pick = base => {
      const all = T(base), side = T(base + '_side') || all, top = T(base + '_top') || T(base + '_end') || all || side,
        bottom = T(base + '_bottom') || (T(base + '_end') ? T(base + '_end') : null) || all || top, front = T(base + '_front');
      const s = side || top; if (!s && !top) return null;
      return [s, s, top || s, bottom || s, front || s, s];
    };
    // try the name itself, then common derived-block bases (stairs → planks etc.)
    const cand = [name];
    const n0 = name.replace(/^waxed_/, '');            // waxed copper looks the same
    if (n0 !== name) cand.push(n0);
    if (ALIAS[n0]) cand.push(ALIAS[n0]);
    const strip = n0.replace(/_(stairs|slab|wall|fence_gate|fence|pressure_plate|button|hanging_sign|wall_sign|sign)$/, '');
    if (strip !== n0) cand.push(strip, strip + 's', strip.replace(/_brick$/, '_bricks'), strip + '_planks', strip.replace(/_tile$/, '_tiles'), strip + '_block', ALIAS[strip]);
    // carpets / beds / banners look like their wool, panes like their glass
    const dye = n0.match(/^(.*)_(carpet|bed|banner)$/); if (dye) cand.push(dye[1] + '_wool');
    if (/_pane$/.test(n0)) cand.push(n0.replace(/_pane$/, ''));
    if (/_wood$/.test(name)) cand.push(name.replace(/_wood$/, '_log'));
    if (/_hyphae$/.test(name)) cand.push(name.replace(/_hyphae$/, '_stem'));
    if (name === 'grass_block') { const f = [T('grass_block_side'), T('grass_block_side'), T('grass_block_top'), T('dirt'), T('grass_block_side'), T('grass_block_side')]; if (f[2]) { this.blockCache.set(b, f.map(x => x || f[2])); return this.blockCache.get(b); } }
    let res = null;
    for (const c of cand) { if (!c) continue; res = pick(c); if (res) break; }
    if (res && /_wood$/.test(name)) res = res.map(() => res[0]); // wood = bark on all sides
    this.blockCache.set(b, res);
    return res;
  }
  /** css background for palette swatches */
  swatch(id) { const f = this.faces(id); return f ? `url(${(f[2] || f[0]).url}) center/cover` : null; }
  /** average colour of the block's top face (for swatches, materials, far view) */
  color(id) { const f = this.faces(id); return f ? (f[2] || f[0]).color : null; }
  /** texture-pack blocks that are not in the built-in list: one entry per texture "group" */
  extraBlocks(known) {
    const out = [];
    if (!this.enabled) return out;
    for (const k of this.tex.keys()) {
      const [, name] = k.split(':');
      if (FACE_SUFFIX.test(name) || /^(destroy_stage|debug|missing)/.test(name) || /_\d+$/.test(name) && !/^(cut_)/.test(name)) continue;
      if (!known.has(k)) out.push(k);
    }
    return out.sort();
  }
}

/** vanilla blocks whose texture has another name */
const ALIAS = {
  smooth_quartz: 'quartz_block_bottom', smooth_sandstone: 'sandstone_top', smooth_red_sandstone: 'red_sandstone_top', quartz: 'quartz_block',
  sticky_piston: 'piston', dispenser: 'furnace', dropper: 'furnace', carved_pumpkin: 'pumpkin', jack_o_lantern: 'pumpkin',
  chest: 'oak_planks', trapped_chest: 'oak_planks', ender_chest: 'obsidian', hopper: 'hopper_outside', moss_carpet: 'moss_block',
  campfire: 'campfire_log', soul_campfire: 'soul_campfire_log', smooth_stone: 'smooth_stone', petrified_oak: 'oak_planks',
  redstone_wire: 'redstone_block', beehive: 'beehive_end', anvil: 'anvil', cauldron: 'cauldron_side', piglin_head: 'netherrack',
};

async function makeTex(key, blob) {
  const bmp = await createImageBitmap(blob);
  const w = bmp.width, s = Math.min(w, bmp.height);          // animated textures: first frame
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(bmp, 0, 0, s, s, 0, 0, s, s); bmp.close?.();
  const name = key.split(':')[1];
  const tint = TINT.find(([re]) => re.test(name))?.[1];
  const px = g.getImageData(0, 0, s, s).data;
  let r = 0, gg = 0, b = 0, n = 0, cut = 0, blend = 0;
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3];
    if (a <= 5) cut++; else if (a < 250) blend++;
    if (a < 128) continue;
    r += px[i]; gg += px[i + 1]; b += px[i + 2]; n++;
  }
  let col = n ? [r / n, gg / n, b / n] : [128, 128, 128];
  if (tint) { const t = new THREE.Color(tint); const tc = [t.r, t.g, t.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255)); col = col.map((v, i) => v * tc[i] / 255); }
  const hex = '#' + col.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const texture = new THREE.CanvasTexture(c);
  texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.NearestMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  const alpha = blend > px.length / 4 * 0.1 ? 'blend' : cut || blend ? 'cutout' : 'opaque';
  return { texture, color: hex, url: c.toDataURL(), alpha, tint };
}
