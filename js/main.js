import { VoxelGrid } from './voxels.js';
import { Renderer } from './renderer.js';
import { BLOCKS, blockColor, normalizeId } from './blocks.js';
import * as S from './shapes.js';
import * as O from './ops.js';
import { exportStructureNbt, exportSponge, exportMcfunction, importSchematicFile } from './formats.js';
import { parseSTL, parseOBJ, voxelizeMesh, parseDXF, rasterizeDXF } from './meshimport.js';
import { PATTERNS, makePattern } from './pattern.js';
import { key, unkey } from './voxels.js';

const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.assign(e, attrs); if (html) e.innerHTML = html; return e; };

const grid = new VoxelGrid();
const view = new Renderer($('#viewport'), grid);

const state = {
  tool: 'place', block: 'minecraft:stone', sel: null, selStart: null, lineStart: null,
  clip: null, preview: null, previewPanel: null, tab: 'shape3d', dragging: false, importData: null,
  previewHidden: false, pattern: null, usePattern: false,
};
/** block source for every placing operation: the current block or the active pattern function */
function blk() { return state.usePattern && state.pattern ? makePattern(state.pattern, state.block) : state.block; }
function blkAt(x, y, z) { const b = blk(); return typeof b === 'function' ? b(x, y, z) : b; }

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
  if (state.sel) { const s = O.boxSize(state.sel); $('#stSel').textContent = `Виділення ${s.join('×')} (${state.sel.min.join(',')} → ${state.sel.max.join(',')})`; }
  else $('#stSel').textContent = '';
}

/* ------------------------------------------------------------------ tools */
const TOOLS = [
  ['place', 'Ставити', 'B'], ['erase', 'Ламати', 'E'], ['paint', 'Фарбувати', 'P'], ['pick', 'Піпетка', 'I'],
  ['select', 'Виділення', 'S'], ['move', 'Переміщення', 'M'], ['fill', 'Заливка', 'G'], ['line', 'Лінія', 'L'], ['point', 'Точка фігури', 'O'],
];
for (const [id, name, k] of TOOLS) {
  const b = el('button', { title: `${name} (${k})` }, `${name}<kbd>${k}</kbd>`);
  b.dataset.tool = id; b.onclick = () => setTool(id); $('#tools').append(b);
}
function setTool(t) {
  state.tool = t; state.selStart = null; state.lineStart = null;
  document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  if (t === 'point') msg('Клікніть у сцені — позиція (мін. кут) запишеться в активну фігуру');
  if (t === 'select') msg('Клік — перший кут, другий клік — протилежний кут');
  if (t === 'line') msg('Клік — початок, другий клік — кінець лінії');
  if (t === 'move') msg('Клік по блоку — виділити всю фігуру (Shift — додати, Alt — лише блоки того ж типу). Далі стрілки ←↑→↓ і PgUp/PgDn (Shift = ×5)');
  if (t === 'fill') msg('Клік у порожнє місце всередині контуру — заливка (площина у вкладці "Заповнення"). Shift+клік по блоку — перефарбувати область');
}
setTool('place');

/* ------------------------------------------------------------------ palette */
function setBlock(id) {
  state.block = normalizeId(id);
  $('#blockId').value = state.block;
  $('#curBlock .swatch').style.background = blockColor(state.block);
  document.querySelectorAll('#palette div').forEach(d => d.classList.toggle('on', d.dataset.id === state.block));
  if (state.preview) refreshPreview();
}
function renderPalette() {
  const q = $('#blockSearch').value.trim().toLowerCase();
  const p = $('#palette'); p.innerHTML = '';
  const ids = new Set(BLOCKS.map(b => b[0])); grid.palette.forEach(id => ids.add(id));
  for (const id of ids) {
    if (q && !id.includes(q)) continue;
    const d = el('div', {}, `<span class="swatch" style="background:${blockColor(id)}"></span>${id.replace('minecraft:', '')}`);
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
function addPanel(id, title) {
  const b = el('button', { textContent: title }); b.dataset.tab = id;
  b.onclick = () => setTab(id); $('#tabs').append(b);
  const p = el('div', { className: 'panel' }); p.dataset.tab = id; $('#panels').append(p);
  panels[id] = { el: p, title };
  return panels[id];
}
function setTab(id) {
  state.tab = id;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === id));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.dataset.tab === id));
  const gp = panels[id];
  if (gp?.gen) refreshPreview(); else clearPreview();
  if (id === 'view') renderMaterials();
  if (id === 'fill') panels.fill.refreshList();
}

