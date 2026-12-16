import { VoxelGrid } from './voxels.js';
import { Renderer } from './renderer.js';
import { BLOCKS, blockColor, normalizeId, setColorResolver, safeId } from './blocks.js';
import { TexturePacks } from './textures.js';
import * as S from './shapes.js';
import * as O from './ops.js';
import { exportStructureNbt, exportSponge, exportMcfunction, importSchematicFile } from './formats.js';
import { parseSTL, parseOBJ, voxelizeMesh, parseDXF, rasterizeDXF } from './meshimport.js';
import { PATTERNS, BLEND_DIRS, HEIGHT_PLANES, makePattern } from './pattern.js';
import { key, unkey, AIR } from './voxels.js';
import { initInfo } from './info.js';
import { icon, decorateIcons, watchNumbers } from './icons.js';
import { Gizmo } from './gizmo.js';
import { procSwatch } from './proctex.js';
import { placement, partnerOf, parseId } from './models.js';
import * as D2 from './draw2d.js';
import { buildBridge } from './bridge.js';
import { PRESETS, presetBlocks, presetThumb } from './presets.js';
import { LANG, setLang, tr, startTranslation } from './i18n.js';
import { TOOL_GROUPS, groupName, toolText, toolTipHtml } from './toolhelp.js';

const $ = s => document.querySelector(s);
/** escape text that goes into HTML (file names and the like) */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.assign(e, attrs); if (html) e.innerHTML = html; return e; };

const grid = new VoxelGrid();
const view = new Renderer($('#viewport'), grid);
const packs = new TexturePacks();
view.packs = packs;
setColorResolver(id => packs.color(id));
/** css background for a block swatch: pack texture if loaded, else the colour */
const AIR_BG = 'repeating-conic-gradient(#8a93a0 0 25%, #4a525e 0 50%) 0 0/8px 8px';
const swatchBg = id => AIR.test(id) ? AIR_BG : packs.swatch(id) || (view.procTextures ? procSwatch(id) : null) || blockColor(id);

const state = {
  tool: 'place', block: 'minecraft:stone', sel: null, selStart: null, lineStart: null,
  clip: null, preview: null, previewPanel: null, tab: 'shape3d', dragging: false, importData: null,
  shapeFill: !!localStorage.getItem('schematica.shapeFill'), shapeStart: null,
  thick: +(localStorage.getItem('schematica.thick') || 1), crossStyle: localStorage.getItem('schematica.crossStyle') || 'x', ruler: [], rulerHover: -1,
  previewHidden: true, pattern: null, usePattern: false,   // no shape preview until the user opens / edits a shape
  brush: +(localStorage.getItem('schematica.brush') || 1), paintMode: localStorage.getItem('schematica.paintMode') || 'brush',
};
/** block source for every placing operation: the current block or the active pattern function */
function blk() {
  if (!(state.usePattern && state.pattern)) return state.block;
  notePatternUse();
  return makePattern(state.pattern, state.block);
}
function blkAt(x, y, z) { const b = blk(); return typeof b === 'function' ? b(x, y, z) : b; }
/** camera forward vector (decides which way stairs, doors, furnaces… face) */
function lookDir() { const e = view.camera.matrixWorld.elements; return [-e[8], -e[9], -e[10]]; }
/** place the current block like the game does: doors take 1×2, beds 2×1, stairs face away from you,
    torches on walls become wall torches… Returns the number of cells set. */
function putBlock(t, normal) {
  const cells = placement(blkAt(...t), t, lookDir(), normal, (x, y, z) => !grid.has(x, y, z));
  for (const [x, y, z, id] of cells) grid.set(x, y, z, id);
  return cells.length;
}
/** remove a block together with the other half of a door / bed / tall plant */
function removeBlock(x, y, z) {
  const id = grid.get(x, y, z); if (!id) return;
  grid.set(x, y, z, null);
  const q = partnerOf(x, y, z, id);
  if (q) { const o = grid.get(...q); if (o && parseId(o).base === parseId(id).base) grid.set(...q, null); }
}

/* ------------------------------------------------------------------ status */
let msgTimer;
function msg(text, bad = false) {
  const m = $('#stMsg'); m.textContent = text; m.classList.toggle('toast-bad', bad);
  clearTimeout(msgTimer); msgTimer = setTimeout(() => { m.textContent = ''; }, 6000);
}
function guard(fn) { try { return fn(); } catch (e) { console.error(e); msg('Помилка: ' + e.message, true); return null; } }
async function guardA(fn) { try { return await fn(); } catch (e) { console.error(e); msg('Помилка: ' + e.message, true); return null; } }

function updateStatus() {
  $('#stCount').textContent = `${grid.count.toLocaleString('uk')} блоків`;
  if (state.sel?.parts) $('#stSel').textContent = `Виділено областей: ${state.sel.parts.length}`;
  else if (state.sel) { const s = O.boxSize(state.sel); $('#stSel').textContent = `Виділення ${s.join('×')} (${state.sel.min.join(',')} → ${state.sel.max.join(',')})`; }
  else $('#stSel').textContent = '';
}

/* ------------------------------------------------------------------ tools */
const TOOLS = [
  ['place', 'Ставити', 'B'], ['erase', 'Ламати', 'E'], ['paint', 'Фарбувати', 'P'], ['pick', 'Піпетка', 'I'],
  ['select', 'Виділення', 'S'], ['move', 'Переміщення', 'M'], ['fill', 'Заливка', 'G'], ['line', 'Лінія', 'L'],
  ['rect', 'Рамка', 'K'], ['circle', 'Коло', 'C'], ['hex', 'Шестикутник', '6'], ['oct', 'Восьмикутник', '8'],
  ['cross', 'Хрестик', 'X'], ['arrow', 'Стрілка', 'A'], ['ruler', 'Лінійка', 'U'], ['point', 'Точка фігури', 'O'],
];
/** flat shapes drawn with two clicks in the plane of the clicked face */
const SHAPE_TOOLS = new Set(['rect', 'circle', 'hex', 'oct', 'cross', 'arrow']);
/* rich tooltips (like in Adobe apps): hover a button for a moment — a picture, how to use it and the keys.
   Once one is open, moving to the next button shows its tooltip at once. */
const tipPop = el('div', { id: 'tipPop', role: 'tooltip' }); tipPop.dataset.notr = '1'; document.body.append(tipPop);
let tipTimer = 0, tipShownAt = 0, tipFor = null;
function hideTip() { clearTimeout(tipTimer); if (tipFor) tipShownAt = performance.now(); tipFor = null; tipPop.classList.remove('on'); }
function showTip(target, html) {
  tipPop.innerHTML = html(); tipFor = target;
  const r = target.getBoundingClientRect(), h = tipPop.offsetHeight;
  tipPop.style.left = Math.round(r.right + 10) + 'px';
  tipPop.style.top = Math.round(Math.max(6, Math.min(window.innerHeight - h - 6, r.top - 8))) + 'px';
  tipPop.classList.add('on');
}
function attachTip(target, html) {
  target.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    clearTimeout(tipTimer);
    const quick = tipFor || performance.now() - tipShownAt < 400;
    tipTimer = setTimeout(() => showTip(target, html), quick ? 0 : 550);
  });
  target.addEventListener('pointerleave', hideTip);
  target.addEventListener('pointerdown', hideTip);
}
// the left panel: tool buttons with icons only, in groups
for (const g of TOOL_GROUPS) {
  const box = el('div', { className: 'tool-group' }), row = el('div', { className: 'tg-grid' });
  box.dataset.notr = '1';
  box.append(el('div', { className: 'tg-title', textContent: groupName(g) }), row);
  for (const id of g.tools) {
    const k = TOOLS.find(t => t[0] === id)[2];
    const b = el('button', {}, `${icon(id)}<kbd>${k}</kbd>`);
    b.dataset.tool = id; b.setAttribute('aria-label', `${toolText(id).name} (${k})`);
    b.onclick = () => setTool(id); attachTip(b, () => toolTipHtml(id));
    row.append(b);
  }
  $('#tools').append(box);
}
function setTool(t) {
  const prev = state.tool;
  // leaving the line / select tool must not leave its half-made ghost on screen (like Esc)
  if ((prev === 'line' && state.lineStart) || state.shapeStart) { view.setGhost(null); if (panels[state.tab]?.gen && !state.previewHidden) refreshPreview(); }
  state.shapeStart = null;
  if (prev === 'select' && state.selStart) view.setSelection(state.sel);
  state.tool = t; state.selStart = null; state.lineStart = null;
  renderToolOpts();
  document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  if (t === 'point') state.bridgeFresh = true;   // a new run of clicks starts a new list of bridge points
  if (t === 'point') msg('Клікніть у сцені — позиція (мін. кут) запишеться в активну фігуру');
  if (t === 'select') msg('Клік — перший кут, другий клік — протилежний кут. Ctrl+клік — додати ще одну область');
  if (t === 'line') msg('Клік — початок, другий клік — кінець лінії');
  if (t === 'place') msg('Клік — поставити блок; затисніть і ведіть — малювати блоками в площині першого блоку');
  if (t === 'rect') msg('Рамка: клік — перший кут, другий клік — протилежний кут (у площині грані, по якій клікнули)');
  if (t === 'circle') msg('Коло: клік — центр, другий клік — радіус (у площині грані, по якій клікнули)');
  if (t === 'hex' || t === 'oct') msg('Багатокутник: клік — центр, другий клік — радіус (у площині грані, по якій клікнули)');
  if (t === 'cross') msg('Хрестик: клік — перший кут, другий клік — протилежний кут');
  if (t === 'arrow') msg('Стрілка: клік — початок, другий клік — вістря. Товщина — під інструментами');
  if (t === 'ruler') msg('Лінійка: кліками ставте точки (по блоках або сітці). Наведіть на відрізок — побачите середину й чверті. Backspace — прибрати точку, Esc — завершити вимір, ще раз Esc — очистити');
  if (prev === 'ruler' && t !== 'ruler') { rulerCursor = null; state.rulerHover = -1; if (state.ruler.length) state.rulerDone = true; drawRuler(); }   // the measurement stays until Esc
  if (t === 'move') msg('Клік по блоку — виділити всю фігуру (Shift або Ctrl — додати, Alt — лише блоки того ж типу). Далі стрілки ←↑→↓ і PgUp/PgDn (Shift = ×5)');
  if (t === 'fill') msg('Клік у порожнє місце всередині контуру — заливка (площина у вкладці "Заповнення"). Shift+клік по блоку — перефарбувати область');
}
/** options under the tool list: brush size for paint/erase, paint fill modes */
function renderToolOpts() {
  const box = $('#toolOpts'); box.innerHTML = '';
  const t = state.tool;
  if (t === 'ruler') return renderRulerInfo(box);
  if (t !== 'paint' && t !== 'erase' && !SHAPE_TOOLS.has(t)) return;
  const seg = (label, items, cur, set) => {
    box.append(el('div', { className: 'lbl', textContent: label }));
    const row = el('div', { className: 'seg' });
    for (const [v, text, title] of items) {
      const b = el('button', { textContent: text, title: title || '' }); b.classList.toggle('on', v === cur);
      b.onclick = () => { set(v); renderToolOpts(); }; row.append(b);
    }
    box.append(row);
  };
  if (t === 'paint') seg('Фарбування', [['brush', 'Пензель', 'Фарбує блоки під пензлем'], ['face', 'Грань', 'Заливка: уся видима поверхня того ж блоку в цій площині'], ['region', 'Фігура', 'Заливка: усі з\'єднані блоки того ж типу']],
    state.paintMode, v => { state.paintMode = v; localStorage.setItem('schematica.paintMode', v); });
  if (t === 'rect' || t === 'circle' || t === 'hex' || t === 'oct') {
    seg('Форма', [[false, 'Контур'], [true, 'Заповнена']], state.shapeFill, v => { state.shapeFill = v; localStorage.setItem('schematica.shapeFill', v ? '1' : ''); });
    return;
  }
  if (t === 'cross') seg('Вид', [['x', '✕', 'Хрест навхрест (діагоналі)'], ['plus', '✚', 'Прямий хрест']], state.crossStyle, v => { state.crossStyle = v; localStorage.setItem('schematica.crossStyle', v); });
  if (t === 'cross' || t === 'arrow') { seg('Товщина', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], state.thick, v => { state.thick = v; localStorage.setItem('schematica.thick', v); }); return; }
  if (t === 'erase' || state.paintMode === 'brush')
    seg('Розмір пензля', [[1, '1'], [3, '3'], [5, '5'], [9, '9']], state.brush, v => { state.brush = v; localStorage.setItem('schematica.brush', v); });
}
setTool('place');

/* ------------------------------------------------------------------ ruler */
// points are block centres; segments join them in order. Labels are HTML on top of the canvas.
const rulerLayer = el('div', { id: 'rulerLayer' }); $('#viewport').append(rulerLayer);
const fmt = v => (Math.round(v * 100) / 100).toString();
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cellOf = p => p.map(v => Math.floor(v));
let rulerLabels = [], rulerCursor = null;
/** forget the measurement (Esc twice, the Clear button) */
function clearRuler() { state.ruler.length = 0; state.rulerHover = -1; state.rulerDone = false; rulerCursor = null; drawRuler(); }
function rulerSegs() { const r = state.ruler, out = []; for (let i = 1; i < r.length; i++) out.push([r[i - 1], r[i]]); return out; }
function drawRuler() {
  const segs = rulerSegs(), labels = [];
  let total = 0;
  segs.forEach(([a, b], i) => {
    const d = dist(a, b); total += d;
    const dl = a.map((v, k) => Math.abs(b[k] - v));
    labels.push({ at: lerp3(a, b, 0.5), text: `${fmt(d)}`, title: `Δ ${dl.join(' · ')} · ${Math.max(...dl) + 1} бл.`, cls: 'seg' });
  });
  state.ruler.forEach((p, i) => labels.push({ at: p, text: i === state.ruler.length - 1 && i > 1 ? `P${i + 1} · Σ ${fmt(total)}` : `P${i + 1}`, cls: 'pt' }));
  const marks = [];
  const hs = segs[state.rulerHover];
  if (hs) for (const [t, name] of [[0.25, '¼'], [0.5, '½'], [0.75, '¾']]) {
    const m = lerp3(hs[0], hs[1], t); marks.push(m);
    labels.push({ at: m, text: `${name} (${cellOf(m).join(', ')})`, cls: 'mark' });
  }
  let preview = null;
  const last = state.ruler[state.ruler.length - 1];
  if (state.tool === 'ruler' && last && rulerCursor && !state.rulerDone) {
    preview = [last, rulerCursor];
    labels.push({ at: lerp3(last, rulerCursor, 0.5), text: fmt(dist(last, rulerCursor)), cls: 'seg live' });
  }
  view.setRuler(segs, state.ruler, marks, preview);
  rulerLabels = labels;
  rulerLayer.innerHTML = '';
  for (const l of labels) { l.el = el('div', { className: 'rl ' + l.cls, textContent: l.text, title: l.title || '' }); rulerLayer.append(l.el); }
  if (state.tool === 'ruler') renderToolOpts();
}
function updateRulerLabels() {
  for (const l of rulerLabels) {
    const p = view.toScreen(l.at);
    if (!p) { l.el.style.display = 'none'; continue; }
    l.el.style.display = ''; l.el.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
  }
}
/** the list under the tools: every segment, the total, and the straight distances between all points */
function renderRulerInfo(box) {
  const r = state.ruler;
  const btns = el('div', { className: 'seg' });
  const undo = el('button', { textContent: '↶ Точка', title: 'Прибрати останню точку (Backspace)' }); undo.onclick = () => { r.pop(); state.rulerHover = -1; state.rulerDone = false; drawRuler(); };
  const clr = el('button', { textContent: 'Очистити', title: 'Esc (двічі)' }); clr.onclick = clearRuler;
  btns.append(undo, clr); box.append(el('div', { className: 'lbl', textContent: 'Лінійка' }), btns);
  if (r.length < 2) { box.append(el('div', { className: 'note', textContent: r.length ? 'Клікніть наступну точку' : 'Клікніть першу точку' })); return; }
  if (state.rulerDone) box.append(el('div', { className: 'note', textContent: 'Вимір завершено. Клік — новий вимір, Esc — прибрати' }));
  const rows = []; let total = 0;
  for (let i = 1; i < r.length; i++) { const d = dist(r[i - 1], r[i]); total += d; rows.push(`<tr><td>P${i}→P${i + 1}</td><td>${fmt(d)}</td></tr>`); }
  rows.push(`<tr class="tot"><td>Разом</td><td>${fmt(total)}</td></tr>`);
  if (r.length > 2) rows.push(`<tr><td>P1→P${r.length} напряму</td><td>${fmt(dist(r[0], r[r.length - 1]))}</td></tr>`);
  if (r.length > 2 && r.length <= 8) for (let i = 0; i < r.length; i++) for (let j = i + 2; j < r.length; j++) if (!(i === 0 && j === r.length - 1)) rows.push(`<tr class="dim"><td>P${i + 1}↔P${j + 1}</td><td>${fmt(dist(r[i], r[j]))}</td></tr>`);
  box.append(el('table', { className: 'rulerTable' }, rows.join('')));
}
/** nearest segment to the cursor on screen (within 14 px), for the mid / quarter marks */
function rulerHoverAt(cx, cy) {
  const rect = canvas.getBoundingClientRect(), x = cx - rect.left, y = cy - rect.top;
  let best = -1, bd = 14;
  rulerSegs().forEach(([a, b], i) => {
    const A = view.toScreen(a), B = view.toScreen(b); if (!A || !B) return;
    const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / L2));
    const d = Math.hypot(x - A[0] - dx * t, y - A[1] - dy * t);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}

/* ------------------------------------------------------------------ palette */
function setBlock(id) {
  state.block = normalizeId(id);
  $('#blockId').value = state.block;
  $('#curBlock .swatch').style.background = swatchBg(state.block);
  document.querySelectorAll('#palette div').forEach(d => d.classList.toggle('on', d.dataset.id === state.block));
  if (state.preview) refreshPreview();
}
/** every block offered to the user: built-in list, blocks used in the model, texture-pack-only blocks */
function paletteIds() {
  const ids = new Set(BLOCKS.map(b => b[0])); grid.palette.forEach(id => ids.add(id));
  for (const id of packs.extraBlocks(ids)) ids.add(safeId(id));
  return [...ids];
}
function renderPalette() {
  const q = $('#blockSearch').value.trim().toLowerCase();
  const p = $('#palette'); p.innerHTML = '';
  for (const id of paletteIds()) {
    if (q && !id.includes(q)) continue;
    const d = el('div', {}, `<span class="swatch" style="background:${swatchBg(id)}"></span>${id.replace('minecraft:', '')}`);
    d.dataset.id = id; d.title = id; d.onclick = () => setBlock(id);
    if (id === state.block) d.classList.add('on');
    p.append(d);
  }
}
$('#blockSearch').oninput = renderPalette;
$('#blockId').onchange = e => { setBlock(e.target.value); renderPalette(); };
renderPalette(); setBlock('minecraft:stone');

/* ------------------------------------------------------------------ forms */
/** field: {k,l,t:'n'|'s'|'c'|'x'|'a',d,o,show,w,step} */
function buildForm(fields, onChange) {
  const root = el('div', { className: 'form' });
  const inputs = {};
  const rows = [];
  for (const f of fields) {
    const row = el('div', { className: 'field' + (f.t === 'c' ? ' check' : '') + (f.w ? ' w' + f.w : '') });
    let inp;
    if (f.t === 's') { inp = el('select'); for (const [v, l] of f.o) inp.append(el('option', { value: v, textContent: l })); }
    else if (f.t === 'c') inp = el('input', { type: 'checkbox' });
    else if (f.t === 'a') inp = el('textarea', { rows: 3, spellcheck: false });
    else inp = el('input', { type: f.t === 'x' ? 'text' : 'number', step: f.step ?? 'any', spellcheck: false });
    const lab = el('label', { textContent: f.l });
    if (f.t === 'c') row.append(inp, lab); else row.append(lab, inp);
    inputs[f.k] = inp; rows.push([f, row]); root.append(row);
    inp.addEventListener(f.t === 'n' || f.t === 'x' || f.t === 'a' ? 'input' : 'change', () => { refresh(); onChange?.(); });
  }
  const get = () => {
    const v = {};
    for (const f of fields) {
      const i = inputs[f.k];
      v[f.k] = f.t === 'c' ? i.checked : f.t === 'n' ? (i.value === '' ? (f.d ?? 0) : parseFloat(i.value)) : i.value;
    }
    return v;
  };
  const set = vals => {
    for (const [k, val] of Object.entries(vals)) {
      const i = inputs[k]; if (!i) continue;
      if (i.type === 'checkbox') i.checked = !!val; else i.value = val;
    }
    refresh();
  };
  function refresh() { const v = get(); for (const [f, row] of rows) row.classList.toggle('hidden', !!f.show && !f.show(v)); }
  const defaults = {}; for (const f of fields) defaults[f.k] = f.d ?? (f.t === 'c' ? false : f.t === 'n' ? 0 : f.o ? f.o[0][0] : '');
  set(defaults);
  return { el: root, get, set, inputs, refresh };
}

/* ------------------------------------------------------------------ tabs / panels */
const panels = {};
const TAB_ICONS = { presets: 'presets', shape3d: 'shape3d', sketch: 'sketch', curve: 'curve', select: 'select', import: 'upload', fill: 'fill', view: 'layers' };
function addPanel(id, title) {
  const b = el('button', { textContent: title }); b.dataset.tab = id; if (TAB_ICONS[id]) b.dataset.icon = TAB_ICONS[id];
  b.onclick = () => { if (state.tab !== id) state.previewHidden = id === 'presets'; setTab(id); }; $('#tabs').append(b);
  const p = el('div', { className: 'panel' }); p.dataset.tab = id; $('#panels').append(p);
  panels[id] = { el: p, title };
  return panels[id];
}
function setTab(id) {
  state.tab = id;
  if (id === 'fill') panels.fill?.drawPreview?.();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === id));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.dataset.tab === id));
  const gp = panels[id];
  if (gp?.gen) refreshPreview(); else clearPreview();
  if (id === 'view') renderMaterials();
  if (id === 'fill') panels.fill.refreshList();
}

const MODE_FIELD = { k: 'mode', l: 'Операція (як у Fusion)', t: 's', w: 3, o: [['add', 'Додати (Join)'], ['sub', 'Вирізати (Cut)'], ['replace', 'Замінити існуючі блоки'], ['intersect', 'Перетин (лишити тільки всередині)']] };
const MODE_COLOR = { add: '#4fc3ff', sub: '#ff5a5a', replace: '#ffd43b', intersect: '#c77dff' };
const FILL_FIELDS = [
  { k: 'fill', l: 'Заповнення', t: 's', o: [['shell', 'Порожнисте (оболонка)'], ['solid', 'Суцільне']] },
  { k: 't', l: 'Товщина стінки', t: 'n', d: 1, step: 1, show: v => v.fill === 'shell' },
  { k: 'thick', l: 'Щільна оболонка (без діагональних щілин, 26-сусідів)', t: 'c', show: v => v.fill === 'shell' },
];
const POS_FIELDS = [
  { k: 'x', l: 'X (мін. кут)', t: 'n', d: 0, step: 1 }, { k: 'y', l: 'Y', t: 'n', d: 0, step: 1 }, { k: 'z', l: 'Z', t: 'n', d: 0, step: 1 },
];

/** generator panel: fields + preview + apply */
function genPanel(id, title, intro, fields, gen, presets = []) {
  const p = addPanel(id, title);
  p.el.append(el('div', { className: 'note' }, intro));
  if (presets.length) {
    const pr = el('div', { className: 'btns' });
    for (const [name, vals] of presets) { const b = el('button', { className: 'preset', textContent: name }); b.onclick = () => { p.form.set(vals); setPreviewHidden(false); }; pr.append(b); }
    p.el.append(el('h4', { textContent: 'Шаблони' }), pr);
  }
  // panels without their own rotation get quarter turns (the arrows/rings manipulator uses them too)
  const ownRot = fields.some(f => f.k === 'rx');
  if (!ownRot) fields = [...fields, ...['x', 'y', 'z'].map(a => ({ k: 'r' + a, l: `Поворот ${a.toUpperCase()}° (крок 90)`, t: 'n', d: 0, step: 90 }))];
  p.form = buildForm([...fields, MODE_FIELD], () => schedulePreview());
  p.el.append(p.form.el);
  p.info = el('div', { className: 'info' }, '—');
  const btns = el('div', { className: 'btns' });
  const apply = el('button', { className: 'primary', textContent: 'Застосувати (Enter)' }); apply.onclick = applyPreview; apply.dataset.icon = 'check';
  const pick = el('button', { textContent: 'Позиція з кліку (O)' }); pick.onclick = () => setTool('point'); pick.dataset.icon = 'point';
  const center = el('button', { textContent: 'До виділення' }); center.dataset.icon = 'fit'; center.onclick = () => {
    if (!state.sel) return msg('Немає виділення', true);
    const s = O.boxSize(state.sel); const v = { x: state.sel.min[0], y: state.sel.min[1], z: state.sel.min[2] };
    if ('sx' in p.form.inputs) Object.assign(v, { sx: s[0], sy: s[1], sz: s[2] });
    p.form.set(v); refreshPreview();
  };
  const applySel = el('button', { textContent: 'Застосувати й виділити', title: 'Після цього фігуру можна рухати стрілками' });
  applySel.onclick = () => applyPreview(true); applySel.dataset.icon = 'checkBox';
  btns.append(apply, applySel, pick, center);
  p.el.append(btns, nudgePad((axis, d) => nudgePreview(axis, d), 'Рух фігури'), p.info);
  p.gen = ownRot ? gen : v => quarterPositions(gen(v), v);
  p.angleStep = ownRot ? 15 : 90;
  return p;
}
/** turn generated positions by whole quarter turns (rx, ry, rz in degrees) about their own centre */
function quarterPositions(pos, v) {
  const q = ['rx', 'ry', 'rz'].map(k => Math.round((v[k] || 0) / 90));
  if (!pos || !pos.length || q.every(n => !(n % 4))) return pos;
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
  let box = { min: mn, max: mx }; const out = Int32Array.from(pos);
  for (let a = 0; a < 3; a++) {
    if (!(q[a] % 4)) continue;
    const t = O.quarterTurn(box, a, q[a]);
    for (let i = 0; i < out.length; i += 3) { const p = t.map([out[i], out[i + 1], out[i + 2]]); out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2]; }
    box = t.box;
  }
  return out;
}
function turnPreview(axis, n) {
  const p = panels[state.tab]; if (!p?.form?.inputs?.rx) return;
  const k = 'r' + 'xyz'[axis], v = p.form.get();
  p.form.set({ [k]: ((v[k] || 0) + n * p.angleStep) % 360 });
  state.previewHidden = false; refreshPreview();
}

/** small ±X ±Y ±Z button pad */
function nudgePad(fn, title) {
  const pad = el('div', { className: 'nudge' });
  pad.append(el('span', { textContent: title }), el('span'), el('span'), el('span'));
  for (const [ax, name] of [[0, 'X'], [1, 'Y'], [2, 'Z']]) {
    const m = el('button', { textContent: name + '−' }); m.onclick = e => fn(ax, e.shiftKey ? -5 : -1);
    const pl = el('button', { textContent: name + '+' }); pl.onclick = e => fn(ax, e.shiftKey ? 5 : 1);
    pad.append(m, pl);
  }
  pad.append(el('span', { innerHTML: '<kbd class="k">←↑→↓</kbd> <kbd class="k">PgUp/PgDn</kbd> або <kbd class="k">Ctrl+↑↓</kbd>, Shift ×5' }));
  return pad;
}
function nudgePreview(axis, d) {
  const p = panels[state.tab]; if (!p?.form?.inputs?.x) return false;
  const v = p.form.get(); const k = 'xyz'[axis];
  p.form.set({ [k]: (v[k] || 0) + d });
  state.previewHidden = false; refreshPreview();
  return true;
}
function setPreviewHidden(h) {
  state.previewHidden = h;
  $('#togglePreview').classList.toggle('on-state', !h);
  if (h) view.setGhost(null); else refreshPreview();
}

let previewTimer;
function schedulePreview() { state.previewHidden = false; $('#togglePreview').classList.add('on-state'); clearTimeout(previewTimer); previewTimer = setTimeout(refreshPreview, 120); }
function refreshPreview() {
  const p = panels[state.tab];
  if (!p?.gen) return clearPreview();
  const v = p.form.get();
  const t0 = performance.now();
  const pos = guard(() => p.gen(v));
  if (!pos) { view.setGhost(null); state.preview = null; p.info.textContent = 'Помилка в параметрах'; return; }
  state.preview = { pos, mode: v.mode, panel: state.tab };
  view.setGhost(state.previewHidden ? null : pos, MODE_COLOR[v.mode] || '#4fc3ff');
  const n = pos.length / 3;
  if (n) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
    state.previewBounds = { min: mn, max: mx };
    p.info.innerHTML = `<b>${n.toLocaleString('uk')}</b> блоків · розмір <b>${mx.map((m, k) => m - mn[k] + 1).join(' × ')}</b> · від (${mn.join(', ')}) до (${mx.join(', ')}) · ${(performance.now() - t0).toFixed(0)} мс` +
      (n > 64 * 27 ? `<br>≈ ${Math.ceil(n / 64)} стаків (${(n / 1728).toFixed(1)} шалкерів)` : '');
  } else p.info.textContent = '0 блоків — перевірте розміри';
}
function clearPreview() { state.preview = null; view.setGhost(null); }
function applyPreview(select = false) {
  const p = panels[state.tab];
  if (state.previewHidden && p?.gen) { setPreviewHidden(false); return msg('Показано перегляд — перевірте його й натисніть «Застосувати» ще раз'); }
  if (p?.apply) p.apply();
  else {
    if (!state.preview) return msg('Немає попереднього перегляду', true);
    const { pos, mode } = state.preview;
    O.applyPositions(grid, pos, mode, blk(), `${panels[state.tab].title || state.tab}`);
  }
  if (!state.preview) return;
  const pos = state.preview.pos;
  if (select && state.preview.mode !== 'sub') {
    const list = []; for (let i = 0; i < pos.length; i += 3) if (grid.has(pos[i], pos[i + 1], pos[i + 2])) list.push([pos[i], pos[i + 1], pos[i + 2]]);
    setSel(O.maskSelection(list)); setTool('move');
    msg(`Застосовано й виділено ${list.length} блоків — рухайте стрілками / PgUp / PgDn`);
  } else msg(`Застосовано: ${pos.length / 3} блоків. Перегляд сховано (H — показати, зміна параметрів — теж)`);
  setPreviewHidden(true);
}