const MODE_FIELD = { k: 'mode', l: 'Операція (як у Fusion)', t: 's', w: 3, o: [['add', '➕ Додати (Join)'], ['sub', '➖ Вирізати (Cut)'], ['replace', '🎨 Замінити існуючі блоки'], ['intersect', '∩ Перетин (лишити тільки всередині)']] };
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
    for (const [name, vals] of presets) { const b = el('button', { className: 'preset', textContent: name }); b.onclick = () => { p.form.set(vals); refreshPreview(); if (state.previewBounds) view.frame(state.previewBounds); }; pr.append(b); }
    p.el.append(el('h4', { textContent: 'Шаблони' }), pr);
  }
  p.form = buildForm([...fields, MODE_FIELD], () => schedulePreview());
  p.el.append(p.form.el);
  p.info = el('div', { className: 'info' }, '—');
  const btns = el('div', { className: 'btns' });
  const apply = el('button', { className: 'primary', textContent: 'Застосувати (Enter)' }); apply.onclick = applyPreview;
  const pick = el('button', { textContent: 'Позиція з кліку (O)' }); pick.onclick = () => setTool('point');
  const center = el('button', { textContent: 'До виділення' }); center.onclick = () => {
    if (!state.sel) return msg('Немає виділення', true);
    const s = O.boxSize(state.sel); const v = { x: state.sel.min[0], y: state.sel.min[1], z: state.sel.min[2] };
    if ('sx' in p.form.inputs) Object.assign(v, { sx: s[0], sy: s[1], sz: s[2] });
    p.form.set(v); refreshPreview();
  };
  const applySel = el('button', { textContent: 'Застосувати й виділити', title: 'Після цього фігуру можна рухати стрілками' });
  applySel.onclick = () => applyPreview(true);
  btns.append(apply, applySel, pick, center);
  p.el.append(btns, nudgePad((axis, d) => nudgePreview(axis, d), 'Рух фігури'), p.info);
  p.gen = gen;
  return p;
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
genPanel('shape3d', 'Фігури 3D',
  'Тіла задаються <b>мінімальним кутом і розміром у блоках</b>. Блок належить фігурі, якщо його центр задовольняє рівняння — тому парні й непарні розміри симетричні. "Розріз" лишає половину (напр. купол = верхня половина еліпсоїда), а площина розрізу проходить через крайній ряд.',
  [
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
  ],
  v => S.rasterize(S.primitiveShape(v)),
  [
    ['Купол Ø31', { type: 'ellipsoid', sx: 31, sy: 16, sz: 31, cut: 'top', fill: 'shell', t: 1 }],
    ['Еліпсоїдний ангар 41×20×61', { type: 'ellipsoid', sx: 41, sy: 20, sz: 61, cut: 'top', fill: 'shell', t: 1 }],
    ['Тунель-арка (циліндр)', { type: 'cylinder', axis: 'z', sx: 25, sy: 13, sz: 40, cut: 'top', fill: 'shell', t: 1, open: true }],
    ['Сфера Ø21', { type: 'ellipsoid', sx: 21, sy: 21, sz: 21, cut: 'none', fill: 'shell', t: 1 }],
    ['Градирня', { type: 'hyperboloid', axis: 'y', sx: 31, sy: 40, sz: 31, ratio: 0.6, cut: 'none', fill: 'shell', t: 1, open: true }],
    ['Тор', { type: 'torus', axis: 'y', sx: 31, sy: 7, sz: 31, cut: 'none', fill: 'solid' }],
    ['Конус', { type: 'cone', axis: 'y', sx: 21, sy: 20, sz: 21, ratio: 0, cut: 'none', fill: 'solid' }],
    ['Хвиляста стеля', { type: 'wave', sx: 40, sy: 6, sz: 30, amp: 2.5, wlx: 20, wlz: 0, fill: 'shell', t: 1 }],
  ]);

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