/* ------------------------------------------------------------------ 3D primitives */
const primOpts = Object.entries(S.PRIMITIVES).map(([k, v]) => [k, v.name]);
const P3 = k => v => !!S.PRIMITIVES[v.type]?.[k];
const isBridge = v => v.type === 'bridge', B = f => ({ ...f, show: isBridge });
/** the bridge is one of the 3D shapes: it has its own fields and hides the box ones */
const bridgeAware = fields => fields.map(f => ['type', 'x', 'y', 'z'].includes(f.k) ? f : { ...f, show: f.show ? v => !isBridge(v) && f.show(v) : v => !isBridge(v) });
const BRIDGE_FIELDS = [
  B({ k: 'points', l: 'Точки мосту: x y z на рядок (кнопка «Позиція з кліку» додає точку). X/Y/Z вище — зсув усього мосту', t: 'a', w: 3, d: '0 6 0\n20 6 8\n40 6 0' }),
  B({ k: 'width', l: 'Ширина настилу', t: 'n', d: 5, step: 1 }),
  B({ k: 'bend', l: 'Вигин (0 = прямі відрізки, 0.5 = плавно, 1 = круто)', t: 'n', d: 0.5, step: 0.1 }),
  B({ k: 'rise', l: 'Підйом середини (горб)', t: 'n', d: 2, step: 1 }),
  B({ k: 'deck', l: 'Блок настилу (порожньо = поточний блок / візерунок)', t: 'x', d: '' }),
  B({ k: 'body', l: 'Блок конструкції (опори, арки, бортик)', t: 'x', d: 'stone_bricks' }),
  B({ k: 'rail', l: 'Поручні', t: 's', o: [['wall', 'Огорожа (стінка / паркан)'], ['block', 'Парапет із блоків'], ['none', 'Без поручнів']] }),
  { k: 'railBlock', l: 'Блок огорожі', t: 'x', d: 'stone_brick_wall', show: v => isBridge(v) && v.rail === 'wall' },
  { k: 'lamps', l: 'Ліхтарі на поручнях', t: 'c', d: true, show: v => isBridge(v) && v.rail !== 'none' },
  { k: 'lampEvery', l: 'Ліхтар кожні … блоків', t: 'n', d: 8, step: 1, show: v => isBridge(v) && v.rail !== 'none' && v.lamps },
  B({ k: 'piers', l: 'Опори', t: 'c', d: true }),
  { k: 'pierEvery', l: 'Відстань між опорами', t: 'n', d: 12, step: 1, show: v => isBridge(v) && v.piers },
  { k: 'pierWidth', l: 'Товщина опори', t: 'n', d: 2, step: 1, show: v => isBridge(v) && v.piers },
  B({ k: 'baseY', l: 'Опори й арки до Y (або до першого блоку)', t: 'n', d: 0, step: 1 }),
  B({ k: 'arch', l: 'Арки між опорами', t: 's', w: 3, o: [['round', 'Півкруглі'], ['segment', 'Пологі (сегментні)'], ['pointed', 'Готичні (стрілчасті)'], ['basket', 'Коробові (плоский верх)'], ['beam', 'Балка під настилом'], ['none', 'Без арок']] }),
  { k: 'archH', l: 'Висота арки (0 = авто)', t: 'n', d: 0, step: 1, show: v => isBridge(v) && v.arch !== 'none' && v.arch !== 'beam' },
  B({ k: 'top', l: 'Арки над настилом з вертикальними підвісками', t: 's', w: 3, o: [['none', 'Без верхніх арок'], ['spans', 'Над кожним прольотом (між опорами)'], ['whole', 'Одна арка над усім мостом']] }),
  ...[
    { k: 'topArch', l: 'Форма верхньої арки', t: 's', o: [['round', 'Півкругла'], ['segment', 'Полога'], ['pointed', 'Готична'], ['basket', 'Коробова']] },
    { k: 'topH', l: 'Висота верхньої арки (0 = авто)', t: 'n', d: 0, step: 1 },
    { k: 'ribT', l: 'Товщина ребра арки', t: 'n', d: 2, step: 1 },
    { k: 'hangerEvery', l: 'Підвіска кожні … блоків', t: 'n', d: 3, step: 1 },
    { k: 'hangerBlock', l: 'Блок підвісок', t: 'x', d: 'chain' },
    { k: 'topBrace', l: 'Поперечні зв’язки зверху (де вистачає висоти)', t: 'c', d: true },
  ].map(f => ({ ...f, show: v => isBridge(v) && v.top && v.top !== 'none' })),
];
let bridgeCache = { k: '', blocks: [] };
/** bridge blocks for the form values (cached: the preview and Apply use the same result) */
function bridgeBlocks(v) {
  const k = JSON.stringify(v) + '|' + grid.version;
  if (bridgeCache.k !== k) bridgeCache = { k, blocks: buildBridge({ ...v, ox: v.x, oy: v.y, oz: v.z }, (x, y, z) => grid.has(x, y, z)) };
  return bridgeCache.blocks;
}
const shape3d = genPanel('shape3d', 'Фігури 3D',
  'Тіла задаються <b>мінімальним кутом і розміром у блоках</b>. Блок належить фігурі, якщо його центр задовольняє рівняння — тому парні й непарні розміри симетричні. "Розріз" лишає половину (напр. купол = верхня половина еліпсоїда), а площина розрізу проходить через крайній ряд.',
  bridgeAware([
    { k: 'type', l: 'Тіло', t: 's', w: 3, o: primOpts },
    ...POS_FIELDS,
    { k: 'sx', l: 'Розмір X', t: 'n', d: 21, step: 1 }, { k: 'sy', l: 'Розмір Y', t: 'n', d: 11, step: 1 }, { k: 'sz', l: 'Розмір Z', t: 'n', d: 21, step: 1 },
    { k: 'axis', l: 'Вісь', t: 's', o: [['y', 'Y (вертикаль)'], ['x', 'X'], ['z', 'Z']], show: P3('axis') },
    { k: 'cut', l: 'Розріз', t: 's', w: 2, o: [['none', 'Немає (ціле тіло)'], ['top', 'Верхня половина (купол)'], ['bottom', 'Нижня половина (чаша)'], ['px', '+X половина'], ['nx', '−X половина'], ['pz', '+Z половина'], ['nz', '−Z половина'], ['quarter', 'Чверть (+X,+Y)']] },
    ...FILL_FIELDS,
    { k: 'open', l: 'Відкриті торці (без кришок по осі)', t: 'c', show: v => P3('open')(v) && v.fill === 'shell' },
    { k: 'ratio', l: 'Коефіцієнт', t: 'n', d: 0.5, step: 0.05, show: P3('ratio') },
    { k: 'power', l: 'Степінь n (2 = еліпсоїд, ∞ = куб)', t: 'n', d: 4, step: 0.5, show: P3('power') },
    { k: 'invert', l: 'Перевернути', t: 'c', show: P3('invert') },
    { k: 'amp', l: 'Амплітуда', t: 'n', d: 2, show: P3('wave') }, { k: 'wlx', l: 'Період по X', t: 'n', d: 16, show: P3('wave') }, { k: 'wlz', l: 'Період по Z (0=нема)', t: 'n', d: 0, show: P3('wave') },
    { k: 'phase', l: 'Фаза °', t: 'n', d: 0, show: P3('wave') },
    { k: 'expr', l: 'F(x,y,z) ≤ 0 — x,y,z від центру; a,b,c = півосі; доступні sin, cos, sqrt, abs, PI, ^', t: 'a', w: 3, d: 'x^2/a^2 + y^2/b^2 + z^2/c^2 - 1 + 0.3*sin(x/2)*sin(z/2)', show: P3('expr') },
    { k: 'rx', l: 'Поворот X°', t: 'n', d: 0 }, { k: 'ry', l: 'Поворот Y°', t: 'n', d: 0 }, { k: 'rz', l: 'Поворот Z°', t: 'n', d: 0 },
  ]).concat(BRIDGE_FIELDS),
  v => {
    if (!isBridge(v)) return S.rasterize(S.primitiveShape(v));
    const b = bridgeBlocks(v), out = new Int32Array(b.length * 3);
    b.forEach((q, i) => { out[i * 3] = q[0]; out[i * 3 + 1] = q[1]; out[i * 3 + 2] = q[2]; });
    return out;
  },
  [
    ['Купол Ø31', { type: 'ellipsoid', sx: 31, sy: 16, sz: 31, cut: 'top', fill: 'shell', t: 1 }],
    ['Еліпсоїдний ангар 41×20×61', { type: 'ellipsoid', sx: 41, sy: 20, sz: 61, cut: 'top', fill: 'shell', t: 1 }],
    ['Тунель-арка (циліндр)', { type: 'cylinder', axis: 'z', sx: 25, sy: 13, sz: 40, cut: 'top', fill: 'shell', t: 1, open: true }],
    ['Сфера Ø21', { type: 'ellipsoid', sx: 21, sy: 21, sz: 21, cut: 'none', fill: 'shell', t: 1 }],
    ['Градирня', { type: 'hyperboloid', axis: 'y', sx: 31, sy: 40, sz: 31, ratio: 0.6, cut: 'none', fill: 'shell', t: 1, open: true }],
    ['Тор', { type: 'torus', axis: 'y', sx: 31, sy: 7, sz: 31, cut: 'none', fill: 'solid' }],
    ['Конус', { type: 'cone', axis: 'y', sx: 21, sy: 20, sz: 21, ratio: 0, cut: 'none', fill: 'solid' }],
    ['Хвиляста стеля', { type: 'wave', sx: 40, sy: 6, sz: 30, amp: 2.5, wlx: 20, wlz: 0, fill: 'shell', t: 1 }],
    ['Арковий міст із підвісками', { type: 'bridge', x: 0, y: 0, z: 0, points: '0 4 0\n48 4 0', width: 7, bend: 0, rise: 0, piers: true, pierEvery: 48, pierWidth: 3, arch: 'none', rail: 'wall', lamps: false, top: 'whole', topArch: 'segment', topH: 14, hangerEvery: 4, hangerBlock: 'chain', topBrace: true }],
    ['Міст з арками', { type: 'bridge', x: 0, y: 0, z: 0, points: '0 8 0\n24 8 10\n48 8 0', width: 5, bend: 0.5, rise: 2, piers: true, pierEvery: 12, arch: 'round', rail: 'wall', top: 'none' }],
  ]);
// the bridge places several block types; other shapes use the current block / pattern
shape3d.apply = () => {
  const v = shape3d.form.get();
  if (!state.preview) return msg('Немає попереднього перегляду', true);
  if (!isBridge(v) || v.mode !== 'add') return O.applyPositions(grid, state.preview.pos, state.preview.mode, blk(), isBridge(v) ? 'Міст' : 'Фігури 3D');
  grid.begin();
  for (const [x, y, z, id] of bridgeBlocks(v)) grid.set(x, y, z, id || blkAt(x, y, z));
  grid.commit('Міст');
  renderPalette();
};

/* ------------------------------------------------------------------ sketch → feature */
const profOpts = Object.entries(S.PROFILES).map(([k, v]) => [k, v.name]);
const PP = k => v => !!S.PROFILES[v.profile]?.[k];
genPanel('sketch', 'Ескіз',
  'Як у Fusion: <b>2D-профіль на площині → Видавлювання / Обертання</b>. Арки (еліпс, парабола, ланцюгова, готична) рахуються точно за рівнянням; основа арки відкрита. Ширина — проліт у блоках, висота — від основи до вершини включно. <b>Ребра</b> = каркас: лишається кожен N-й зріз.',
  [
    { k: 'profile', l: 'Профіль', t: 's', w: 3, o: profOpts },
    { k: 'plane', l: 'Площина ескізу', t: 's', w: 3, o: [['xy', 'XY (фронт, видавлювання по Z)'], ['zy', 'ZY (бік, видавлювання по X)'], ['xz', 'XZ (підлога, видавлювання вгору)']] },
    ...POS_FIELDS,
    { k: 'w', l: 'Ширина (проліт)', t: 'n', d: 41, step: 1 }, { k: 'h', l: 'Висота', t: 'n', d: 20, step: 1 },
    { k: 'feature', l: 'Операція', t: 's', o: [['extrude', 'Видавити'], ['revolve', 'Обертання'], ['flat', 'Плоский (1 шар)']] },
    { k: 'depth', l: 'Довжина видавлювання', t: 'n', d: 60, step: 1, show: v => v.feature === 'extrude' },
    { k: 'ribs', l: 'Ребра кожні N (0 = суцільно)', t: 'n', d: 0, step: 1, show: v => v.feature === 'extrude' },
    { k: 'angle', l: 'Кут обертання °', t: 'n', d: 360, show: v => v.feature === 'revolve' },
    ...FILL_FIELDS,
    { k: 'open', l: 'Відкриті торці (без кришок)', t: 'c', d: true, show: v => v.feature === 'extrude' && v.fill === 'shell' },
    { k: 'power', l: 'Степінь n', t: 'n', d: 4, step: 0.5, show: PP('power') },
    { k: 'sides', l: 'Кількість сторін/променів', t: 'n', d: 6, step: 1, show: PP('sides') },
    { k: 'ratio', l: 'Внутрішній радіус (0..1)', t: 'n', d: 0.5, step: 0.05, show: PP('ratio') },
    { k: 'prot', l: 'Поворот профілю °', t: 'n', d: 0, show: PP('sides') },
    { k: 'points', l: 'Точки "x,y" через ";" (у блоках від мін. кута профілю)', t: 'a', w: 3, d: '0,0; 20,0; 20,10; 10,16; 0,10', show: PP('points') },
    { k: 'expr', l: 'f(u,v) ≤ 0 — u,v від центру; a,b = півосі', t: 'a', w: 3, d: 'abs(u)/a + (v/b)^2 - 1', show: PP('expr') },
  ],
  v => S.rasterize(S.sketchShape(v)),
  [
    ['Ангар: напівеліпс 41×20×60', { profile: 'arch_ellipse', plane: 'xy', w: 41, h: 20, feature: 'extrude', depth: 60, ribs: 0, fill: 'shell', t: 1, open: true }],
    ['Каркас ангара (ребра)', { profile: 'arch_ellipse', plane: 'xy', w: 41, h: 20, feature: 'extrude', depth: 61, ribs: 6, fill: 'shell', t: 1, open: true }],
    ['Параболічний ангар', { profile: 'arch_parabola', plane: 'xy', w: 31, h: 18, feature: 'extrude', depth: 40, ribs: 0, fill: 'shell', t: 1, open: true }],
    ['Готична арка', { profile: 'arch_gothic', plane: 'xy', w: 15, h: 20, feature: 'flat', fill: 'shell', t: 2 }],
    ['Купол-ланцюгова (обертання)', { profile: 'arch_catenary', w: 31, h: 24, feature: 'revolve', angle: 360, fill: 'shell', t: 1 }],
    ['Вежа-восьмикутник', { profile: 'polygon', plane: 'xz', sides: 8, w: 15, h: 15, feature: 'extrude', depth: 30, fill: 'shell', t: 1, open: false }],
    ['Зірка', { profile: 'star', plane: 'xz', sides: 5, ratio: 0.45, w: 25, h: 25, feature: 'flat', fill: 'solid' }],
  ]);

/* ------------------------------------------------------------------ curves */
const curveOpts = Object.entries(S.CURVES).map(([k, v]) => [k, v.name]);
const C = (...names) => v => names.includes(v.curve);
const panelCurve = genPanel('curve', 'Криві',
  'Криві з товщиною (кругла "кисть"). 2D-криві лежать у площині і можуть бути видавлені на висоту (напр. хвиляста стіна). Позиція — центр першого блоку кривої.',
  [
    { k: 'curve', l: 'Крива', t: 's', w: 3, o: curveOpts },
    { k: 'plane', l: 'Площина', t: 's', w: 3, o: [['xz', 'XZ (горизонтальна)'], ['xy', 'XY (вертикальна, вздовж X)'], ['zy', 'ZY (вертикальна, вздовж Z)']], show: v => S.CURVES[v.curve]?.d2 },
    ...POS_FIELDS,
    { k: 'length', l: 'Довжина', t: 'n', d: 48, show: C('sine', 'parabola', 'catenary', 'func') },
    { k: 'amp', l: 'Амплітуда', t: 'n', d: 4, show: C('sine') }, { k: 'wavelength', l: 'Період', t: 'n', d: 16, show: C('sine') }, { k: 'phase', l: 'Фаза °', t: 'n', d: 0, show: C('sine') },
    { k: 'k', l: 'k (кривизна)', t: 'n', d: 0.03, step: 0.005, show: C('parabola') },
    { k: 'height', l: 'Провисання/висота', t: 'n', d: 10, show: C('catenary') },
    { k: 'radius', l: 'Радіус', t: 'n', d: 6, show: C('spiral', 'helix') }, { k: 'turns', l: 'Обертів', t: 'n', d: 3, show: C('spiral', 'helix') },
    { k: 'growth', l: 'Приріст радіуса за оберт', t: 'n', d: 4, show: C('spiral') }, { k: 'pitch', l: 'Крок (висота оберту)', t: 'n', d: 12, show: C('helix') },
    { k: 'expr', l: 'v = f(u)', t: 'a', w: 3, d: '6*sin(u/5) + 2*sin(u/2)', show: C('func') },
    { k: 'ex', l: 'x(t)', t: 'x', w: 3, d: '10*cos(t)', show: C('parametric') }, { k: 'ey', l: 'y(t)', t: 'x', w: 3, d: '2*t', show: C('parametric') }, { k: 'ez', l: 'z(t)', t: 'x', w: 3, d: '10*sin(t)', show: C('parametric') },
    { k: 't0', l: 't від', t: 'n', d: 0, show: C('parametric') }, { k: 't1', l: 't до', t: 'n', d: 12.566, show: C('parametric') },
    { k: 'points', l: 'Контрольні точки "x,y,z" через ";" (відносно позиції)', t: 'a', w: 3, d: '0,0,0; 10,15,0; 30,15,10; 40,0,10', show: C('bezier') },
    { k: 'thickness', l: 'Товщина (діаметр)', t: 'n', d: 1, step: 1 },
    { k: 'depth', l: 'Видавити на (блоків)', t: 'n', d: 1, step: 1, show: v => S.CURVES[v.curve]?.d2 },
    { k: 'thick', l: 'Без діагональних щілин (для товщини 1)', t: 'c' },
  ],
  v => S.rasterizeCurve(v),
  [
    ['Синусоїдна стіна', { curve: 'sine', plane: 'xz', length: 48, amp: 4, wavelength: 16, thickness: 1, depth: 6, thick: true }],
    ['Гвинтові сходи', { curve: 'helix', radius: 6, pitch: 12, turns: 3, thickness: 2 }],
    ['Ланцюг моста', { curve: 'catenary', plane: 'xy', length: 40, height: 8, thickness: 1, depth: 1, thick: true }],
    ['Спіраль', { curve: 'spiral', plane: 'xz', radius: 2, turns: 4, growth: 4, thickness: 1, depth: 1, thick: true }],
  ]);

/* ------------------------------------------------------------------ ready-made builds */
{
  /** preset blocks turned by the rx / ry / rz quarter turns and moved to the x / y / z corner */
  const placed = v => {
    let bl = presetBlocks(v.preset);
    let box = { min: [0, 0, 0], max: [0, 1, 2].map(k => Math.max(...bl.map(b => b[k]))) };
    ['rx', 'ry', 'rz'].forEach((k, axis) => {
      const n = Math.round((v[k] || 0) / 90); if (!(n % 4)) return;
      const r = O.turnBlocks(bl, box, axis, n); bl = r.placed; box = r.sel;
    });
    return bl.map(([x, y, z, id]) => [x - box.min[0] + v.x, y - box.min[1] + v.y, z - box.min[2] + v.z, id]);
  };
  const p = genPanel('presets', 'Пресети',
    'Готові невеликі будівлі для старту й експериментів. Виберіть картку — з\'явиться перегляд; рухайте його стрілками маніпулятора (W), повертайте кільцями (R), потім «Застосувати». Потім можна розібрати, перефарбувати чи добудувати.',
    [
      { k: 'preset', l: 'Будівля', t: 's', w: 3, o: PRESETS.map(q => [q.id, q.name]) },
      ...POS_FIELDS,
      ...['x', 'y', 'z'].map(a => ({ k: 'r' + a, l: `Поворот ${a.toUpperCase()}° (крок 90)`, t: 'n', d: 0, step: 90 })),
    ],
    v => { const bl = placed(v); const out = new Int32Array(bl.length * 3); bl.forEach((b, i) => { out[i * 3] = b[0]; out[i * 3 + 1] = b[1]; out[i * 3 + 2] = b[2]; }); return out; });
  p.angleStep = 90;
  const cards = el('div', { className: 'preset-cards' });
  for (const q of PRESETS) {
    const c = el('button', { className: 'preset-card', title: q.note });
    c.append(presetThumb(q.id), el('b', { textContent: q.name }), el('small', { textContent: q.note }));
    c.onclick = () => {
      // put it where the camera looks (the point in the middle of the view, on the ground), the camera stays
      const bl = presetBlocks(q.id), size = [0, 2].map(k => Math.max(...bl.map(b => b[k])) + 1);
      const at = view.pickPoint(null, null) || view.controls.target;
      const gy = view.groundY || 0;
      p.form.set({ preset: q.id, x: Math.round(at.x - size[0] / 2), y: gy, z: Math.round(at.z - size[1] / 2), rx: 0, ry: 0, rz: 0 });
      cards.querySelectorAll('.preset-card').forEach(x => x.classList.toggle('on', x === c));
      setPreviewHidden(false);
      msg(`${q.name}: перегляд там, куди дивиться камера — W/R для руху й повороту, Enter — поставити`);
    };
    cards.append(c);
  }
  p.el.children[0].after(cards);
  p.apply = () => {
    const v = p.form.get();
    if (v.mode === 'sub') return O.applyPositions(grid, state.preview.pos, 'sub', blk(), 'Пресет');
    grid.begin(); for (const [x, y, z, id] of placed(v)) grid.set(x, y, z, id); grid.commit('Пресет: ' + (PRESETS.find(q => q.id === v.preset)?.name || ''));
    renderPalette();
  };
  // the presets tab goes first: it is the easiest way in
  $('#tabs').prepend($('#tabs [data-tab=presets]'));
}

/* ------------------------------------------------------------------ selection ops */
{
  const p = addPanel('select', 'Виділення');
  p.el.innerHTML = `
    <div class="note">Інструмент <b>Виділення (S)</b>: два кліки в сцені. Або введіть координати вручну.</div>
    <div class="row">Від <input type="number" id="s0x"><input type="number" id="s0y"><input type="number" id="s0z"></div>
    <div class="row">До&nbsp; <input type="number" id="s1x"><input type="number" id="s1y"><input type="number" id="s1z"></div>
    <div class="btns"><button id="selAll" data-icon="selectAll">Усе</button><button id="selNone" data-icon="close">Скинути (Esc)</button><button id="selInvertMask" data-icon="select">Лише блоки в рамці</button></div>
    <div id="selNudge"></div>
    <h4>Заповнення</h4>
    <div class="btns">
      <button id="opFill" data-icon="fill">Заповнити</button><button id="opClear" class="danger" data-icon="trash">Видалити (Del)</button>
      <button id="opReplace" data-icon="replace">Замінити всі на поточний</button>
      <button id="opWalls" data-icon="walls">Стіни</button><button id="opFrame" data-icon="edges">Каркас (ребра)</button><button id="opShellBox" data-icon="box">Коробка</button>
    </div>
    <div class="row">Порожнина, товщина <input type="number" id="hollowT" value="1"><label><input type="checkbox" id="hollowThick"> щільна</label><button id="opHollow" data-icon="hollow">Зробити порожнистим</button></div>
    <h4>Буфер</h4>
    <div class="btns"><button id="opCopy" data-icon="copy">Копіювати (Ctrl+C)</button><button id="opCut" data-icon="cut">Вирізати (Ctrl+X)</button><button id="opPaste" data-icon="paste">Вставити в мін. кут виділення (Ctrl+V)</button></div>
    <h4>Перетворення</h4>
    <div class="row">Зсув <input type="number" id="mvx" value="0"><input type="number" id="mvy" value="0"><input type="number" id="mvz" value="0"><label><input type="checkbox" id="mvCopy"> копія</label><button id="opMove" data-icon="move">Перемістити</button></div>
    <div class="row">Поворот навколо <select id="rotAxis"><option value="1">Y</option><option value="0">X</option><option value="2">Z</option></select>
      <select id="rotTimes"><option value="1">90°</option><option value="2">180°</option><option value="3">270°</option></select><button id="opRotate" data-icon="rotate">Повернути</button></div>
    <div class="row">Дзеркало по <select id="mirAxis"><option value="0">X</option><option value="2">Z</option><option value="1">Y</option></select>
      <select id="mirMode"><option value="inplace">на місці</option><option value="copy">копія поруч</option><option value="copyShared">копія зі спільним рядом (непарна симетрія)</option></select><button id="opMirror" data-icon="mirror">Віддзеркалити</button></div>
    <div class="row">Масштаб × <input type="number" id="scaleK" value="2" min="1"><button id="opScale" data-icon="scale">Збільшити</button></div>
    <h4>Масиви (Pattern)</h4>
    <div class="row">Лінійний: к-сть <input type="number" id="lpN" value="4"> крок <input type="number" id="lpx" value="0"><input type="number" id="lpy" value="0"><input type="number" id="lpz" value="8"><button id="opLinear" data-icon="linear">Створити</button></div>
    <div class="row">Круговий (вісь Y): к-сть <input type="number" id="cpN" value="6"> кут <input type="number" id="cpA" value="360"><br>центр X <input type="number" id="cpX" value="0" step="0.5"> Z <input type="number" id="cpZ" value="0" step="0.5"><button id="cpCenter" data-icon="fit">центр виділення</button><button id="opCircular" data-icon="circular">Створити</button></div>
    <div class="info" id="selInfo">Немає виділення</div>`;
  const ids = ['s0x', 's0y', 's0z', 's1x', 's1y', 's1z'];
  ids.forEach(id => $('#' + id).addEventListener('change', () => {
    const v = ids.map(i => parseInt($('#' + i).value, 10));
    if (v.some(isNaN)) return;
    setSel(O.normBox(v.slice(0, 3), v.slice(3)));
  }));
  const need = fn => () => { if (!state.sel) return msg('Спочатку виділіть область (S)', true); guard(fn); };
  const num = id => parseFloat($('#' + id).value) || 0;
  $('#selAll').onclick = () => { const b = grid.bounds(); if (b) setSel(b); };
  $('#selNone').onclick = () => setSel(null);
  $('#selInvertMask').onclick = need(() => setSel(O.maskSelection(O.blocksIn(grid, state.sel.mask ? { min: state.sel.min, max: state.sel.max } : state.sel))));
  $('#selNudge').append(nudgePad((ax, d) => moveSel(ax, d), 'Рух виділеного'));
  $('#opFill').onclick = need(() => O.fillBox(grid, state.sel, blk()));
  $('#opClear').onclick = need(() => O.clearBox(grid, state.sel));
  $('#opReplace').onclick = need(() => O.replaceInBox(grid, state.sel, null, blk()));
  $('#opWalls').onclick = need(() => O.boxOutline(grid, state.sel, blk(), 'walls'));
  $('#opFrame').onclick = need(() => O.boxOutline(grid, state.sel, blk(), 'frame'));
  $('#opShellBox').onclick = need(() => O.boxOutline(grid, state.sel, blk(), 'box'));
  $('#opHollow').onclick = need(() => O.hollow(grid, state.sel, Math.max(1, num('hollowT')), $('#hollowThick').checked));
  $('#opCopy').onclick = need(copySel);
  $('#opCut').onclick = need(() => { copySel(); O.clearBox(grid, state.sel, 'Вирізати'); });
  $('#opPaste').onclick = () => pasteAt(state.sel ? state.sel.min : [0, 0, 0]);
  $('#opMove').onclick = need(() => {
    const v = [num('mvx'), num('mvy'), num('mvz')].map(Math.round);
    if ($('#mvCopy').checked) return setSel(O.moveBox(grid, state.sel, v, true));
    floatOp((blocks, sel) => ({ placed: blocks.map(([x, y, z, id]) => [x + v[0], y + v[1], z + v[2], id]), sel: O.shiftSel(sel, v) }), 'Перемістити');
  });
  $('#opRotate').onclick = need(() => { const ax = +$('#rotAxis').value, t = +$('#rotTimes').value; turnSel(ax, ax === 2 ? t : -t); });
  $('#opMirror').onclick = need(() => setSel(O.mirrorBox(grid, solidSel(), +$('#mirAxis').value, $('#mirMode').value)));
  $('#opScale').onclick = need(() => setSel(O.scaleBox(grid, solidSel(), num('scaleK'))));
  $('#opLinear').onclick = need(() => O.linearPattern(grid, solidSel(), Math.max(1, num('lpN') | 0), [num('lpx'), num('lpy'), num('lpz')].map(Math.round)));
  $('#cpCenter').onclick = need(() => { $('#cpX').value = (state.sel.min[0] + state.sel.max[0] + 1) / 2; $('#cpZ').value = (state.sel.min[2] + state.sel.max[2] + 1) / 2; });
  $('#opCircular').onclick = need(() => O.circularPattern(grid, solidSel(), Math.max(1, num('cpN') | 0), num('cpX'), num('cpZ'), num('cpA') || 360));
}
/** arrows: move the selection (move/select tool) or else the shape preview of the open tab */
function nudgeAny(axis, d) {
  if ((state.tool === 'move' || state.tool === 'select' || !panels[state.tab]?.gen) && state.sel) moveSel(axis, d);
  else if (!nudgePreview(axis, d) && state.sel) moveSel(axis, d);
}
function moveSel(axis, d) {
  if (!state.sel || !d) return;
  const v = [0, 0, 0]; v[axis] = d;
  return floatOp((blocks, sel) => ({ placed: blocks.map(([x, y, z, id]) => [x + v[0], y + v[1], z + v[2], id]), sel: O.shiftSel(sel, v) }), 'Перемістити');
}
/** grow or shrink a box selection by d blocks on one face (side +1 = the max face, −1 = the min face).
    Only the frame changes; blocks stay where they are. It never gets thinner than one block. */
function resizeSel(axis, side, d) {
  const s = state.sel; if (!s || s.mask || s.parts || !d) return;
  const min = s.min.slice(), max = s.max.slice();
  if (side > 0) max[axis] = Math.max(min[axis], max[axis] + d); else min[axis] = Math.min(max[axis], min[axis] + d);
  if (min[axis] !== s.min[axis] || max[axis] !== s.max[axis]) setSel({ min, max });
}
/** quarter turns of the selection about its centre (right-handed, n × 90°) */
function turnSel(axis, n) {
  if (!state.sel || !(n % 4)) return;
  return floatOp((blocks, sel) => O.turnBlocks(blocks, sel.parts ? O.maskSelection(blocks) || sel : sel, axis, n), 'Поворот');
}

/* ------------------------------------------------------------------ floating selection
   Moving or turning a selection does not destroy what it passes over: the blocks that were under
   it come back when it moves on. It lands for good once anything else changes the model
   (or the selection changes). Undo / redo step through the moves. */
let float = null;
function floatValid() { return float && float.sel === state.sel && float.version === grid.version; }
function floatOp(compute, label) {
  if (!floatValid()) {
    const blocks = O.blocksIn(grid, state.sel);
    float = { under: new Map(blocks.map(b => [key(b[0], b[1], b[2]), null])), placed: blocks, sel: state.sel, entry: null, hist: [], redo: [] };
  }
  const f = float;
  const r = compute(f.placed, f.sel); if (!r) return false;
  const top = grid.undoStack.at(-1);
  grid.begin();
  for (const [k, id] of f.under) { const [x, y, z] = unkey(k); grid.set(x, y, z, id); }   // give back what was underneath
  const under = new Map();
  for (const b of r.placed) { const k = key(b[0], b[1], b[2]); if (!under.has(k)) under.set(k, grid.get(b[0], b[1], b[2])); }
  for (const b of r.placed) grid.set(b[0], b[1], b[2], b[3]);
  grid.commit(label);
  const made = grid.undoStack.at(-1) !== top;
  if (made) { f.hist.push({ under: f.under, placed: f.placed, sel: f.sel, entry: f.entry }); f.redo = []; f.entry = grid.undoStack.at(-1); }
  f.under = under; f.placed = r.placed;
  setSel(r.sel); f.sel = r.sel; f.version = grid.version;
  return made;
}
function undo() {
  const ok = floatValid() && f_top(grid.undoStack) === float.entry && float.hist.length;
  const cur = ok && { under: float.under, placed: float.placed, sel: float.sel, entry: float.entry };
  if (!grid.undo()) return;
  if (!ok) return;
  float.redo.push(cur); Object.assign(float, float.hist.pop());
  setSel(float.sel); float.version = grid.version;
}
function redo() {
  const ok = floatValid() && float.redo.length && f_top(grid.redoStack) === float.redo.at(-1).entry;
  const cur = ok && { under: float.under, placed: float.placed, sel: float.sel, entry: float.entry };
  if (!grid.redo()) return;
  if (!ok) return;
  float.hist.push(cur); Object.assign(float, float.redo.pop());
  setSel(float.sel); float.version = grid.version;
}
const f_top = a => a[a.length - 1];
/** several areas -> one block-mask figure (for rotate / mirror / scale / patterns) */
function solidSel() { return state.sel.parts ? O.maskSelection(O.blocksIn(grid, state.sel)) : state.sel; }
function copySel() { state.clip = O.copyBox(grid, state.sel); msg(`Скопійовано ${state.clip.blocks.length} блоків`); }
function pasteAt(at) { if (!state.clip) return msg('Буфер порожній', true); setSel(O.paste(grid, state.clip, at)); }

function setSel(box) {
  state.sel = box; view.setSelection(box);
  if (state.tab === 'fill') panels.fill?.drawPreview?.();
  const ids = ['s0x', 's0y', 's0z', 's1x', 's1y', 's1z'];
  ids.forEach((id, i) => { $('#' + id).value = box ? (i < 3 ? box.min[i] : box.max[i - 3]) : ''; });
  $('#selInfo').innerHTML = box ? (box.mask ? `Виділена фігура: <b>${box.mask.size}</b> блоків, габарит <b>${O.boxSize(box).join(' × ')}</b>` : (box.parts ? `Областей: <b>${box.parts.length}</b>, блоків у них: <b>${O.blocksIn(grid, box).length}</b>` : `Розмір <b>${O.boxSize(box).join(' × ')}</b>, блоків всередині: <b>${grid.list(box).length}</b>`)) : 'Немає виділення';
  updateStatus();
}