/* ------------------------------------------------------------------ selection ops */
{
  const p = addPanel('select', 'Виділення');
  p.el.innerHTML = `
    <div class="note">Інструмент <b>Виділення (S)</b>: два кліки в сцені. Або введіть координати вручну.</div>
    <div class="row">Від <input type="number" id="s0x"><input type="number" id="s0y"><input type="number" id="s0z"></div>
    <div class="row">До&nbsp; <input type="number" id="s1x"><input type="number" id="s1y"><input type="number" id="s1z"></div>
    <div class="btns"><button id="selAll">Усе</button><button id="selNone">Скинути (Esc)</button><button id="selInvertMask">Лише блоки в рамці</button></div>
    <div id="selNudge"></div>
    <h4>Заповнення</h4>
    <div class="btns">
      <button id="opFill">Заповнити</button><button id="opClear" class="danger">Видалити (Del)</button>
      <button id="opReplace">Замінити всі → поточний</button>
      <button id="opWalls">Стіни</button><button id="opFrame">Каркас (ребра)</button><button id="opShellBox">Коробка</button>
    </div>
    <div class="row">Порожнина, товщина <input type="number" id="hollowT" value="1"><label><input type="checkbox" id="hollowThick"> щільна</label><button id="opHollow">Зробити порожнистим</button></div>
    <h4>Буфер</h4>
    <div class="btns"><button id="opCopy">Копіювати (Ctrl+C)</button><button id="opCut">Вирізати (Ctrl+X)</button><button id="opPaste">Вставити в мін. кут виділення (Ctrl+V)</button></div>
    <h4>Перетворення</h4>
    <div class="row">Зсув <input type="number" id="mvx" value="0"><input type="number" id="mvy" value="0"><input type="number" id="mvz" value="0"><label><input type="checkbox" id="mvCopy"> копія</label><button id="opMove">Перемістити</button></div>
    <div class="row">Поворот навколо <select id="rotAxis"><option value="1">Y</option><option value="0">X</option><option value="2">Z</option></select>
      <select id="rotTimes"><option value="1">90°</option><option value="2">180°</option><option value="3">270°</option></select><button id="opRotate">Повернути</button></div>
    <div class="row">Дзеркало по <select id="mirAxis"><option value="0">X</option><option value="2">Z</option><option value="1">Y</option></select>
      <select id="mirMode"><option value="inplace">на місці</option><option value="copy">копія поруч</option><option value="copyShared">копія зі спільним рядом (непарна симетрія)</option></select><button id="opMirror">Віддзеркалити</button></div>
    <div class="row">Масштаб × <input type="number" id="scaleK" value="2" min="1"><button id="opScale">Збільшити</button></div>
    <h4>Масиви (Pattern)</h4>
    <div class="row">Лінійний: к-сть <input type="number" id="lpN" value="4"> крок <input type="number" id="lpx" value="0"><input type="number" id="lpy" value="0"><input type="number" id="lpz" value="8"><button id="opLinear">Створити</button></div>
    <div class="row">Круговий (вісь Y): к-сть <input type="number" id="cpN" value="6"> кут <input type="number" id="cpA" value="360"><br>центр X <input type="number" id="cpX" value="0" step="0.5"> Z <input type="number" id="cpZ" value="0" step="0.5"><button id="cpCenter">центр виділення</button><button id="opCircular">Створити</button></div>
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
  $('#selInvertMask').onclick = need(() => setSel(O.maskSelection(grid.list({ min: state.sel.min, max: state.sel.max }))));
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
  $('#opMove').onclick = need(() => setSel(O.moveBox(grid, state.sel, [num('mvx'), num('mvy'), num('mvz')].map(Math.round), $('#mvCopy').checked)));
  $('#opRotate').onclick = need(() => setSel(O.rotateBox(grid, state.sel, +$('#rotAxis').value, +$('#rotTimes').value, false)));
  $('#opMirror').onclick = need(() => setSel(O.mirrorBox(grid, state.sel, +$('#mirAxis').value, $('#mirMode').value)));
  $('#opScale').onclick = need(() => setSel(O.scaleBox(grid, state.sel, num('scaleK'))));
  $('#opLinear').onclick = need(() => O.linearPattern(grid, state.sel, Math.max(1, num('lpN') | 0), [num('lpx'), num('lpy'), num('lpz')].map(Math.round)));
  $('#cpCenter').onclick = need(() => { $('#cpX').value = (state.sel.min[0] + state.sel.max[0] + 1) / 2; $('#cpZ').value = (state.sel.min[2] + state.sel.max[2] + 1) / 2; });
  $('#opCircular').onclick = need(() => O.circularPattern(grid, state.sel, Math.max(1, num('cpN') | 0), num('cpX'), num('cpZ'), num('cpA') || 360));
}
/** arrows: move the selection (move/select tool) or else the shape preview of the open tab */
function nudgeAny(axis, d) {
  if ((state.tool === 'move' || state.tool === 'select' || !panels[state.tab]?.gen) && state.sel) moveSel(axis, d);
  else if (!nudgePreview(axis, d) && state.sel) moveSel(axis, d);
}
function moveSel(axis, d) {
  if (!state.sel) return;
  const v = [0, 0, 0]; v[axis] = d;
  setSel(O.moveBox(grid, state.sel, v, false));
}
function copySel() { state.clip = O.copyBox(grid, state.sel); msg(`Скопійовано ${state.clip.blocks.length} блоків`); }
function pasteAt(at) { if (!state.clip) return msg('Буфер порожній', true); setSel(O.paste(grid, state.clip, at)); }

function setSel(box) {
  state.sel = box; view.setSelection(box);
  const ids = ['s0x', 's0y', 's0z', 's1x', 's1y', 's1z'];
  ids.forEach((id, i) => { $('#' + id).value = box ? (i < 3 ? box.min[i] : box.max[i - 3]) : ''; });
  $('#selInfo').innerHTML = box ? (box.mask ? `Виділена фігура: <b>${box.mask.size}</b> блоків, габарит <b>${O.boxSize(box).join(' × ')}</b>` : `Розмір <b>${O.boxSize(box).join(' × ')}</b>, блоків всередині: <b>${grid.list(box).length}</b>`) : 'Немає виділення';
  updateStatus();
}

/* ------------------------------------------------------------------ import (CAD / schematics) */
{
  const p = addPanel('import', 'Імпорт');
  p.el.append(el('div', { className: 'note' }, `
    <b>З Fusion 360:</b> тіло → ПКМ → <i>Save as Mesh</i> (STL/OBJ) — модель вокселізується в блоки.
    Ескіз → ПКМ → <i>Save as DXF</i> — контур растеризується на площину (з видавлюванням).<br>
    <b>Схематики:</b> .nbt (Create/ванільні), .schem (WorldEdit), .litematic.`));
  const fileBtn = el('button', { className: 'primary', textContent: 'Вибрати файл…' });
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
  const ap = el('button', { className: 'primary', textContent: 'Застосувати (Enter)' }); ap.onclick = applyPreview;
  const pk = el('button', { textContent: 'Позиція з кліку (O)' }); pk.onclick = () => setTool('point');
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
{
  const p = addPanel('fill', 'Заповнення');
  p.el.append(el('h4', { textContent: 'Розумна заливка по контуру' }), el('div', { className: 'note' },
    'Заливає простір, <b>замкнений існуючими блоками</b>, будь-якої форми (еліпс, арка, купол). ' +
    '"Зрізи" — кожен шар окремо: напр. для ребер ангара вздовж Z оберіть <b>Z</b>, і кожне ребро заллється по своєму контуру. ' +
    '"Основа закрита" — низ області вважається стіною, тому арка/купол на землі теж заливається. Працює в межах виділення (або всієї моделі).'));
  fillForm = buildForm([
    { k: 'axis', l: 'Режим', t: 's', w: 3, o: [['z', 'Зрізи ⟂ Z (контури в площині XY)'], ['x', 'Зрізи ⟂ X (контури в площині ZY)'], ['y', 'Зрізи ⟂ Y (горизонтальні контури)'], ['3d', '3D — замкнені об\'єми']] },
    { k: 'floor', l: 'Основа закрита (низ області = стіна)', t: 'c', d: true },
    { k: 'plane', l: 'Площина для інструмента Заливка (G)', t: 's', w: 3, o: [['xy', 'XY'], ['zy', 'ZY'], ['xz', 'XZ (горизонтальна)'], ['3d', '3D']] },
  ]);
  p.el.append(fillForm.el);
  const b1 = el('div', { className: 'btns' });
  const go = el('button', { className: 'primary', textContent: 'Залити замкнені області' });
  go.onclick = () => guard(() => {
    const f = fillOpts();
    const box = state.sel ? { min: state.sel.min, max: state.sel.max } : grid.bounds();
    if (!box) return msg('Немає блоків', true);
    const n = O.fillEnclosed(grid, box, f.axis, f.floor, blk());
    msg(n ? `Залито ${n} блоків` : 'Не знайдено замкнених областей — перевірте режим/виділення', !n);
  });
  const tool = el('button', { textContent: 'Інструмент Заливка (G)' }); tool.onclick = () => setTool('fill');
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
    { k: 'dither', l: 'Розмиття переходу', t: 'n', d: 0.6, step: 0.1, show: v => v.type === 'gradient' },
    { k: 'seed', l: 'Seed', t: 'n', d: 1, step: 1, show: v => v.type === 'mix' || v.type === 'gradient' },
  ], () => syncPattern());
  p.el.append(patForm.el);
  const b2 = el('div', { className: 'btns' });
  const add = el('button', { textContent: '+ поточний блок у список' });
  add.onclick = () => { const v = patForm.get(); patForm.set({ list: (v.list.trim() ? v.list.trim() + '\n' : '') + state.block.replace('minecraft:', '') + ' 10' }); syncPattern(); };
  const yAuto = el('button', { textContent: 'Висота з виділення/моделі' });
  yAuto.onclick = () => { const b = state.sel || grid.bounds(); if (b) { patForm.set({ y0: b.min[1], y1: b.max[1] }); syncPattern(); } };
  b2.append(add, yAuto); p.el.append(b2);

  p.el.append(el('h4', { textContent: 'Перефарбування (у виділенні або всій моделі)' }));
  const b3 = el('div', { className: 'btns' });
  const scope = () => state.sel || grid.bounds();
  const rAll = el('button', { textContent: 'Перефарбувати все' }); rAll.onclick = () => guard(() => { const b = scope(); if (b) O.replaceInBox(grid, b, null, blk()); });
  const rSurf = el('button', { textContent: 'Лише поверхню' }); rSurf.onclick = () => guard(() => { const b = scope(); if (b) O.replaceInBox(grid, b, null, blk(), true); });
  b3.append(rAll, rSurf); p.el.append(b3);
  const row = el('div', { className: 'row' }, 'Замінити тип ');
  const from = el('input', { placeholder: 'minecraft:stone', spellcheck: false }); from.setAttribute('list', 'paletteList'); from.style.flex = '1';
  const dl = el('datalist', { id: 'paletteList' });
  const rep = el('button', { textContent: '→ поточний' });
  rep.onclick = () => guard(() => { const b = scope(); if (b && from.value.trim()) O.replaceInBox(grid, b, normalizeId(from.value), blk()); });
  row.append(from, rep, dl); p.el.append(row, el('div', { className: 'note' }, 'Підказка: піпеткою (I) виберіть блок, який хочете замінити, скопіюйте його id сюди, потім виберіть новий блок.'));
  p.refreshList = () => { dl.innerHTML = grid.palette.map(id => `<option value="${id}">`).join(''); };
}
function syncPattern() {
  const v = patForm.get();
  state.usePattern = v.use; state.pattern = { ...v, axis: +v.axis };
  $('#curBlock').classList.toggle('pattern', state.usePattern);
  if (state.preview) refreshPreview();
}
syncPattern();

/* ------------------------------------------------------------------ view / info */
{
  const p = addPanel('view', 'Вигляд');
  p.el.innerHTML = `
    <h4>Пошарово (для будівництва в грі)</h4>
    <div class="row"><label><input type="checkbox" id="sliceOn"> обмежити висоту</label><label><input type="checkbox" id="sliceOnly"> лише один шар</label></div>
    <div class="row">Y = <input type="number" id="sliceY" value="0"> <button id="sliceDn">▼</button><button id="sliceUp">▲</button></div>
    <input type="range" id="sliceRange" min="-64" max="320" value="0" style="width:100%">
    <div class="note">У режимі "лише один шар" клік по сітці ставить блоки на цей шар.</div>
    <h4>Сцена</h4>
    <div class="row">Розмір сітки <input type="number" id="gridN" value="128" step="16"><button id="gridApply">OK</button></div>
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
  $('#gridApply').onclick = () => view.setGridSize(+$('#gridN').value || 128);
}
function renderMaterials() {
  const box = state.sel;
  const list = grid.materials(box);
  $('#matScope').textContent = box ? '(у виділенні)' : '(уся модель)';
  const total = list.reduce((a, b) => a + b[1], 0);
  $('#materials').innerHTML = list.map(([id, n]) =>
    `<div class="mat"><span><span class="swatch" style="background:${blockColor(id)}"></span>${id.replace('minecraft:', '')}</span><span>${n} <span class="note">(${Math.floor(n / 64)}ст + ${n % 64})</span></span></div>`).join('')
    + `<div class="mat"><b>Разом</b><b>${total}</b></div>`;
}