/* ------------------------------------------------------------------ import (CAD / schematics) */
{
  const p = addPanel('import', 'Імпорт');
  p.el.append(el('div', { className: 'note' }, `
    <b>З Fusion 360:</b> тіло → ПКМ → <i>Save as Mesh</i> (STL/OBJ) — модель вокселізується в блоки.
    Ескіз → ПКМ → <i>Save as DXF</i> — контур растеризується на площину (з видавлюванням).<br>
    <b>Схематики:</b> .nbt (Create/ванільні), .schem (WorldEdit), .litematic.`));
  const fileBtn = el('button', { className: 'primary', textContent: 'Вибрати файл…' }); fileBtn.dataset.icon = 'open';
  fileBtn.onclick = () => openFile(['.stl', '.obj', '.dxf', '.nbt', '.schem', '.litematic']);
  p.el.append(el('div', { className: 'btns' }), fileBtn);
  p.fileInfo = el('div', { className: 'info' }, 'Файл не вибрано');
  p.el.append(p.fileInfo);
  const K = (...k) => () => k.includes(state.importData?.kind);
  p.form = buildForm([
    ...POS_FIELDS,
    { k: 'fit', l: 'Найбільший розмір у блоках (0 = за масштабом)', t: 'n', d: 48, step: 1, w: 3, show: K('mesh', 'dxf') },
    { k: 'scale', l: 'Блоків на одиницю моделі (мм → 0.001 = 1 блок/м)', t: 'n', d: 1, w: 3, show: v => K('mesh', 'dxf')() && !v.fit },
    { k: 'zUp', l: 'Модель Z-вгору (Fusion за замовчуванням)', t: 'c', d: true, show: K('mesh') },
    { k: 'solid', l: 'Суцільне заповнення (інакше лише поверхня)', t: 'c', show: K('mesh') },
    { k: 'plane', l: 'Площина', t: 's', w: 3, o: [['xz', 'XZ (план)'], ['xy', 'XY (фасад)'], ['zy', 'ZY']], show: K('dxf') },
    { k: 'dfill', l: 'Заповнити замкнені контури', t: 'c', show: K('dxf') },
    { k: 'depth', l: 'Видавити на', t: 'n', d: 1, step: 1, show: K('dxf') },
    { ...MODE_FIELD, show: K('mesh', 'dxf') },
  ], () => schedulePreview());
  p.el.append(p.form.el);
  p.info = el('div', { className: 'info' }, '—');
  const btns = el('div', { className: 'btns' });
  const ap = el('button', { className: 'primary', textContent: 'Застосувати (Enter)' }); ap.onclick = applyPreview; ap.dataset.icon = 'check';
  const pk = el('button', { textContent: 'Позиція з кліку (O)' }); pk.onclick = () => setTool('point'); pk.dataset.icon = 'point';
  btns.append(ap, pk); p.el.append(btns, p.info);
  p.gen = v => {
    const d = state.importData; if (!d) return new Int32Array(0);
    const org = [v.x, v.y, v.z];
    if (d.kind === 'blocks') {
      const out = new Int32Array(d.blocks.length * 3);
      d.blocks.forEach(([x, y, z], i) => { out[i * 3] = x + org[0]; out[i * 3 + 1] = y + org[1]; out[i * 3 + 2] = z + org[2]; });
      return out;
    }
    if (d.kind === 'mesh') return voxelizeMesh(d.tris, { fit: v.fit, scale: v.scale, zUp: v.zUp, solid: v.solid, origin: org }).positions;
    if (d.kind === 'dxf') return rasterizeDXF(d.polys, { fit: v.fit, scale: v.scale, fill: v.dfill, plane: v.plane, origin: org, depth: v.depth }).positions;
  };
  p.apply = () => {
    const d = state.importData; if (!d || !state.preview) return msg('Спочатку виберіть файл', true);
    const v = p.form.get();
    if (d.kind === 'blocks') {
      grid.begin(); for (const [x, y, z, id] of d.blocks) grid.set(x + v.x, y + v.y, z + v.z, id); grid.commit('Імпорт схематики');
      renderPalette();
    } else O.applyPositions(grid, state.preview.pos, v.mode, blk(), 'Імпорт ' + d.name);
    msg('Імпортовано: ' + d.name);
  };
}

/* ------------------------------------------------------------------ fill & patterns */
let fillForm, patForm;
function fillOpts() { return fillForm.get(); }
/** draw a pattern into a canvas: c = centre block, y0 = the layer for top-down maps, k = blocks per pixel */
function paintPattern(cv, v, c, y0, k = 1) {
  const N = cv.width, f = makePattern({ ...v, axis: +v.axis }, null), ctx = cv.getContext('2d'), img = ctx.createImageData(N, N), cache = new Map();
  const rgb = id => { if (!cache.has(id)) { ctx.fillStyle = id ? blockColor(id) : '#000'; ctx.fillRect(0, 0, 1, 1); cache.set(id, ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)); } return cache.get(id); };
  // a height gradient changes only with Y, so it is drawn from the side
  const pl = v.type === 'height' ? v.plane : v.type === 'gradient' ? 'xy' : 'xz', h = N / 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = Math.round((i - h) * k), w = Math.round((j - h) * k);
    const [x, y, z] = pl === 'xy' ? [c[0] + u, c[1] - w, c[2]] : pl === 'zy' ? [c[0], c[1] - w, c[2] + u] : [c[0] + u, y0, c[2] + w];
    const col = rgb(typeof f === 'function' ? f(x, y, z) : f), o = (j * N + i) * 4;
    img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
/* saved patterns ("My patterns") and the ones used lately, kept in this browser (localStorage) */
const PAT_SAVED = 'schematica.patterns', PAT_RECENT = 'schematica.patternRecent', PAT_RECENT_MAX = 8;
const readList = k => { try { const a = JSON.parse(localStorage.getItem(k)); return Array.isArray(a) ? a.filter(x => x && x.v && typeof x.v === 'object') : []; } catch { return []; } };
const writeList = (k, a) => { try { localStorage.setItem(k, JSON.stringify(a)); } catch { msg('Не вдалося зберегти в браузері (сховище переповнене?)', true); } };
/** pattern settings without the on/off switch: what makes two patterns "the same" */
const patSpec = v => { const { use, ...rest } = v; return rest; };
const patKey = v => JSON.stringify(patSpec(v));
let recentKey = null;
/** called whenever an operation takes blocks from the pattern: remembers it in "Recent" */
function notePatternUse() {
  const v = state.pattern; if (!v || v.type === 'single') return;
  const k = patKey(v); if (k === recentKey) return;
  recentKey = k;
  const list = readList(PAT_RECENT).filter(x => patKey(x.v) !== k);
  list.unshift({ v: patSpec(v), t: Date.now() });
  writeList(PAT_RECENT, list.slice(0, PAT_RECENT_MAX));
  panels.fill?.renderLibrary?.();
}
{
  const p = addPanel('fill', 'Заповнення');
  p.el.append(el('h4', { textContent: 'Розумна заливка по контуру' }), el('div', { className: 'note' },
    'Заливає простір, <b>замкнений існуючими блоками</b>, будь-якої форми (еліпс, арка, купол). ' +
    '"Зрізи" — кожен шар окремо: напр. для ребер ангара вздовж Z оберіть <b>Z</b>, і кожне ребро заллється по своєму контуру. ' +
    '"Основа закрита" — низ області вважається стіною, тому арка/купол на землі теж заливається. Працює в межах виділення (або всієї моделі).'));
  fillForm = buildForm([
    { k: 'axis', l: 'Режим', t: 's', w: 3, o: [['z', 'Зрізи ⟂ Z (контури в площині XY)'], ['x', 'Зрізи ⟂ X (контури в площині ZY)'], ['y', 'Зрізи ⟂ Y (горизонтальні контури)'], ['3d', '3D — замкнені об\'єми']] },
    { k: 'floor', l: 'Основа закрита (низ області = стіна)', t: 'c', d: true },
    { k: 'plane', l: 'Площина для інструмента Заливка (G)', t: 's', w: 3, o: [['auto', 'Авто — горизонтальний шар у місці кліку (крізь дірку)'], ['xz', 'XZ (горизонтальна, від грані)'], ['xy', 'XY'], ['zy', 'ZY'], ['3d', '3D']] },
  ]);
  p.el.append(fillForm.el);
  const b1 = el('div', { className: 'btns' });
  const go = el('button', { className: 'primary', textContent: 'Залити замкнені області' }); go.dataset.icon = 'fill';
  go.onclick = () => guard(() => {
    const f = fillOpts();
    const box = state.sel ? (state.sel.parts ? state.sel : { min: state.sel.min, max: state.sel.max }) : grid.bounds();
    if (!box) return msg('Немає блоків', true);
    const n = O.fillEnclosed(grid, box, f.axis, f.floor, blk());
    msg(n ? `Залито ${n} блоків` : 'Не знайдено замкнених областей — перевірте режим/виділення', !n);
  });
  const tool = el('button', { textContent: 'Інструмент Заливка (G)' }); tool.onclick = () => setTool('fill'); tool.dataset.icon = 'fill';
  b1.append(go, tool); p.el.append(b1);

  p.el.append(el('h4', { textContent: 'Візерунок блоків' }), el('div', { className: 'note' },
    'Коли увімкнено, <b>усі</b> операції (ставити, фігури, заливка, заповнення, стіни…) беруть блоки з візерунку. Список: один блок на рядок, число після нього — вага.'));
  patForm = buildForm([
    { k: 'use', l: 'Використовувати візерунок для всіх операцій', t: 'c' },
    { k: 'type', l: 'Тип', t: 's', w: 3, o: Object.entries(PATTERNS) },
    { k: 'list', l: 'Блоки (id вага)', t: 'a', w: 3, d: 'stone_bricks 60\ncracked_stone_bricks 25\nmossy_stone_bricks 15' },
    { k: 'axis', l: 'Вісь смуг', t: 's', o: [[0, 'X'], [1, 'Y'], [2, 'Z']], show: v => v.type === 'stripes' },
    { k: 'period', l: 'Ширина смуги', t: 'n', d: 1, step: 1, show: v => v.type === 'stripes' },
    { k: 'y0', l: 'Від Y', t: 'n', d: 0, step: 1, show: v => v.type === 'gradient' },
    { k: 'y1', l: 'До Y', t: 'n', d: 20, step: 1, show: v => v.type === 'gradient' },
    { k: 'dir', l: 'Напрям градієнта', t: 's', w: 3, o: Object.entries(BLEND_DIRS), show: v => v.type === 'blend' },
    { k: 'a0', l: 'Від', t: 'n', d: 0, step: 1, show: v => v.type === 'blend' && v.dir !== 'radial' },
    { k: 'a1', l: 'До', t: 'n', d: 20, step: 1, show: v => v.type === 'blend' && v.dir !== 'radial' },
    { k: 'cx', l: 'Центр X', t: 'n', d: 0, step: 1, show: v => v.type === 'blend' && v.dir === 'radial' },
    { k: 'cz', l: 'Центр Z', t: 'n', d: 0, step: 1, show: v => v.type === 'blend' && v.dir === 'radial' },
    { k: 'r', l: 'Радіус', t: 'n', d: 10, step: 1, show: v => v.type === 'blend' && v.dir === 'radial' },
    { k: 'noise', l: 'Сила шуму (хвилястість меж)', t: 'n', d: 0.3, step: 0.05, show: v => v.type === 'blend' },
    { k: 'nscale', l: 'Розмір плям шуму', t: 'n', d: 5, step: 1, show: v => v.type === 'blend' },
    { k: 'plane', l: 'Площина мапи', t: 's', w: 3, o: Object.entries(HEIGHT_PLANES), show: v => v.type === 'height' },
    { k: 'hscale', l: 'Розмір плям', t: 'n', d: 14, step: 1, show: v => v.type === 'height' },
    { k: 'octaves', l: 'Деталізація (октави 1–6)', t: 'n', d: 3, step: 1, show: v => v.type === 'height' },
    { k: 'rough', l: 'Шорсткість країв', t: 'n', d: 0.5, step: 0.05, show: v => v.type === 'height' },
    { k: 'contrast', l: 'Контраст (більше = більші чисті плями)', t: 'n', d: 1, step: 0.1, show: v => v.type === 'height' },
    { k: 'bias', l: 'Зсув (− = більше нижніх, + = верхніх)', t: 'n', d: 0, step: 0.1, show: v => v.type === 'height' },
    { k: 'dither', l: 'Розмиття переходу', t: 'n', d: 0.6, step: 0.1, show: v => v.type === 'gradient' || v.type === 'blend' || v.type === 'height' },
    { k: 'seed', l: 'Seed', t: 'n', d: 1, step: 1, show: v => v.type === 'mix' || v.type === 'gradient' || v.type === 'blend' || v.type === 'height' },
  ], () => syncPattern());
  p.el.append(el('div', { className: 'note' }, 'Для <b>градієнта з шумом</b>: кожен рядок — одна смуга градієнта, а в рядку можна змішати кілька блоків через <code>|</code>, напр. <code>gravel 2 | cobblestone 1</code>. Шум робить межі смуг хвилястими, розмиття — перемішує сусідні смуги.'));
  p.el.append(el('div', { className: 'note' }, 'Для <b>мапи висот</b>: блоки від найнижчого («найважчого») до найвищого («найлегшого»), по одному рівню на рядок (так само можна мікс через <code>|</code>). Крайні рівні утворюють плями, середні — плавні кільця-переходи між ними. Мапа прив’язана до світу, тож кілька виділень чи заливок стикуються без швів.'));
  p.el.append(patForm.el);
  // top-down preview of the pattern around the selection / model, so the map can be tuned before applying
  const pv = el('canvas', { className: 'patPreview', width: 128, height: 128, title: 'Попередній перегляд візерунку (128 × 128 блоків довкола виділення)' });
  p.el.append(pv);
  p.drawPreview = () => {
    const v = patForm.get(), show = v.type !== 'single';
    pv.hidden = !show; if (!show) return;
    const b = state.sel || grid.bounds() || { min: [0, 0, 0], max: [0, 0, 0] };
    paintPattern(pv, v, b.min.map((m, i) => Math.round((m + b.max[i]) / 2)), b.min[1]);
  };
  const b2 = el('div', { className: 'btns' });
  const add = el('button', { textContent: 'Поточний блок у список' }); add.dataset.icon = 'plus';
  add.onclick = () => { const v = patForm.get(); patForm.set({ list: (v.list.trim() ? v.list.trim() + '\n' : '') + state.block.replace('minecraft:', '') + ' 10' }); syncPattern(); };
  const yAuto = el('button', { textContent: 'Діапазон з виділення/моделі' }); yAuto.dataset.icon = 'ruler';
  yAuto.onclick = () => {
    const b = state.sel || grid.bounds(); if (!b) return;
    const v = patForm.get(), ax = { x: 0, acrossX: 0, y: 1, z: 2, acrossZ: 2 }[v.dir] ?? 0;
    patForm.set({ y0: b.min[1], y1: b.max[1], a0: b.min[ax], a1: b.max[ax],
      cx: Math.round((b.min[0] + b.max[0]) / 2), cz: Math.round((b.min[2] + b.max[2]) / 2), r: Math.ceil(Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) / 2) + 1 });
    syncPattern();
  };
  const road = el('button', { textContent: 'Приклад: дорога' }); road.dataset.icon = 'sketch';
  road.onclick = () => {
    patForm.set({ use: true, type: 'blend', dir: 'acrossX', noise: 0.3, nscale: 4, dither: 0.6,
      list: 'dirt_path 6 | coarse_dirt 1\ncoarse_dirt 3 | gravel 2 | dirt_path 1\ngravel 3 | cobblestone 1 | andesite 1\ngrass_block 5 | moss_block 1 | coarse_dirt 1' });
    yAuto.onclick(); syncPattern();
    msg('Візерунок «дорога» увімкнено: виділіть смугу або намалюйте Рамкою / Заливкою — середина буде стежкою, краї — гравієм і травою');
  };
  const spots = el('button', { textContent: 'Приклад: плями' }); spots.dataset.icon = 'sketch';
  spots.onclick = () => {
    patForm.set({ use: true, type: 'height', plane: 'xz', hscale: 20, octaves: 2, rough: 0.35, contrast: 1, bias: 0, dither: 0.4,
      list: 'stone\nandesite | stone 1\ngravel\ncoarse_dirt | gravel 1\ngrass_block\nmoss_block | grass_block 1' });
    syncPattern();
    msg('Візерунок «плями» увімкнено: залийте виділення чи намалюйте Рамкою — камінь, гравій і трава розкладуться плямами з переходами');
  };
  const reseed = el('button', { textContent: 'Інший seed' }); reseed.dataset.icon = 'rotate';
  reseed.onclick = () => { patForm.set({ seed: (patForm.get().seed | 0) + 1 }); syncPattern(); };
  b2.append(add, yAuto, road, spots, reseed); p.el.append(b2);

  // ---- my patterns / recent: pick one again instead of setting everything up anew
  p.el.append(el('h4', { textContent: 'Мої візерунки' }), el('div', { className: 'note' },
    'Збережені налаштування візерунку (тип, блоки, шум, seed…). Клік по картці — завантажити й увімкнути. Зберігаються лише в цьому браузері; щоб перенести на інший комп\'ютер — «Експорт» і «Імпорт».'));
  const b4 = el('div', { className: 'btns' });
  const saveBtn = el('button', { className: 'primary', textContent: 'Зберегти поточний…' }); saveBtn.dataset.icon = 'save';
  const expBtn = el('button', { textContent: 'Експорт' }); expBtn.dataset.icon = 'download';
  const impBtn = el('button', { textContent: 'Імпорт…' }); impBtn.dataset.icon = 'upload';
  b4.append(saveBtn, expBtn, impBtn); p.el.append(b4);
  const savedBox = el('div', { className: 'pat-cards' }), recentHead = el('h5', { textContent: 'Нещодавні' }), recentBox = el('div', { className: 'pat-cards' });
  p.el.append(savedBox, recentHead, recentBox);
  const loadPat = v => { patForm.set({ ...v, use: true }); syncPattern(); msg('Візерунок завантажено й увімкнено'); };
  const firstBlock = v => (v.list || '').trim().split(/[\n|]/)[0].trim().split(/\s+/)[0].replace('minecraft:', '');
  const savePat = v => {
    const name = prompt(tr('Назва візерунка:'), firstBlock(v));
    if (name === null) return;
    const nm = name.trim().slice(0, 80) || tr(PATTERNS[v.type] || v.type);
    writeList(PAT_SAVED, [{ name: nm, v: patSpec(v), t: Date.now() }, ...readList(PAT_SAVED).filter(x => x.name !== nm)]);
    p.renderLibrary(); msg('Візерунок збережено: ' + nm);
  };
  /** a card with a small picture of the pattern; the corner button saves (recent) or deletes (saved) */
  const card = (item, saved) => {
    const v = item.v, c = el('button', { className: 'pat-card', title: 'Завантажити цей візерунок' });
    const cv = el('canvas', { width: 48, height: 48 });
    const a = Math.round(((+v.a0 || 0) + (+v.a1 || 0)) / 2);
    const mid = v.type === 'blend' ? (v.dir === 'radial' ? [+v.cx || 0, 0, +v.cz || 0] : [a, a, a]) : v.type === 'gradient' ? [0, Math.round(((+v.y0 || 0) + (+v.y1 || 0)) / 2), 0] : [0, 0, 0];
    const span = v.type === 'gradient' ? Math.abs((+v.y1 || 0) - (+v.y0 || 0)) : v.type === 'blend' ? (v.dir === 'radial' ? 2 * (+v.r || 10) : Math.abs((+v.a1 || 0) - (+v.a0 || 0))) : v.type === 'height' ? 3 * (+v.hscale || 14) : 48;
    guard(() => paintPattern(cv, v, mid, mid[1], Math.max(0.25, Math.min(4, (span + 4) / 44))));
    c.append(cv, el('span', { className: 'nm', textContent: saved ? item.name : (firstBlock(v) || '—') }), el('small', { textContent: PATTERNS[v.type] || v.type }));
    c.onclick = () => loadPat(v);
    const act = el('span', { className: 'pat-act', title: saved ? 'Видалити' : 'Зберегти в «Мої візерунки»', innerHTML: icon(saved ? 'trash' : 'save') });
    act.onclick = e => {
      e.stopPropagation();
      if (!saved) return savePat(v);
      if (!confirm(tr('Видалити візерунок?') + ' ' + item.name)) return;
      writeList(PAT_SAVED, readList(PAT_SAVED).filter(x => !(x.name === item.name && x.t === item.t))); p.renderLibrary();
    };
    c.append(act);
    return c;
  };
  p.renderLibrary = () => {
    const saved = readList(PAT_SAVED), recent = readList(PAT_RECENT);
    savedBox.innerHTML = ''; recentBox.innerHTML = '';
    if (!saved.length) savedBox.append(el('div', { className: 'note', textContent: 'Поки порожньо. Налаштуйте візерунок і натисніть «Зберегти поточний…».' }));
    saved.forEach(x => savedBox.append(card(x, true)));
    recentHead.hidden = !recent.length;
    recent.forEach(x => recentBox.append(card(x, false)));
  };
  saveBtn.onclick = () => { const v = patForm.get(); if (v.type === 'single') return msg('Виберіть тип візерунку (не «Один блок»)', true); savePat(v); };
  expBtn.onclick = () => {
    const saved = readList(PAT_SAVED); if (!saved.length) return msg('Немає збережених візерунків', true);
    download(JSON.stringify({ schematicaPatterns: 1, items: saved }, null, 1), 'schematica-patterns.json', 'application/json');
  };
  impBtn.onclick = () => {
    const inp = el('input', { type: 'file', accept: '.json' });
    inp.onchange = () => guardA(async () => {
      const f = inp.files[0]; if (!f) return;
      const data = JSON.parse(await f.text());
      const items = (Array.isArray(data?.items) ? data.items : [])
        .filter(x => x && typeof x.name === 'string' && x.v && typeof x.v === 'object' && Object.hasOwn(PATTERNS, x.v.type))
        .map(x => ({ name: x.name.slice(0, 80), v: patSpec(x.v), t: +x.t || Date.now() }));
      if (!items.length) return msg('У файлі немає візерунків Schematica', true);
      const names = new Set(items.map(x => x.name));
      writeList(PAT_SAVED, [...items, ...readList(PAT_SAVED).filter(x => !names.has(x.name))]); p.renderLibrary();
      msg(`Імпортовано візерунків: ${items.length}`);
    });
    inp.click();
  };
  p.renderLibrary();

  p.el.append(el('h4', { textContent: 'Перефарбування (у виділенні або всій моделі)' }));
  const b3 = el('div', { className: 'btns' });
  const scope = () => state.sel || grid.bounds();
  const rAll = el('button', { textContent: 'Перефарбувати все' }); rAll.dataset.icon = 'paint'; rAll.onclick = () => guard(() => { const b = scope(); if (b) O.replaceInBox(grid, b, null, blk()); });
  const rSurf = el('button', { textContent: 'Лише поверхню' }); rSurf.dataset.icon = 'box'; rSurf.onclick = () => guard(() => { const b = scope(); if (b) O.replaceInBox(grid, b, null, blk(), true); });
  b3.append(rAll, rSurf); p.el.append(b3);
  const row = el('div', { className: 'row' }, 'Замінити тип ');
  const from = el('input', { placeholder: 'minecraft:stone', spellcheck: false }); from.setAttribute('list', 'paletteList'); from.style.flex = '1';
  const dl = el('datalist', { id: 'paletteList' });
  const rep = el('button', { textContent: 'На поточний' }); rep.dataset.icon = 'replace';
  rep.onclick = () => guard(() => { const b = scope(); if (b && from.value.trim()) O.replaceInBox(grid, b, normalizeId(from.value), blk()); });
  row.append(from, rep, dl); p.el.append(row, el('div', { className: 'note' }, 'Підказка: піпеткою (I) виберіть блок, який хочете замінити, скопіюйте його id сюди, потім виберіть новий блок.'));
  p.refreshList = () => { dl.innerHTML = grid.palette.map(id => `<option value="${id}">`).join(''); };
}
function syncPattern() {
  const v = patForm.get();
  state.usePattern = v.use; state.pattern = { ...v, axis: +v.axis };
  $('#curBlock').classList.toggle('pattern', state.usePattern);
  panels.fill?.drawPreview?.();
  if (state.preview) refreshPreview();
}
syncPattern();

/* ------------------------------------------------------------------ view / info */
{
  const p = addPanel('view', 'Вигляд');
  p.el.innerHTML = `
    <h4>Пошарово (для будівництва в грі)</h4>
    <div class="row"><label><input type="checkbox" id="sliceOn"> обмежити висоту</label><label><input type="checkbox" id="sliceOnly"> лише один шар</label></div>
    <div class="row">Y = <input type="number" id="sliceY" value="0"> <button id="sliceDn" data-icon="chevronDown" title="Шар нижче"></button><button id="sliceUp" data-icon="chevronUp" title="Шар вище"></button></div>
    <input type="range" id="sliceRange" min="-64" max="320" value="0" style="width:100%">
    <div class="note">У режимі "лише один шар" клік по сітці ставить блоки на цей шар.</div>
    <h4>Текстур-пак</h4>
    <div class="note">Завантажте ресурс-пак Minecraft (<b>.zip</b>) — блоки отримають його текстури, а текстури з паку, яких немає в списку, з'являться в палітрі як нові блоки. Підходить і <b>.jar</b> моду (напр. Create) або клієнта Minecraft (<code>versions/1.21.1/1.21.1.jar</code>) — для ванільних текстур. Паки зберігаються в браузері; пізніший перекриває попередній.</div>
    <div class="btns"><button id="packAdd" class="primary" data-icon="pack">Завантажити пак…</button><label class="row" style="margin:0"><input type="checkbox" id="packOn"> показувати текстури</label></div>
    <label class="row" style="margin:4px 0"><input type="checkbox" id="procOn"> вбудовані намальовані текстури (коли пак не завантажено)</label>
    <div id="packList"></div>
    <h4>Сцена</h4>
    <div class="note">Сітка під моделлю росте автоматично, коли будуєте за її межами. Робоча область: ±65 536 блоків по кожній осі.</div>
    <h4>Матеріали <span id="matScope" class="note"></span></h4>
    <div id="materials"></div>`;
  const apply = () => {
    const on = $('#sliceOn').checked || $('#sliceOnly').checked;
    const y = parseInt($('#sliceY').value, 10) || 0;
    $('#sliceRange').value = y;
    view.setSlice(on ? y : Infinity, $('#sliceOnly').checked);
  };
  ['sliceOn', 'sliceOnly', 'sliceY'].forEach(id => $('#' + id).addEventListener('input', apply));
  $('#sliceRange').oninput = e => { $('#sliceY').value = e.target.value; if (!$('#sliceOnly').checked) $('#sliceOn').checked = true; apply(); };
  $('#sliceUp').onclick = () => { $('#sliceY').value = (+$('#sliceY').value || 0) + 1; apply(); };
  $('#sliceDn').onclick = () => { $('#sliceY').value = (+$('#sliceY').value || 0) - 1; apply(); };
  $('#packAdd').onclick = () => openFile(['.zip', '.jar']);
  $('#packOn').onchange = e => packs.setEnabled(e.target.checked);
  $('#procOn').checked = view.procTextures;
  $('#procOn').onchange = e => { view.procTextures = e.target.checked; localStorage.setItem('schematica.procTex', e.target.checked ? '1' : '0'); packs.onChange(); };
}
function renderMaterials() {
  const box = state.sel;
  const list = materialsOf(box);
  $('#matScope').textContent = box ? '(у виділенні)' : '(уся модель)';
  const total = list.reduce((a, b) => a + b[1], 0);
  $('#materials').innerHTML = list.map(([id, n]) =>
    `<div class="mat"><span><span class="swatch" style="background:${swatchBg(id)}"></span>${id.replace('minecraft:', '')}</span><span>${n} <span class="note">(${Math.floor(n / 64)}ст + ${n % 64})</span></span></div>`).join('')
    + `<div class="mat"><b>Разом</b><b>${total}</b></div>`;
}

/* ------------------------------------------------------------------ info dialog (guide, changelog, about) */
const info = initInfo();
setTab('shape3d');

/* ------------------------------------------------------------------ viewport interaction */
const canvas = view.renderer.domElement;
canvas.addEventListener('contextmenu', e => e.preventDefault());
let lastHover = null;

function targetFor(h, tool) {
  if (!h) return null;
  switch (tool) {
    case 'place': case 'line': case 'rect': case 'circle': case 'hex': case 'oct': case 'cross': case 'arrow': case 'point': return h.place;
    case 'ruler': return h.block || h.place;
    case 'erase': case 'paint': case 'pick': case 'move': return h.block;
    case 'fill': return h.block && state.shiftDown ? h.block : h.place;
    case 'select': return h.block || h.place;
  }
  return null;
}

/* plane-locked drawing: dragging in Place mode and the Rectangle / Circle tools work in the plane of the
   face that was clicked first (ground = horizontal layer, a wall face = that vertical layer) */
function planeCell(e, ax, v) {
  const r = view.rayAt(e.clientX, e.clientY).ray, o = r.origin.toArray(), d = r.direction.toArray();
  if (Math.abs(d[ax]) < 1e-4) return null;
  const s = (v + 0.5 - o[ax]) / d[ax]; if (s < 0 || s > 4000) return null;
  const c = o.map((q, i) => Math.floor(q + d[i] * s)); c[ax] = v;
  return c;
}
const planeAxis = h => { const a = h?.normal ? h.normal.findIndex(q => q !== 0) : 1; return a < 0 ? 1 : a; };
function rectCells(a, b, ax, filled) {
  const [u, w] = [0, 1, 2].filter(i => i !== ax), out = [];
  const u0 = Math.min(a[u], b[u]), u1 = Math.max(a[u], b[u]), w0 = Math.min(a[w], b[w]), w1 = Math.max(a[w], b[w]);
  for (let i = u0; i <= u1; i++) for (let j = w0; j <= w1; j++) {
    if (!filled && i !== u0 && i !== u1 && j !== w0 && j !== w1) continue;
    const p = a.slice(); p[u] = i; p[w] = j; out.push(...p);
  }
  return Int32Array.from(out);
}
function circleCells(c, b, ax, filled) {
  const [u, w] = [0, 1, 2].filter(i => i !== ax), out = [];
  const r = Math.round(Math.hypot(b[u] - c[u], b[w] - c[w])), R = r + 0.5;
  const inside = (i, j) => i * i + j * j <= R * R;
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
    if (!inside(i, j)) continue;
    if (!filled && inside(i + 1, j) && inside(i - 1, j) && inside(i, j + 1) && inside(i, j - 1)) continue;
    const p = c.slice(); p[u] += i; p[w] += j; out.push(...p);
  }
  return Int32Array.from(out);
}
function shapeCells(end) {
  const st = state.shapeStart, t = state.tool;
  if (t === 'rect') return rectCells(st.t, end, st.ax, state.shapeFill);
  if (t === 'circle') return circleCells(st.t, end, st.ax, state.shapeFill);
  // the rest is drawn in 2D (u, w = the two axes of the plane) and put back into 3D
  const [u, w] = [0, 1, 2].filter(i => i !== st.ax), a = [st.t[u], st.t[w]], b = [end[u], end[w]];
  const r = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
  const cells = t === 'hex' ? D2.polygon(a, r, 6, 0, state.shapeFill)
    : t === 'oct' ? D2.polygon(a, r, 8, Math.PI / 8, state.shapeFill)
    : t === 'cross' ? D2.cross(a, b, state.thick, state.crossStyle)
    : D2.arrow(a, b, state.thick);
  const out = new Int32Array(cells.length * 3);
  cells.forEach(([cu, cw], i) => { out[i * 3 + st.ax] = st.t[st.ax]; out[i * 3 + u] = cu; out[i * 3 + w] = cw; });
  return out;
}
/** Place drag: blocks along the mouse path, only into empty cells */
function placeAlong(to) {
  const d = state.placeDrag; if (!to) return;
  const line = S.line3D(d.last, to);
  for (let i = 0; i < line.length; i += 3) if (!grid.has(line[i], line[i + 1], line[i + 2])) putBlock([line[i], line[i + 1], line[i + 2]], d.normal);
  d.last = to;
}