/* ------------------------------------------------------------------ help */
{
  const p = addPanel('help', 'Довідка');
  p.el.innerHTML = `<div class="help">
  <h4>Керування</h4>
  <ul>
    <li><b>ПКМ</b> — обертати камеру, <b>СКМ</b> — панорама, <b>колесо</b> — масштаб</li>
    <li><b>ЛКМ</b> — дія інструмента. Ламати/Фарбувати працюють протягуванням.</li>
    <li>B ставити · E ламати · P фарбувати · I піпетка · S виділення · M переміщення · G заливка · L лінія · O точка фігури</li>
    <li><b>Переміщення фігури:</b> інструмент M → клік по блоку виділяє всю зв'язну фігуру; <kbd class="k">←↑→↓</kbd> рухають по горизонталі відносно камери, <kbd class="k">PgUp/PgDn</kbd> або <kbd class="k">Ctrl+↑↓</kbd> — по Y, Shift — крок 5. Або кнопка "Застосувати й виділити" у фігурі.</li>
    <li>Стрілки без виділення рухають <b>попередній перегляд</b> фігури у відкритій вкладці.</li>
    <li><b>H</b> — сховати/показати перегляд фігури, <b>Esc</b> — сховати перегляд / скинути виділення, <b>[</b> і <b>]</b> — сховати ліву/праву панель. Праву панель можна розширити, потягнувши за її край.</li>
    <li>Ctrl+Z / Ctrl+Y — скасувати/повторити, Ctrl+C/X/V — буфер, Del — видалити виділене, F — показати все, Enter — застосувати фігуру</li>
  </ul>
  <h4>Як працюють фігури</h4>
  <p>Кожна фігура — це нерівність у координатах центрів блоків. Порожнисті тіла будуються морфологічною ерозією: залишаються блоки на відстані ≤ t від зовнішнього простору, тому оболонка завжди суцільна для будь-якої форми (еліпс, парабола, ланцюгова лінія).</p>
  <p>Операції <b>Додати / Вирізати / Замінити / Перетин</b> — це булеві операції, як Join/Cut/Intersect у Fusion. Наприклад: ангар = напівеліптична арка (Додати) + вирізати ворота прямокутником (Вирізати).</p>
  <h4>Як перенести в Minecraft (NeoForge 1.21.1)</h4>
  <ol>
    <li><b>Create:</b> Експорт → <code>.nbt</code>. Покладіть файл у <code>.minecraft/schematics/</code>. У грі: <i>Schematic Table</i> + порожня схема → вибрати файл → покласти схему → <i>Schematicannon</i> з матеріалами.</li>
    <li><b>Миттєво, без модів:</b> той самий <code>.nbt</code> покладіть у <code>saves/&lt;світ&gt;/generated/minecraft/structures/назва.nbt</code>, потім у грі <code>/place template minecraft:назва ~ ~ ~</code>. Розмір не обмежений 48 блоками.</li>
    <li><b>WorldEdit / FAWE / Litematica:</b> Експорт → <code>.schem</code> у <code>config/worldedit/schematics/</code>, потім <code>//schem load назва</code> і <code>//paste</code>.</li>
    <li><b>Датапак:</b> Експорт → <code>.mcfunction</code>, будує від позиції гравця.</li>
  </ol>
  <p class="note">Проект автоматично зберігається в браузері. Для бекапу — "Зберегти" (.json).</p>
  </div>`;
}
setTab('shape3d');

/* ------------------------------------------------------------------ viewport interaction */
const canvas = view.renderer.domElement;
canvas.addEventListener('contextmenu', e => e.preventDefault());
let lastHover = null;

function targetFor(h, tool) {
  if (!h) return null;
  switch (tool) {
    case 'place': case 'line': case 'point': return h.place;
    case 'erase': case 'paint': case 'pick': case 'move': return h.block;
    case 'fill': return h.block && state.shiftDown ? h.block : h.place;
    case 'select': return h.block || h.place;
  }
  return null;
}

canvas.addEventListener('pointermove', e => {
  const h = view.pick(e.clientX, e.clientY); lastHover = h;
  const t = targetFor(h, state.tool);
  state.shiftDown = e.shiftKey;
  const colors = { move: '#ffb02e', fill: '#7dffe0', place: '#7dff9a', erase: '#ff5a5a', paint: '#ffd43b', pick: '#ffffff', select: '#ffb02e', line: '#4fc3ff', point: '#c77dff' };
  view.setHover(t, colors[state.tool]);
  $('#stCursor').textContent = t ? `X ${t[0]}  Y ${t[1]}  Z ${t[2]}` + (h.block ? `  · ${grid.get(...h.block) || ''}` : '') : '—';
  if (state.tool === 'select' && state.selStart && t) view.setSelection(O.normBox(state.selStart, t));
  if (state.tool === 'line' && state.lineStart && t) view.setGhost(S.line3D(state.lineStart, t), '#4fc3ff');
  if (state.dragging && t && (e.buttons & 1)) {
    if (state.tool === 'erase') { grid.set(...t, null); grid.emit(); }
    if (state.tool === 'paint') { grid.set(...t, blkAt(...t)); grid.emit(); }
  }
});

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  state.shiftDown = e.shiftKey;
  const h = view.pick(e.clientX, e.clientY);
  const t = targetFor(h, state.tool);
  if (!t) return;
  switch (state.tool) {
    case 'place': grid.set(t[0], t[1], t[2], blkAt(...t)); break;
    case 'erase': case 'paint':
      grid.begin(); state.dragging = true; canvas.setPointerCapture(e.pointerId);
      grid.set(t[0], t[1], t[2], state.tool === 'erase' ? null : blkAt(...t)); grid.emit();
      break;
    case 'pick': { const id = grid.get(...t); if (id) { setBlock(id); renderPalette(); msg('Вибрано ' + id); } break; }
    case 'select':
      if (!state.selStart) { state.selStart = t; view.setSelection(O.normBox(t, t)); }
      else { setSel(O.normBox(state.selStart, t)); state.selStart = null; }
      break;
    case 'move': {
      const list = O.connectedBlocks(grid, t, e.altKey);
      if (e.shiftKey && state.sel?.mask) { for (const k of state.sel.mask) list.push(unkey(k)); }
      setSel(O.maskSelection(list));
      msg(`Виділено фігуру: ${state.sel.mask.size} блоків. Стрілки / PgUp / PgDn — рух, Ctrl+C — копія, Del — видалити`);
      break;
    }
    case 'fill': guard(() => {
      const f = fillOpts();
      const bounds = state.sel ? { min: state.sel.min, max: state.sel.max } : grid.bounds();
      const n = O.bucketFill(grid, t, f.plane, bounds, f.floor, blk(), e.shiftKey && !!h.block);
      msg(`Залито ${n} блоків`);
    }); break;
    case 'line':
      if (!state.lineStart) state.lineStart = t;
      else { O.applyPositions(grid, S.line3D(state.lineStart, t), 'add', blk(), 'Лінія'); state.lineStart = t; msg('Лінія. Наступний клік продовжить, Esc — завершити'); }
      break;
    case 'point': {
      const p = panels[state.tab];
      if (p?.form?.inputs?.x) { p.form.set({ x: t[0], y: t[1], z: t[2] }); refreshPreview(); msg(`Позиція: ${t.join(', ')}`); }
      else msg('Відкрийте вкладку фігури/ескізу/кривої/імпорту', true);
      setTool('place');
      break;
    }
  }
});
const endDrag = () => { if (state.dragging) { state.dragging = false; grid.commit(state.tool === 'erase' ? 'Ламати' : 'Фарбувати'); } };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