canvas.addEventListener('pointermove', e => {
  if (view.fp.active) return;
  const h = view.pick(e.clientX, e.clientY); lastHover = h;
  const t = targetFor(h, state.tool);
  state.shiftDown = e.shiftKey;
  const colors = { move: '#ffb02e', fill: '#7dffe0', place: '#7dff9a', erase: '#ff5a5a', paint: '#ffd43b', pick: '#ffffff', select: '#ffb02e', line: '#4fc3ff', rect: '#4fc3ff', circle: '#4fc3ff', hex: '#4fc3ff', oct: '#4fc3ff', cross: '#4fc3ff', arrow: '#4fc3ff', ruler: '#ffd43b', point: '#c77dff' };
  view.setHover(t, colors[state.tool]);
  $('#stCursor').textContent = t ? `X ${t[0]}  Y ${t[1]}  Z ${t[2]}` + (h.block ? `  · ${grid.get(...h.block) || ''}` : '') : '—';
  if (state.tool === 'select' && state.selStart && t) view.setSelection(state.selAdd ? O.addToSelection(grid, state.sel, O.normBox(state.selStart, t)) : O.normBox(state.selStart, t));
  if (state.tool === 'line' && state.lineStart && t) view.setGhost(S.line3D(state.lineStart, t), '#4fc3ff');
  if (state.tool === 'ruler') {
    const hv = rulerHoverAt(e.clientX, e.clientY);
    const cur = t ? t.map(v => v + 0.5) : null;
    if (hv !== state.rulerHover || String(cur) !== String(rulerCursor)) {
      state.rulerHover = hv; rulerCursor = cur;
      if (t && state.ruler.length && !state.rulerDone) { const d = dist(state.ruler[state.ruler.length - 1], cur); $('#stCursor').textContent += `  · ↔ ${fmt(d)}`; }
      drawRuler();
    }
  }
  if (state.shapeStart) { const c = planeCell(e, state.shapeStart.ax, state.shapeStart.v); if (c) { view.setGhost(shapeCells(c), '#4fc3ff'); $('#stCursor').textContent = `X ${c[0]}  Y ${c[1]}  Z ${c[2]}`; } }
  if (state.placeDrag && (e.buttons & 1)) { placeAlong(planeCell(e, state.placeDrag.ax, state.placeDrag.v)); grid.emit(); return; }
  if (state.dragging && t && (e.buttons & 1)) { brushAt(t, h.normal); grid.emit(); }
});

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0 || view.fp.active) return;
  state.shiftDown = e.shiftKey;
  const h = view.pick(e.clientX, e.clientY);
  const t = targetFor(h, state.tool);
  if (!t) return;
  switch (state.tool) {
    case 'place': {
      const ax = planeAxis(h);
      grid.begin(); state.dragging = true; state.placeDrag = { ax, v: t[ax], last: t, normal: h.normal };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      putBlock(t, h.normal); grid.emit();
      break;
    }
    case 'ruler':
      if (state.rulerDone) { state.ruler.length = 0; state.rulerDone = false; }   // a finished measurement: the next click starts a new one
      state.ruler.push(t.map(v => v + 0.5)); drawRuler(); break;
    case 'rect': case 'circle': case 'hex': case 'oct': case 'cross': case 'arrow': {
      if (!state.shapeStart) { const ax = planeAxis(h); state.shapeStart = { t, ax, v: t[ax] }; view.setGhost(shapeCells(t), '#4fc3ff'); break; }
      const c = planeCell(e, state.shapeStart.ax, state.shapeStart.v) || t;
      O.applyPositions(grid, shapeCells(c), 'add', blk(), TOOLS.find(x => x[0] === state.tool)[1]);
      state.shapeStart = null; view.setGhost(null);
      break;
    }
    case 'erase': case 'paint':
      if (state.tool === 'paint' && state.paintMode !== 'brush') {
        const n = state.paintMode === 'face' ? O.paintFace(grid, t, h.normal, blk()) : O.paintRegion(grid, t, blk());
        msg(`Перефарбовано ${n} блоків`);
        break;
      }
      grid.begin(); state.dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      brushAt(t, h.normal); grid.emit();
      break;
    case 'pick': { const id = grid.get(...t); if (id) { setBlock(id); renderPalette(); msg('Вибрано ' + id); } break; }
    case 'select': {
      // Ctrl (or ⌘) — add another area to the current selection
      const add = (e.ctrlKey || e.metaKey) && state.sel;
      if (!state.selStart) { state.selStart = t; state.selAdd = add; view.setSelection(state.selAdd ? O.addToSelection(grid, state.sel, O.normBox(t, t)) : O.normBox(t, t)); }
      else {
        const box = O.normBox(state.selStart, t);
        setSel(state.selAdd || add ? O.addToSelection(grid, state.sel, box) : box);
        state.selStart = null; state.selAdd = false;
        if (state.sel?.parts) msg(`Додано область — усього ${state.sel.parts.length}. Ctrl+клік — ще одна, Esc — скинути`);
      }
      break;
    }
    case 'move': {
      const list = O.connectedBlocks(grid, t, e.altKey);
      if ((e.shiftKey || e.ctrlKey || e.metaKey) && state.sel) { if (state.sel.mask) for (const k of state.sel.mask) list.push(unkey(k)); else for (const b of O.blocksIn(grid, state.sel)) list.push(b.slice(0, 3)); }
      setSel(O.maskSelection(list));
      msg(`Виділено фігуру: ${state.sel.mask.size} блоків. Стрілки / PgUp / PgDn — рух, Ctrl+C — копія, Del — видалити`);
      break;
    }
    case 'fill': guard(() => {
      const f = fillOpts();
      const bounds = state.sel ? { min: state.sel.min, max: state.sel.max } : grid.bounds();
      if (f.plane === 'auto' && !(e.shiftKey && h.block)) return fillLayerAt(e.clientX, e.clientY, bounds);
      const n = O.bucketFill(grid, t, f.plane, bounds, f.floor, blk(), e.shiftKey && !!h.block);
      msg(`Залито ${n} блоків`);
    }); break;
    case 'line':
      if (!state.lineStart) state.lineStart = t;
      else { O.applyPositions(grid, S.line3D(state.lineStart, t), 'add', blk(), 'Лінія'); state.lineStart = t; msg('Лінія. Наступний клік продовжить, Esc — завершити'); }
      break;
    case 'point': {
      const p = panels[state.tab];
      if (state.tab === 'shape3d' && isBridge(p.form.get())) {
        // bridge: every click adds a point (the tool stays on until you pick another one)
        const v = p.form.get(), line = `${t[0] - v.x} ${t[1] - v.y} ${t[2] - v.z}`;
        p.form.set({ points: (v.points.trim() && !state.bridgeFresh ? v.points.trim() + '\n' : '') + line });
        state.bridgeFresh = false; schedulePreview();
        msg(`Точка мосту ${p.form.get().points.trim().split('\n').length}: ${t.join(', ')} — клікайте далі, інший інструмент — завершити`);
        break;
      }
      if (p?.form?.inputs?.x) { p.form.set({ x: t[0], y: t[1], z: t[2] }); refreshPreview(); msg(`Позиція: ${t.join(', ')}`); }
      else msg('Відкрийте вкладку фігури/ескізу/кривої/імпорту', true);
      setTool('place');
      break;
    }
  }
});
/** paint / erase with the square brush in the plane of the clicked face */
function brushAt(t, normal) {
  const cells = state.brush > 1 ? O.brushCells(t, normal || [0, 1, 0], state.brush) : [t];
  for (const c of cells) {
    if (!grid.has(...c)) continue;
    if (state.tool === 'erase') removeBlock(...c); else grid.set(...c, blkAt(...c));
  }
}
/** "Auto" fill: walk along the view ray, fill the first empty cell whose horizontal layer is closed */
function fillLayerAt(cx, cy, bounds) {
  if (!bounds) return msg('Немає блоків', true);
  const ray = view.rayAt(cx, cy).ray;
  const lo = bounds.min, hi = bounds.max.map(v => v + 1);
  // entry into the bounds box
  let t0 = 0, t1 = Infinity;
  for (let a = 0; a < 3; a++) {
    const o = ray.origin.getComponent(a), d = ray.direction.getComponent(a);
    if (Math.abs(d) < 1e-9) { if (o < lo[a] || o > hi[a]) return msg('Клікніть по області з блоками', true); continue; }
    let ta = (lo[a] - o) / d, tb = (hi[a] - o) / d; if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
  }
  if (t0 > t1) return msg('Клікніть по області з блоками', true);
  // voxel walk (Amanatides–Woo)
  const p = ray.at(t0 + 1e-4, ray.origin.clone());
  const c = [Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)], d = [ray.direction.x, ray.direction.y, ray.direction.z];
  const step = d.map(Math.sign), tMax = [], tDelta = [];
  for (let a = 0; a < 3; a++) {
    const pa = [p.x, p.y, p.z][a];
    tDelta[a] = step[a] ? Math.abs(1 / d[a]) : Infinity;
    tMax[a] = step[a] > 0 ? (c[a] + 1 - pa) / d[a] : step[a] < 0 ? (pa - c[a]) / -d[a] : Infinity;
  }
  const cand = [];
  for (let i = 0; i < 4096 && cand.length < 256; i++) {
    if (c.some((v, a) => v < bounds.min[a] - 1 || v > bounds.max[a] + 1)) { if (i > 2) break; }
    else if (grid.has(...c)) { if (cand.length) break; } else if (c[1] >= bounds.min[1] && c[1] <= bounds.max[1]) cand.push(c.slice());
    const a = tMax[0] < tMax[1] ? (tMax[0] < tMax[2] ? 0 : 2) : (tMax[1] < tMax[2] ? 1 : 2);
    c[a] += step[a]; tMax[a] += tDelta[a];
  }
  const r = O.fillLayerAlongRay(grid, cand, bounds, blk());
  if (r) msg(`Залито ${r.count} блоків у шарі Y=${r.y}`);
  else msg('Під курсором немає замкненого горизонтального контуру (у межах моделі/виділення)', true);
}
const endDrag = () => { if (state.dragging) { state.dragging = false; state.placeDrag = null; grid.commit({ erase: 'Ламати', place: 'Ставити' }[state.tool] || 'Фарбувати'); } };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

/* ------------------------------------------------------------------ manipulator (arrows / rings) */
function gizmoTarget() {
  if (view.fp.active) return null;
  const gen = panels[state.tab]?.gen;
  if (state.sel && (state.tool === 'move' || state.tool === 'select' || !gen)) return 'sel';
  if (gen && state.preview && !state.previewHidden && state.previewBounds && state.preview.pos.length) return 'preview';
  return state.sel ? 'sel' : null;
}
const boxCentre = b => b.min.map((m, i) => (m + b.max[i] + 1) / 2);
let gizmoDrag = null;
function gizmoStep(made, label) {
  if (!made || !float) return;
  if (!gizmoDrag) gizmoDrag = { n: 0, h0: float.hist.length - 1, label };
  gizmoDrag.n++;
}
const gizmo = new Gizmo(view, {
  angleStep: () => gizmoTarget() === 'preview' ? panels[state.tab].angleStep || 90 : 90,
  onMove(axis, d) { const t = gizmoTarget(); if (t === 'sel') gizmoStep(moveSel(axis, d), 'Перемістити'); else if (t === 'preview') nudgePreview(axis, d); },
  onRotate(axis, n) { const t = gizmoTarget(); if (t === 'sel') gizmoStep(turnSel(axis, n), 'Поворот'); else if (t === 'preview') turnPreview(axis, n); },
  onResize(axis, side, d) { if (gizmoTarget() === 'sel') resizeSel(axis, side, d); },
  onEnd() {
    // the whole drag is one undo step
    if (gizmoDrag && gizmoDrag.n > 1 && floatValid()) {
      float.entry = grid.mergeLast(gizmoDrag.n, gizmoDrag.label);
      float.hist.length = gizmoDrag.h0 + 1; float.redo = [];
    }
    gizmoDrag = null;
  },
});
let gizmoShown = null;
view.onFrame = () => {
  updateRulerLabels();
  const t = gizmoTarget();
  gizmo.setTarget(t === 'sel' ? boxCentre(state.sel) : t === 'preview' ? boxCentre(state.previewBounds) : null);
  gizmo.setBox(t === 'sel' && !state.sel.mask && !state.sel.parts ? state.sel : null);
  gizmo.frame();
  if (gizmoShown !== !!t) { gizmoShown = !!t; $('#gizmoBar').hidden = !t; }
};
function setGizmoMode(m) {
  gizmo.setMode(m);
  if (m === 'size' && (!state.sel || state.sel.mask || state.sel.parts)) msg('Розмір: виділіть прямокутну область інструментом Виділення (S) — на її гранях з\'являться ручки');
  document.querySelectorAll('#gizmoBar [data-gz]').forEach(b => b.classList.toggle('on', b.dataset.gz === m));
}
document.querySelectorAll('#gizmoBar [data-gz]').forEach(b => { b.onclick = () => setGizmoMode(b.dataset.gz); });
setGizmoMode('move');

/* ------------------------------------------------------------------ keyboard */
/** the key by its physical place on a US keyboard: B is B on a Ukrainian / Russian / German layout too.
    Letters → 'a'…'z', digits (top row or numpad) → '0'…'9', other keys → e.key ('arrowup', 'escape'…) */
// a Latin layout (QWERTY, QWERTZ, AZERTY) keeps its letters; on another layout (Cyrillic) the key in the
// same place on the keyboard counts. Digits always come from the key itself (AZERTY needs Shift for them).
function keyOf(e) {
  const c = e.code || '', key = (e.key || '').toLowerCase();
  const d = /^(?:Digit|Numpad)(\d)$/.exec(c); if (d) return d[1];
  if (/^[a-z]$/.test(key)) return key;
  if (c.startsWith('Key')) return c.slice(3).toLowerCase();
  return key;
}
window.addEventListener('keydown', e => {
  if (view.fp.active) return; // first-person mode handles its own keys
  if (e.key === 'F1') { e.preventDefault(); info.open(); return; }
  if (info.isOpen()) return; // the dialog handles its own keys (Esc closes it)
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  const ctrl = e.ctrlKey || e.metaKey;
  const k = keyOf(e);
  if (ctrl && k === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (ctrl && k === 'y' && !typing) { e.preventDefault(); redo(); return; }
  if (ctrl && k === 's') { e.preventDefault(); saveProject(); return; }
  if (typing) { if (e.key === 'Enter' && tag !== 'TEXTAREA' && panels[state.tab]?.gen) { e.preventDefault(); refreshPreview(); applyPreview(); } return; }
  if (ctrl && k === 'c' && state.sel) { copySel(); return; }
  if (ctrl && k === 'x' && state.sel) { copySel(); O.clearBox(grid, state.sel, 'Вирізати'); return; }
  if (ctrl && k === 'v') { const at = lastHover ? targetFor(lastHover, 'place') : state.sel?.min; pasteAt(at || [0, 0, 0]); return; }
  if (ctrl && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); nudgeAny(1, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : 1)); return; }
  if (ctrl) return;
  const map = { b: 'place', e: 'erase', p: 'paint', i: 'pick', s: 'select', m: 'move', g: 'fill', l: 'line', k: 'rect', c: 'circle', 6: 'hex', 8: 'oct', x: 'cross', a: 'arrow', u: 'ruler', o: 'point' };
  if (map[k]) { setTool(map[k]); return; }
  if (k === 'f') view.frame(state.sel || undefined);
  if (k === 'h') { setPreviewHidden(!state.previewHidden); return; }
  if (k === 'v') { startWalk(); return; }
  if (k === 'w') { setGizmoMode('move'); return; }
  if (k === 'r') { setGizmoMode('rotate'); return; }
  if (k === 'q') { setGizmoMode('off'); return; }
  if (k === 't') { setGizmoMode('size'); return; }
  if (e.code === 'BracketLeft') { togglePanel('left'); return; }
  if (e.code === 'BracketRight') { togglePanel('right'); return; }
  const arrows = { ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', PageUp: 'up', PageDown: 'down' };
  if (arrows[e.key]) {
    e.preventDefault();
    const st = e.shiftKey ? 5 : 1;
    const { fwd, right } = view.horizontalAxes();
    const vec = { fwd, back: fwd.map(v => -v), right, left: right.map(v => -v), up: [0, 1, 0], down: [0, -1, 0] }[arrows[e.key]];
    const axis = vec.findIndex(v => v !== 0);
    nudgeAny(axis, vec[axis] * st);
    return;
  }
  if (e.key === 'Backspace' && state.tool === 'ruler' && state.ruler.length) { e.preventDefault(); state.ruler.pop(); state.rulerHover = -1; state.rulerDone = false; drawRuler(); return; }
  // ruler: the first Esc stops measuring (the rubber line to the cursor goes, the points stay), the second clears them
  if (e.key === 'Escape' && state.ruler.length && state.tool === 'ruler' && !state.rulerDone) { state.rulerDone = true; rulerCursor = null; drawRuler(); msg('Вимір завершено й лишається на екрані. Esc — прибрати, клік — новий вимір'); return; }
  if (e.key === 'Escape' && state.ruler.length) { clearRuler(); return; }
  if (e.key === 'Escape') { if (state.preview && !state.previewHidden && !state.sel) { setPreviewHidden(true); return; } state.selStart = null; state.lineStart = null; if (state.tool === 'line' || state.shapeStart) view.setGhost(null); state.shapeStart = null; setSel(null); if (panels[state.tab]?.gen) refreshPreview(); }
  if (e.key === 'Delete' && state.sel) O.clearBox(grid, state.sel);
  if (e.key === 'Enter' && panels[state.tab]?.gen) applyPreview();
});