/* ------------------------------------------------------------------ keyboard */
window.addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  const ctrl = e.ctrlKey || e.metaKey;
  // physical key (works on any keyboard layout, e.g. Ukrainian)
  const k = e.code && e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.key.toLowerCase();
  if (ctrl && k === 'z' && !typing) { e.preventDefault(); e.shiftKey ? grid.redo() : grid.undo(); return; }
  if (ctrl && k === 'y' && !typing) { e.preventDefault(); grid.redo(); return; }
  if (ctrl && k === 's') { e.preventDefault(); saveProject(); return; }
  if (typing) { if (e.key === 'Enter' && tag !== 'TEXTAREA' && panels[state.tab]?.gen) { e.preventDefault(); refreshPreview(); applyPreview(); } return; }
  if (ctrl && k === 'c' && state.sel) { copySel(); return; }
  if (ctrl && k === 'x' && state.sel) { copySel(); O.clearBox(grid, state.sel, 'Вирізати'); return; }
  if (ctrl && k === 'v') { const at = lastHover ? targetFor(lastHover, 'place') : state.sel?.min; pasteAt(at || [0, 0, 0]); return; }
  if (ctrl && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); nudgeAny(1, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : 1)); return; }
  if (ctrl) return;
  const map = { b: 'place', e: 'erase', p: 'paint', i: 'pick', s: 'select', m: 'move', g: 'fill', l: 'line', o: 'point' };
  if (map[k]) { setTool(map[k]); return; }
  if (k === 'f') view.frame(state.sel || undefined);
  if (k === 'h') { setPreviewHidden(!state.previewHidden); return; }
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
  if (e.key === 'Escape') { if (state.preview && !state.previewHidden && !state.sel) { setPreviewHidden(true); return; } state.selStart = null; state.lineStart = null; if (state.tool === 'line') view.setGhost(null); setSel(null); if (panels[state.tab]?.gen) refreshPreview(); }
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
function askName(def) { const n = prompt('Назва файлу (латиницею, без пробілів — для /place template):', def || projectName()); if (n) localStorage.setItem('schematica.name', n); return n ? n.replace(/[^\w\-]+/g, '_').toLowerCase() : null; }
function exportList() { return $('#expSel').checked && state.sel ? grid.list(state.sel) : grid.list(); }
function saveProject() { download(JSON.stringify(grid.toJSON()), projectName() + '.schematica.json', 'application/json'); msg('Проект збережено'); }