/* ------------------------------------------------------------------ files */
function download(data, name, type = 'application/octet-stream') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  const a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function projectName() { return (localStorage.getItem('schematica.name') || 'build').replace(/[^\w\-]+/g, '_'); }
function askName(def) { const n = prompt(tr('Назва файлу (латиницею, без пробілів — для /place template):'), def || projectName()); if (n) localStorage.setItem('schematica.name', n); return n ? n.replace(/[^\w\-]+/g, '_').toLowerCase() : null; }
function exportList() { return $('#expSel').checked && state.sel ? O.blocksIn(grid, state.sel) : grid.list(); }
function materialsOf(sel) {
  if (!sel) return grid.materials(null);
  const c = new Map(); for (const b of O.blocksIn(grid, sel)) c.set(b[3], (c.get(b[3]) || 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1]);
}
function saveProject() { download(JSON.stringify(grid.toJSON()), projectName() + '.schematica.json', 'application/json'); msg('Проект збережено'); }

const ACTIONS = {
  new: () => { if (grid.count && !confirm(tr('Очистити все? (можна скасувати Ctrl+Z)'))) return; grid.clearAll('Новий проект'); setSel(null); },
  open: () => openFile(['.json', '.nbt', '.schem', '.litematic', '.stl', '.obj', '.dxf', '.zip', '.jar']),
  save: saveProject,
  'exp-nbt': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportStructureNbt(exportList()), n + '.nbt'); msg('Експортовано .nbt (DataVersion 3955, 1.21.1)'); }),
  'exp-nbt-air': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportStructureNbt(exportList(), { includeAir: true }), n + '.nbt'); msg('Експортовано .nbt з повітрям'); }),
  'exp-schem': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportSponge(exportList()), n + '.schem'); msg('Експортовано .schem (Sponge v3)'); }),
  'exp-mcf': () => guard(() => { const n = askName(); if (!n) return; download(exportMcfunction(exportList()), n + '.mcfunction', 'text/plain'); }),
  'exp-mat': () => {
    const l = materialsOf($('#expSel').checked ? state.sel : null);
    download(l.map(([id, n]) => `${id}\t${n}\t${Math.floor(n / 64)} stacks + ${n % 64}`).join('\n'), projectName() + '_materials.txt', 'text/plain');
  },
  'exp-png': () => { view.render(); view.renderer.domElement.toBlob(b => download(b, projectName() + '.png')); },
  undo, redo,
  'view-iso': () => view.view('iso'), 'view-top': () => view.view('top'), 'view-front': () => view.view('front'), 'view-side': () => view.view('side'),
  frame: () => view.frame(state.sel || undefined),
};
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => ACTIONS[b.dataset.act]?.()));
// dropdown menus are position:fixed (the top bar scrolls horizontally and would clip them) — place them under their button
document.querySelectorAll('.dropdown').forEach(dd => {
  const menu = dd.querySelector('.menu');
  const place = () => {
    const r = dd.getBoundingClientRect();
    menu.style.top = r.bottom + 'px';
    menu.style.left = Math.max(4, Math.min(r.left, window.innerWidth - Math.max(menu.offsetWidth, 260) - 4)) + 'px';
  };
  dd.addEventListener('mouseenter', place); dd.addEventListener('focusin', place);
  menu.addEventListener('click', () => { document.activeElement?.blur(); menu.style.display = 'none'; setTimeout(() => menu.style.display = '', 300); });
});

/* ------------------------------------------------------------------ first-person walk */
function fpHint() {
  $('#fpHint').textContent = (view.fp.fly ? 'ПОЛІТ · пробіл/Shift — вгору/вниз' : 'WASD — рух · пробіл — стрибок · Shift — присісти')
    + (view.fp.sprintLock ? ' · БІГ УВІМК. (R)' : ' · двічі W або R — біг')
    + ' · F — політ · E — інвентар · ЛКМ — ламати · ПКМ — ставити · Esc — вийти';
}
/* hotbar (1–9 / wheel) and inventory (E), like in the game */
const HOTBAR_DEFAULT = ['minecraft:stone', 'minecraft:stone_bricks', 'minecraft:oak_planks', 'minecraft:oak_log', 'minecraft:glass',
  'minecraft:bricks', 'minecraft:smooth_stone', 'minecraft:white_concrete', 'minecraft:glowstone'];
let hotbar = (() => { try { const h = JSON.parse(localStorage.getItem('schematica.hotbar')); if (Array.isArray(h) && h.length === 9) return h; } catch { /* default */ } return HOTBAR_DEFAULT.slice(); })();
let hotSlot = 0;
function saveHotbar() { localStorage.setItem('schematica.hotbar', JSON.stringify(hotbar)); }
function renderHotbar() {
  const bar = $('#hotbar'); bar.innerHTML = '';
  hotbar.forEach((id, i) => {
    const s = el('div', { className: 'slot' + (i === hotSlot ? ' on' : '') }, `<i>${i + 1}</i><span class="swatch" style="background:${swatchBg(id)}"></span>`);
    s.dataset.name = id.replace('minecraft:', ''); bar.append(s);
  });
}
function selectSlot(i) { hotSlot = (i + 9) % 9; setBlock(hotbar[hotSlot]); renderHotbar(); }
function invOpen() { return !$('#fpInv').hidden; }
function renderInv() {
  const q = $('#invSearch').value.trim().toLowerCase();
  const g = $('#invGrid'); g.innerHTML = '';
  for (const id of paletteIds()) {
    if (q && !id.includes(q)) continue;
    const d = el('div', { title: id }, `<span class="swatch" style="background:${swatchBg(id)}"></span><small>${id.replace('minecraft:', '')}</small>`);
    if (id === hotbar[hotSlot]) d.classList.add('on');
    d.onclick = () => { hotbar[hotSlot] = id; saveHotbar(); selectSlot(hotSlot); closeInv(true); };
    g.append(d);
  }
}
function openInv() {
  view.fp.pause(); view.setHover(null);
  $('#fpPaused').hidden = true; $('#fpInv').hidden = false;
  $('#invSearch').value = ''; renderInv(); $('#invSearch').focus();
}
/** resume=true only from a click (the browser needs a gesture to capture the mouse again) */
function closeInv(resume) {
  $('#fpInv').hidden = true; $('#invSearch').blur();
  if (resume) { view.fp.resume(); $('#fpPaused').hidden = true; } else $('#fpPaused').hidden = false;
}
$('#invSearch').oninput = renderInv;
$('#invClose').onclick = () => closeInv(true);
window.addEventListener('keydown', e => {
  if (!view.fp.active) return;
  if (invOpen()) {
    if (e.code === 'Escape') { e.preventDefault(); closeInv(false); }
    else if (e.code === 'KeyE' && document.activeElement !== $('#invSearch')) closeInv(false);
    return;
  }
  if (view.fp.paused) { if (e.code === 'Escape') view.fp.exit(); return; }
  if (e.code === 'KeyE') { e.preventDefault(); openInv(); return; }
  const d = /^Digit([1-9])$/.exec(e.code); if (d) selectSlot(+d[1] - 1);
}, true);
canvas.addEventListener('wheel', e => { if (view.fp.active && !view.fp.paused) { e.preventDefault(); selectSlot(hotSlot + Math.sign(e.deltaY)); } }, { passive: false });
function startWalk() {
  setSel(null); state.selStart = state.lineStart = null;
  view.enterFirstPerson();
  view.fp.onHud = fpHint; fpHint();
  // the current block goes into the active hotbar slot
  if (!hotbar.includes(state.block)) { hotbar[hotSlot] = state.block; saveHotbar(); } else hotSlot = hotbar.indexOf(state.block);
  renderHotbar();
  $('#fpHud').hidden = false; $('#walkBtn').classList.add('on-state');
  msg('Прогулянка: клікніть у сцену, якщо миша не захопилась. Esc — вийти');
}
$('#walkBtn').onclick = startWalk;
view.onFpExit = () => { $('#fpHud').hidden = true; $('#fpInv').hidden = true; $('#fpPaused').hidden = true; $('#walkBtn').classList.remove('on-state'); view.setHover(null); if (panels[state.tab]?.gen && !state.previewHidden) refreshPreview(); };
view.onFpFrame = () => { if (view.fp.paused) return; const h = view.fpPick(); view.setHover(h && (h.block || h.place), h && !h.block ? '#7dff9a' : '#ffffff'); };
canvas.addEventListener('mousedown', e => {
  if (!view.fp.active) return;
  if (view.fp.paused) { if (!invOpen()) { $('#fpPaused').hidden = true; view.fp.resume(); } return; }
  if (document.pointerLockElement !== canvas) { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* ignore */ } return; }
  const h = view.fpPick(); if (!h) return;
  if (e.button === 0 && h.block) removeBlock(...h.block);
  if (e.button === 2) {
    const p = h.place, fp = view.fp.pos;
    // do not place a block inside the player
    if (p[0] === Math.floor(fp.x) && p[2] === Math.floor(fp.z) && (p[1] === Math.floor(fp.y) || p[1] === Math.floor(fp.y + 1))) return;
    putBlock(p, h.normal);
  }
}, true);

/* ------------------------------------------------------------------ texture packs */
async function addPack(f) {
  msg('Читаю текстур-пак ' + f.name + '…');
  const n = await packs.addFile(f);
  msg(`Текстур-пак "${f.name}": ${n} текстур блоків`);
}
packs.onChange = () => { view.clearMaterials(); renderPalette(); setBlock(state.block); renderPacks(); if (state.tab === 'view') renderMaterials(); };
function renderPacks() {
  const box = $('#packList'); if (!box) return;
  box.innerHTML = packs.packs.length ? '' : '<div class="note">Не завантажено — блоки показуються кольорами.</div>';
  for (const p of packs.packs) {
    const row = el('div', { className: 'pack' }, `<span title="${esc(p.name)}">${esc(p.name)}</span><span class="note" style="flex:none">${p.files.size}</span>`);
    const rm = el('button', { className: 'ghost', innerHTML: icon('close'), title: 'Прибрати пак' }); rm.onclick = () => guardA(() => packs.remove(p.id));
    row.append(rm); box.append(row);
  }
  $('#packOn').checked = packs.enabled;
}

function openFile(exts) {
  const inp = $('#fileInput'); inp.accept = exts.join(','); inp.value = '';
  inp.onchange = () => { const f = inp.files[0]; if (f) guardA(() => loadFile(f)); };
  inp.click();
}

async function loadFile(f) {
  const name = f.name, ext = name.toLowerCase().split('.').pop();
  const buf = await f.arrayBuffer();
  if (ext === 'zip' || ext === 'jar') return addPack(f);
  if (ext === 'json') {
    const data = JSON.parse(new TextDecoder().decode(buf));
    if (grid.count && !confirm(tr('Замінити поточний проект?'))) return;
    grid.loadJSON(data); renderPalette(); view.frame(); msg('Відкрито ' + name);
    localStorage.setItem('schematica.name', name.replace(/\.schematica\.json$|\.json$/i, ''));
    return;
  }
  let data;
  if (ext === 'stl') data = { kind: 'mesh', tris: parseSTL(buf) };
  else if (ext === 'obj') data = { kind: 'mesh', tris: parseOBJ(new TextDecoder().decode(buf)) };
  else if (ext === 'dxf') { const polys = parseDXF(new TextDecoder().decode(buf)); if (!polys.length) throw new Error('У DXF не знайдено ліній'); data = { kind: 'dxf', polys }; }
  else {
    const r = await importSchematicFile(new Uint8Array(buf), name);
    // normalize to min corner (0,0,0)
    const mn = [Infinity, Infinity, Infinity]; for (const b of r.blocks) for (let k = 0; k < 3; k++) mn[k] = Math.min(mn[k], b[k]);
    data = { kind: 'blocks', blocks: r.blocks.map(([x, y, z, id]) => [x - mn[0], y - mn[1], z - mn[2], id]), format: r.format };
  }
  data.name = name;
  state.importData = data;
  const p = panels.import;
  p.fileInfo.innerHTML = `<b>${esc(name)}</b> — ` + (data.kind === 'mesh' ? `${(data.tris.length / 9).toLocaleString('uk')} трикутників` : data.kind === 'dxf' ? `${data.polys.length} контурів` : `${data.format}, ${data.blocks.length.toLocaleString('uk')} блоків`);
  setTab('import'); p.form.refresh(); refreshPreview();
  msg('Завантажено ' + name + ' — налаштуйте і натисніть "Застосувати"');
}

/* ------------------------------------------------------------------ side panels */
function togglePanel(side, force) {
  const cls = side === 'left' ? 'no-left' : 'no-right';
  const hide = force !== undefined ? !force : !document.body.classList.contains(cls);
  document.body.classList.toggle(cls, hide);
  $(side === 'left' ? '#toggleLeft' : '#toggleRight').classList.toggle('on-state', !hide);
  localStorage.setItem('schematica.' + side, hide ? '0' : '1');
}
$('#toggleLeft').onclick = () => togglePanel('left');
$('#toggleRight').onclick = () => togglePanel('right');
$('#togglePreview').onclick = () => setPreviewHidden(!state.previewHidden);
togglePanel('left', localStorage.getItem('schematica.left') !== '0');
togglePanel('right', localStorage.getItem('schematica.right') !== '0');
$('#togglePreview').classList.toggle('on-state', !state.previewHidden);
{
  const sp = $('#splitter');
  const setW = w => { w = Math.max(280, Math.min(window.innerWidth * 0.7, w)); document.body.style.setProperty('--rw', w + 'px'); return w; };
  const saved = +localStorage.getItem('schematica.rw'); if (saved) setW(saved);
  sp.addEventListener('pointerdown', e => {
    if (document.body.classList.contains('no-right')) { togglePanel('right', true); return; }
    sp.setPointerCapture(e.pointerId); sp.classList.add('drag');
    const move = ev => localStorage.setItem('schematica.rw', setW(window.innerWidth - ev.clientX - 3));
    const up = () => { sp.classList.remove('drag'); sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', up); };
    sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', up);
  });
  sp.addEventListener('dblclick', () => { document.body.style.removeProperty('--rw'); localStorage.removeItem('schematica.rw'); });
}

/* ------------------------------------------------------------------ autosave */
let saveTimer;
grid.onChange(() => {
  updateStatus();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem('schematica.autosave', JSON.stringify(grid.toJSON())); } catch (e) { /* quota */ }
    if (state.tab === 'view') renderMaterials();
    if (state.sel) setSel(state.sel);
  }, 600);
});
try {
  const saved = localStorage.getItem('schematica.autosave');
  if (saved) { grid.loadJSON(JSON.parse(saved), 'Автозбереження'); grid.undoStack.length = 0; renderPalette(); }
} catch (e) { console.warn('autosave restore failed', e); }
view.frame(undefined, [0.85, 1.15, 1]);   // start looking at the model from above
updateStatus();
renderPacks();
packs.restore();

/* ------------------------------------------------------------------ language */
$('#langCur').textContent = { uk: 'УКР', en: 'EN', ru: 'РУС', de: 'DE' }[LANG];
document.querySelectorAll('[data-lang]').forEach(b => {
  b.classList.toggle('on', b.dataset.lang === LANG);
  b.onclick = () => {
    if (b.dataset.lang === LANG) return;
    try { localStorage.setItem('schematica.autosave', JSON.stringify(grid.toJSON())); } catch (e) { /* quota */ }
    setLang(b.dataset.lang); location.reload();
  };
});
decorateIcons(document); watchNumbers();
startTranslation();

// expose for debugging
window.schematica = { grid, view, state, S, O, packs, setSel, moveSel, turnSel, undo, redo };