const ACTIONS = {
  new: () => { if (grid.count && !confirm('Очистити все? (можна скасувати Ctrl+Z)')) return; grid.clearAll('Новий проект'); setSel(null); },
  open: () => openFile(['.json', '.nbt', '.schem', '.litematic', '.stl', '.obj', '.dxf']),
  save: saveProject,
  'exp-nbt': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportStructureNbt(exportList()), n + '.nbt'); msg('Експортовано .nbt (DataVersion 3955, 1.21.1)'); }),
  'exp-nbt-air': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportStructureNbt(exportList(), { includeAir: true }), n + '.nbt'); msg('Експортовано .nbt з повітрям'); }),
  'exp-schem': () => guardA(async () => { const n = askName(); if (!n) return; download(await exportSponge(exportList()), n + '.schem'); msg('Експортовано .schem (Sponge v3)'); }),
  'exp-mcf': () => guard(() => { const n = askName(); if (!n) return; download(exportMcfunction(exportList()), n + '.mcfunction', 'text/plain'); }),
  'exp-mat': () => {
    const l = grid.materials($('#expSel').checked ? state.sel : null);
    download(l.map(([id, n]) => `${id}\t${n}\t${Math.floor(n / 64)} stacks + ${n % 64}`).join('\n'), projectName() + '_materials.txt', 'text/plain');
  },
  'exp-png': () => { view.render(); view.renderer.domElement.toBlob(b => download(b, projectName() + '.png')); },
  undo: () => grid.undo(), redo: () => grid.redo(),
  'view-iso': () => view.view('iso'), 'view-top': () => view.view('top'), 'view-front': () => view.view('front'), 'view-side': () => view.view('side'),
  frame: () => view.frame(state.sel || undefined),
};
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => ACTIONS[b.dataset.act]?.()));

function openFile(exts) {
  const inp = $('#fileInput'); inp.accept = exts.join(','); inp.value = '';
  inp.onchange = () => { const f = inp.files[0]; if (f) guardA(() => loadFile(f)); };
  inp.click();
}

async function loadFile(f) {
  const name = f.name, ext = name.toLowerCase().split('.').pop();
  const buf = await f.arrayBuffer();
  if (ext === 'json') {
    const data = JSON.parse(new TextDecoder().decode(buf));
    if (grid.count && !confirm('Замінити поточний проект?')) return;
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
  p.fileInfo.innerHTML = `<b>${name}</b> — ` + (data.kind === 'mesh' ? `${(data.tris.length / 9).toLocaleString('uk')} трикутників` : data.kind === 'dxf' ? `${data.polys.length} контурів` : `${data.format}, ${data.blocks.length.toLocaleString('uk')} блоків`);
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
$('#togglePreview').classList.add('on-state');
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
  if (saved) { grid.loadJSON(JSON.parse(saved), 'Автозбереження'); grid.undoStack.length = 0; renderPalette(); view.frame(); }
} catch (e) { console.warn('autosave restore failed', e); }
updateStatus();

// expose for debugging
window.schematica = { grid, view, state, S, O };
