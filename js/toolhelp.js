// Rich tooltips for the tool buttons of the left panel: a small picture of what the tool does,
// how to use it and its keys. Texts are in all three UI languages here (like info.js), so the
// page translator leaves the tooltip alone (data-notr).
import { LANG } from './i18n.js';
import * as D2 from './draw2d.js';

/* ------------------------------------------------------------------ pictures
   A tiny 2D "side view" of blocks: W × H cells, each cell = one block. Pictures are plain SVG. */
const W = 16, H = 9, C = 11;
const COL = {
  '#': '#8c8c8c', g: '#5d9b3a', d: '#7a5534', w: '#b08a52', l: '#6b4f2e', b: '#a0503d', G: '#a9d7e6', y: '#e2c23b',
  s: '#b7b7b7', q: '#e9e4d6', c: '#3fc8c0', o: '#ffb02e',
};
const ACC = '#4fc3ff', SEL = '#ffb02e', RUL = '#ffd43b', PNT = '#c77dff', BAD = '#ff5a5a', OK = '#7dff9a';
const cx = u => u * C + C / 2, cy = w => w * C + C / 2;

function cellSvg(u, w, fill, extra = '') {
  return `<rect x="${u * C + 0.5}" y="${w * C + 0.5}" width="${C - 1}" height="${C - 1}" rx="1.5" fill="${fill}" ${extra}/>` +
    `<path d="M${u * C + 1.5} ${w * C + C - 2}V${w * C + 1.5}H${u * C + C - 2}" stroke="#ffffff38" fill="none"/>`;
}
const ghost = (u, w, col) => `<rect x="${u * C + 0.5}" y="${w * C + 0.5}" width="${C - 1}" height="${C - 1}" rx="1.5" fill="${col}55" stroke="${col}" stroke-width="1"/>`;
const cursor = (u, w) => { const x = u * C + C * 0.55, y = w * C + C * 0.55;
  return `<path d="M${x} ${y}l0 12l3.2-3l2.4 5l2-1l-2.4-4.8l4.4-.2z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/>`; };
const mark = (u, w, n, col = '#fff') => `<circle cx="${cx(u)}" cy="${cy(w)}" r="5.2" fill="#0d1014" stroke="${col}" stroke-width="1.3"/><text x="${cx(u)}" y="${cy(w) + 2.9}" font-size="8" font-weight="700" text-anchor="middle" fill="${col}" font-family="sans-serif">${n}</text>`;
const label = (x, y, t, col = RUL) => `<rect x="${x - t.length * 2.6 - 3}" y="${y - 7}" width="${t.length * 5.2 + 6}" height="11" rx="3" fill="#0d1014e0" stroke="${col}" stroke-width=".8"/><text x="${x}" y="${y + 1.5}" font-size="8" text-anchor="middle" fill="${col}" font-family="sans-serif">${t}</text>`;
const arrowLine = (x0, y0, x1, y1, col, dash = '') => {
  const a = Math.atan2(y1 - y0, x1 - x0), h = 5;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${col}" stroke-width="1.6" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` +
    `<path d="M${x1} ${y1}L${x1 - h * Math.cos(a - 0.45)} ${y1 - h * Math.sin(a - 0.45)}M${x1} ${y1}L${x1 - h * Math.cos(a + 0.45)} ${y1 - h * Math.sin(a + 0.45)}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`;
};
const ground = () => { const c = []; for (let u = 0; u < W; u++) { c.push([u, 8, 'd']); } return c; };
const box = (u0, w0, u1, w1, ch, hollow = false) => { const c = []; for (let u = u0; u <= u1; u++) for (let w = w0; w <= w1; w++) if (!hollow || u === u0 || u === u1 || w === w0 || w === w1) c.push([u, w, ch]); return c; };
/** a little house: plank walls, a glass window, a stone-brick roof line */
const house = (u0) => [...box(u0, 4, u0 + 5, 7, 'w'), [u0 + 2, 5, 'G'], [u0 + 3, 5, 'G'], ...box(u0 - 1, 3, u0 + 6, 3, 'b'), ...box(u0 + 1, 2, u0 + 4, 2, 'b')];
const line2 = (a, b) => { const out = [], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 0; i <= n; i++) out.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)]); return out; };
const circle2 = (c, r, filled) => { const out = [], R = r + 0.5, ins = (i, j) => i * i + j * j <= R * R;
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (ins(i, j) && (filled || !(ins(i + 1, j) && ins(i - 1, j) && ins(i, j + 1) && ins(i, j - 1)))) out.push([c[0] + i, c[1] + j]); return out; };

/** each picture: blocks (cells) + svg drawn on top */
const ART = {
  place: () => ({ cells: [...ground(), ...box(2, 5, 2, 7, 'l'), ...box(7, 7, 12, 7, '#'), [8, 6, 's'], [9, 6, 's'], [10, 6, 's']],
    top: ghost(3, 7, OK) + cursor(3, 7) + ghost(11, 6, OK) + arrowLine(cx(8) - 2, cy(5) - 1, cx(12), cy(5) - 1, OK, '3 2') + cursor(11, 6) }),
  erase: () => { const c = [...ground(), ...box(3, 3, 12, 7, 'b')].filter(([u, w]) => !(w === 5 && u >= 6 && u <= 8) && !(w === 4 && u === 7));
    return { cells: c, top: [[6, 5], [7, 5], [8, 5], [7, 4]].map(([u, w]) => `<rect x="${u * C + 0.5}" y="${w * C + 0.5}" width="${C - 1}" height="${C - 1}" fill="${BAD}22" stroke="${BAD}" stroke-dasharray="2 1.5"/><path d="M${u * C + 3} ${w * C + 3}l${C - 6} ${C - 6}m0 -${C - 6}l-${C - 6} ${C - 6}" stroke="${BAD}" stroke-width="1.2"/>`).join('') + cursor(8, 5) }; },
  paint: () => ({ cells: [...ground(), ...box(2, 2, 13, 7, '#').map(([u, w, ch]) => [u, w, u >= 6 && u <= 8 && w >= 3 && w <= 5 ? 'y' : ch])],
    top: `<rect x="${6 * C - 1}" y="${3 * C - 1}" width="${3 * C + 2}" height="${3 * C + 2}" fill="none" stroke="${RUL}" stroke-dasharray="3 2"/>` + cursor(7, 4) }),
  pick: () => ({ cells: [...ground(), ...box(2, 5, 3, 7, '#'), ...box(5, 4, 6, 7, 'l'), ...box(8, 6, 10, 7, 'w'), ...box(12, 5, 13, 7, 'b')],
    top: `<rect x="${5 * C - 1}" y="${5 * C - 1}" width="${C + 2}" height="${C + 2}" fill="none" stroke="#fff" stroke-width="1.5"/>` + cursor(5, 5) +
      arrowLine(cx(7), cy(2), cx(11) - 2, cy(2), '#fff', '3 2') + `<rect x="${11 * C + 2}" y="${1 * C}" width="${2 * C - 2}" height="${2 * C - 2}" rx="3" fill="${COL.l}" stroke="#fff"/>` }),
  select: () => ({ cells: [...ground(), ...house(4), ...box(13, 6, 14, 7, '#')],
    top: `<rect x="${2 * C}" y="${1 * C}" width="${10 * C}" height="${7 * C}" fill="${SEL}1c" stroke="${SEL}" stroke-width="1.5" stroke-dasharray="4 2"/>` + mark(2, 1, 1, SEL) + mark(11, 7, 2, SEL) + cursor(11, 7) }),
  move: () => ({ cells: [...ground(), ...house(1)], top: house(1).map(([u, w]) => `<rect x="${u * C + 0.5}" y="${w * C + 0.5}" width="${C - 1}" height="${C - 1}" fill="${SEL}40" stroke="${SEL}" stroke-width=".7"/>`).join('') +
      house(9).map(([u, w]) => ghost(u, w, ACC)).join('') + arrowLine(cx(6), cy(6), cx(10), cy(6), '#fff') }),
  fill: () => { const ring = circle2([8, 4], 3, false), all = circle2([8, 4], 3, true), k = new Set(ring.map(String));
    return { cells: [...ground(), ...ring.map(([u, w]) => [u, w, '#']), ...all.filter(p => !k.has(String(p))).map(([u, w]) => [u, w, 'c'])], top: cursor(8, 4) }; },
  line: () => ({ cells: [...ground(), ...line2([2, 7], [13, 2]).map(([u, w]) => [u, w, 's'])], top: mark(2, 7, 1, ACC) + mark(13, 2, 2, ACC) }),
  rect: () => ({ cells: [...ground(), ...box(3, 1, 12, 7, 's', true)], top: mark(3, 1, 1, ACC) + mark(12, 7, 2, ACC) }),
  circle: () => ({ cells: [...ground(), ...circle2([8, 4], 3, false).map(([u, w]) => [u, w, 's'])], top: mark(8, 4, 1, ACC) + mark(11, 4, 2, ACC) }),
  hex: () => ({ cells: [...ground(), ...D2.polygon([8, 4], 3, 6, 0, false).map(([u, w]) => [u, w, 's'])], top: mark(8, 4, 1, ACC) + mark(11, 4, 2, ACC) }),
  oct: () => ({ cells: [...ground(), ...D2.polygon([8, 4], 3, 8, Math.PI / 8, false).map(([u, w]) => [u, w, 's'])], top: mark(8, 4, 1, ACC) + mark(11, 4, 2, ACC) }),
  cross: () => ({ cells: [...ground(), ...D2.cross([4, 1], [11, 7], 1, 'x').map(([u, w]) => [u, w, 'q'])], top: mark(4, 1, 1, ACC) + mark(11, 7, 2, ACC) }),
  arrow: () => ({ cells: [...ground(), ...D2.arrow([2, 4], [13, 4], 1).map(([u, w]) => [u, w, 'q'])], top: mark(2, 4, 1, ACC) + mark(13, 4, 2, ACC) }),
  ruler: () => ({ cells: [...ground(), ...box(1, 6, 3, 7, '#'), ...box(7, 2, 9, 7, 's'), ...box(12, 5, 14, 7, '#')],
    top: `<path d="M${cx(2)} ${cy(5)}L${cx(8)} ${cy(1)}L${cx(13)} ${cy(4)}" stroke="${RUL}" stroke-width="1.6" fill="none"/>` +
      [[2, 5], [8, 1], [13, 4]].map(([u, w]) => `<circle cx="${cx(u)}" cy="${cy(w)}" r="2.6" fill="${RUL}"/>`).join('') +
      label((cx(2) + cx(8)) / 2 - 6, (cy(5) + cy(1)) / 2, '7.2') + label((cx(8) + cx(13)) / 2 + 6, (cy(1) + cy(4)) / 2, '5.8') + label(cx(13), cy(4) - 12, 'Σ 13') }),
  point: () => { const dome = circle2([9, 8], 4, false).filter(([, w]) => w <= 7);
    return { cells: ground(), top: dome.map(([u, w]) => ghost(u, w, ACC)).join('') + `<circle cx="${5 * C}" cy="${8 * C}" r="3.4" fill="${PNT}" stroke="#fff"/>` + cursor(5, 7) }; },
};

export function toolArt(id) {
  const a = ART[id]?.(); if (!a) return '';
  let s = `<svg class="tip-art" viewBox="0 0 ${W * C} ${H * C}" width="${W * C * 1.5}" height="${H * C * 1.5}" aria-hidden="true"><rect width="100%" height="100%" fill="#12161b"/>`;
  for (let u = 0; u <= W; u++) s += `<path d="M${u * C} 0V${H * C}" stroke="#ffffff08"/>`;
  for (let w = 0; w <= H; w++) s += `<path d="M0 ${w * C}H${W * C}" stroke="#ffffff08"/>`;
  for (const [u, w, ch] of a.cells) if (u >= 0 && u < W && w >= 0 && w < H) s += cellSvg(u, w, COL[ch] || ch);
  return s + (a.top || '') + '</svg>';
}

/* ------------------------------------------------------------------ texts
   name, how to use it (desc), extra hints (tips) and keys: [key, what it does] */
export const TOOL_HELP = {
  place: {
    uk: { name: 'Ставити', desc: 'Ставить поточний блок на грань під курсором або на сітку.', tips: ['Затисніть і ведіть — блоки малюються в площині першого блоку (одна дія для «Скасувати»).', 'Двері ставляться 1×2, ліжко 2×1; сходи й двері дивляться туди, куди ви; печі й скрині — фасадом до вас; факел на стіні стає настінним.'], keys: [['B', 'вибрати'], ['ЛКМ', 'поставити'], ['ЛКМ + тягнути', 'малювати']] },
    en: { name: 'Place', desc: 'Places the current block on the face under the cursor or on the grid.', tips: ['Hold and drag to draw blocks in the plane of the first one (one undo step).', 'Doors take 1×2, beds 2×1; stairs and doors face where you look, furnaces and chests face you, a torch on a wall becomes a wall torch.'], keys: [['B', 'select'], ['LMB', 'place'], ['LMB + drag', 'draw']] },
    ru: { name: 'Ставить', desc: 'Ставит текущий блок на грань под курсором или на сетку.', tips: ['Зажмите и ведите — блоки рисуются в плоскости первого блока (одно действие для «Отменить»).', 'Двери ставятся 1×2, кровать 2×1; ступеньки и двери смотрят туда, куда вы; печи и сундуки — фасадом к вам; факел на стене становится настенным.'], keys: [['B', 'выбрать'], ['ЛКМ', 'поставить'], ['ЛКМ + тянуть', 'рисовать']] },
    de: { name: 'Setzen', desc: 'Setzt den aktuellen Block auf die Fläche unter dem Mauszeiger oder auf das Raster.', tips: ['Gedrückt halten und ziehen — Blöcke werden in der Ebene des ersten gezeichnet (ein Rückgängig-Schritt).', 'Türen werden 1×2 gesetzt, Betten 2×1; Treppen und Türen schauen in deine Blickrichtung, Öfen und Truhen zu dir, eine Fackel an der Wand wird zur Wandfackel.'], keys: [['B', 'wählen'], ['LMT', 'setzen'], ['LMT + ziehen', 'zeichnen']] },
  },
  erase: {
    uk: { name: 'Ламати', desc: 'Видаляє блоки під курсором. Можна протягувати.', tips: ['Розмір пензля 1 / 3 / 5 / 9 — під інструментами.', 'Половинки дверей і ліжок видаляються разом.'], keys: [['E', 'вибрати'], ['ЛКМ + тягнути', 'ламати']] },
    en: { name: 'Erase', desc: 'Removes blocks under the cursor. You can drag.', tips: ['Brush size 1 / 3 / 5 / 9 — under the tools.', 'Both halves of doors and beds go together.'], keys: [['E', 'select'], ['LMB + drag', 'erase']] },
    ru: { name: 'Ломать', desc: 'Удаляет блоки под курсором. Можно протягивать.', tips: ['Размер кисти 1 / 3 / 5 / 9 — под инструментами.', 'Половинки дверей и кроватей удаляются вместе.'], keys: [['E', 'выбрать'], ['ЛКМ + тянуть', 'ломать']] },
    de: { name: 'Abbauen', desc: 'Entfernt Blöcke unter dem Mauszeiger. Ziehen geht auch.', tips: ['Pinselgröße 1 / 3 / 5 / 9 — unter den Werkzeugen.', 'Beide Hälften von Türen und Betten verschwinden zusammen.'], keys: [['E', 'wählen'], ['LMT + ziehen', 'abbauen']] },
  },
  paint: {
    uk: { name: 'Фарбувати', desc: 'Замінює блоки на поточний (або візерунок), не додаючи нових.', tips: ['<b>Пензель</b> 1 / 3 / 5 / 9 — протягуйте.', '<b>Грань</b> — уся видима поверхня того ж блоку в цій площині.', '<b>Фігура</b> — усі з\'єднані блоки того ж типу.'], keys: [['P', 'вибрати'], ['ЛКМ', 'фарбувати']] },
    en: { name: 'Paint', desc: 'Replaces blocks with the current one (or the pattern) without adding new ones.', tips: ['<b>Brush</b> 1 / 3 / 5 / 9 — drag.', '<b>Face</b> — the whole visible surface of the same block in that plane.', '<b>Shape</b> — all connected blocks of the same type.'], keys: [['P', 'select'], ['LMB', 'paint']] },
    ru: { name: 'Красить', desc: 'Заменяет блоки на текущий (или узор), не добавляя новых.', tips: ['<b>Кисть</b> 1 / 3 / 5 / 9 — протягивайте.', '<b>Грань</b> — вся видимая поверхность того же блока в этой плоскости.', '<b>Фигура</b> — все соединённые блоки того же типа.'], keys: [['P', 'выбрать'], ['ЛКМ', 'красить']] },
    de: { name: 'Färben', desc: 'Ersetzt Blöcke durch den aktuellen (oder das Muster), ohne neue hinzuzufügen.', tips: ['<b>Pinsel</b> 1 / 3 / 5 / 9 — ziehen.', '<b>Fläche</b> — die ganze sichtbare Fläche desselben Blocks in dieser Ebene.', '<b>Form</b> — alle verbundenen Blöcke derselben Art.'], keys: [['P', 'wählen'], ['LMT', 'färben']] },
  },
  pick: {
    uk: { name: 'Піпетка', desc: 'Клік по блоку в сцені — він стає поточним.', tips: ['Зручно, щоб продовжити будувати тим самим блоком або скопіювати його id для заміни.'], keys: [['I', 'вибрати'], ['ЛКМ', 'взяти блок']] },
    en: { name: 'Pick', desc: 'Click a block in the scene to make it the current one.', tips: ['Handy to keep building with the same block or to copy its id for Replace.'], keys: [['I', 'select'], ['LMB', 'take block']] },
    ru: { name: 'Пипетка', desc: 'Клик по блоку в сцене — он становится текущим.', tips: ['Удобно, чтобы продолжить строить тем же блоком или скопировать его id для замены.'], keys: [['I', 'выбрать'], ['ЛКМ', 'взять блок']] },
    de: { name: 'Pipette', desc: 'Klick auf einen Block in der Szene macht ihn zum aktuellen.', tips: ['Praktisch, um mit demselben Block weiterzubauen oder seine ID zum Ersetzen zu kopieren.'], keys: [['I', 'wählen'], ['LMT', 'Block nehmen']] },
  },
  fill: {
    uk: { name: 'Заливка', desc: 'Клік у порожнє місце всередині контуру — заливає простір, замкнений блоками будь-якої форми.', tips: ['Режим «Авто» заливає горизонтальний шар у місці кліку (навіть крізь дірку). Площина — у вкладці «Заповнення».', 'Shift+клік по блоку — перефарбувати зв\'язну область.'], keys: [['G', 'вибрати'], ['ЛКМ', 'залити'], ['Shift + ЛКМ', 'перефарбувати']] },
    en: { name: 'Fill', desc: 'Click an empty spot inside an outline — fills the space enclosed by blocks of any shape.', tips: ['"Auto" fills the horizontal layer where you click (even through a hole). The plane is set in the Fill tab.', 'Shift+click a block — repaint the connected area.'], keys: [['G', 'select'], ['LMB', 'fill'], ['Shift + LMB', 'repaint']] },
    ru: { name: 'Заливка', desc: 'Клик в пустое место внутри контура — заливает пространство, замкнутое блоками любой формы.', tips: ['Режим «Авто» заливает горизонтальный слой в месте клика (даже сквозь дыру). Плоскость — во вкладке «Заполнение».', 'Shift+клик по блоку — перекрасить связную область.'], keys: [['G', 'выбрать'], ['ЛКМ', 'залить'], ['Shift + ЛКМ', 'перекрасить']] },
    de: { name: 'Füllen', desc: 'Klick auf eine leere Stelle in einem Umriss — füllt den von Blöcken umschlossenen Raum, in jeder Form.', tips: ['„Auto“ füllt die waagerechte Schicht an der Klickstelle (auch durch ein Loch). Die Ebene steht im Reiter „Füllen“.', 'Shift+Klick auf einen Block — den verbundenen Bereich umfärben.'], keys: [['G', 'wählen'], ['LMT', 'füllen'], ['Shift + LMT', 'umfärben']] },
  },
  select: {
    uk: { name: 'Виділення', desc: 'Два кліки — два протилежні кути рамки.', tips: ['Ctrl+кліки — додати ще одну область; операції працюють з усіма.', 'Маніпулятор: W — рухати, R — повертати, <b>T — тягнути грані й міняти розмір рамки</b>.', 'Операції з виділенням — у вкладці «Виділення».'], keys: [['S', 'вибрати'], ['Ctrl + ЛКМ', 'додати область'], ['T', 'розмір'], ['Esc', 'скинути']] },
    en: { name: 'Select', desc: 'Two clicks — two opposite corners of the box.', tips: ['Ctrl+clicks add another area; operations act on all of them.', 'Manipulator: W moves, R turns, <b>T drags the faces to resize the box</b>.', 'Selection operations are in the Selection tab.'], keys: [['S', 'select'], ['Ctrl + LMB', 'add area'], ['T', 'resize'], ['Esc', 'clear']] },
    ru: { name: 'Выделение', desc: 'Два клика — два противоположных угла рамки.', tips: ['Ctrl+клики — добавить ещё одну область; операции работают со всеми.', 'Манипулятор: W — двигать, R — поворачивать, <b>T — тянуть грани и менять размер рамки</b>.', 'Операции с выделением — во вкладке «Выделение».'], keys: [['S', 'выбрать'], ['Ctrl + ЛКМ', 'добавить область'], ['T', 'размер'], ['Esc', 'сбросить']] },
    de: { name: 'Auswahl', desc: 'Zwei Klicks — zwei gegenüberliegende Ecken des Rahmens.', tips: ['Strg+Klicks fügen einen weiteren Bereich hinzu; Operationen wirken auf alle.', 'Manipulator: W verschiebt, R dreht, <b>T zieht die Flächen und ändert die Größe des Rahmens</b>.', 'Operationen mit der Auswahl — im Reiter „Auswahl“.'], keys: [['S', 'wählen'], ['Strg + LMT', 'Bereich hinzufügen'], ['T', 'Größe'], ['Esc', 'aufheben']] },
  },
  move: {
    uk: { name: 'Переміщення', desc: 'Клік по блоку виділяє всю з\'єднану фігуру — далі її можна рухати.', tips: ['Shift або Ctrl — додати ще фігуру, Alt — лише блоки того ж типу.', 'Стрілки ←↑→↓ і PgUp / PgDn рухають (Shift — по 5), або тягніть стрілки маніпулятора.', 'Блоки, над якими проїжджає фігура, не губляться.'], keys: [['M', 'вибрати'], ['←↑→↓', 'рух'], ['PgUp / PgDn', 'вгору / вниз'], ['Del', 'видалити']] },
    en: { name: 'Move', desc: 'Click a block to select the whole connected shape, then move it.', tips: ['Shift or Ctrl adds another shape, Alt takes only blocks of the same type.', 'Arrow keys and PgUp / PgDn move it (Shift — by 5), or drag the manipulator arrows.', 'Blocks the shape passes over are not lost.'], keys: [['M', 'select'], ['←↑→↓', 'move'], ['PgUp / PgDn', 'up / down'], ['Del', 'delete']] },
    ru: { name: 'Перемещение', desc: 'Клик по блоку выделяет всю связную фигуру — дальше её можно двигать.', tips: ['Shift или Ctrl — добавить ещё фигуру, Alt — только блоки того же типа.', 'Стрелки ←↑→↓ и PgUp / PgDn двигают (Shift — по 5), или тяните стрелки манипулятора.', 'Блоки, над которыми проезжает фигура, не теряются.'], keys: [['M', 'выбрать'], ['←↑→↓', 'движение'], ['PgUp / PgDn', 'вверх / вниз'], ['Del', 'удалить']] },
    de: { name: 'Verschieben', desc: 'Klick auf einen Block wählt die ganze verbundene Form aus — dann lässt sie sich verschieben.', tips: ['Shift oder Strg fügt eine weitere Form hinzu, Alt nimmt nur Blöcke derselben Art.', 'Pfeiltasten und Bild↑ / Bild↓ verschieben (Shift — um 5), oder ziehe die Pfeile des Manipulators.', 'Blöcke, über die die Form fährt, gehen nicht verloren.'], keys: [['M', 'wählen'], ['←↑→↓', 'verschieben'], ['Bild↑ / Bild↓', 'hoch / runter'], ['Entf', 'löschen']] },
  },
  line: {
    uk: { name: 'Лінія', desc: 'Клік — початок, наступний клік — кінець лінії з блоків.', tips: ['Кожен наступний клік продовжує ламану від останньої точки.', 'Esc або інший інструмент — завершити.'], keys: [['L', 'вибрати'], ['Esc', 'завершити']] },
    en: { name: 'Line', desc: 'Click the start, click again for the end of a line of blocks.', tips: ['Every next click continues the polyline from the last point.', 'Esc or another tool finishes it.'], keys: [['L', 'select'], ['Esc', 'finish']] },
    ru: { name: 'Линия', desc: 'Клик — начало, следующий клик — конец линии из блоков.', tips: ['Каждый следующий клик продолжает ломаную от последней точки.', 'Esc или другой инструмент — завершить.'], keys: [['L', 'выбрать'], ['Esc', 'завершить']] },
    de: { name: 'Linie', desc: 'Klick — Anfang, nächster Klick — Ende einer Linie aus Blöcken.', tips: ['Jeder weitere Klick setzt den Linienzug ab dem letzten Punkt fort.', 'Esc oder ein anderes Werkzeug beendet ihn.'], keys: [['L', 'wählen'], ['Esc', 'beenden']] },
  },
  rect: {
    uk: { name: 'Рамка', desc: 'Клік — перший кут, другий клік — протилежний кут.', tips: ['Малюється в площині грані, по якій клікнули: на підлозі чи на стіні.', '<b>Контур</b> або <b>Заповнена</b> — під інструментами.'], keys: [['K', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Rectangle', desc: 'Click the first corner, then the opposite corner.', tips: ['Drawn in the plane of the clicked face: on the floor or on a wall.', '<b>Outline</b> or <b>Filled</b> — under the tools.'], keys: [['K', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Рамка', desc: 'Клик — первый угол, второй клик — противоположный угол.', tips: ['Рисуется в плоскости грани, по которой кликнули: на полу или на стене.', '<b>Контур</b> или <b>Заполненная</b> — под инструментами.'], keys: [['K', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Rechteck', desc: 'Klick — erste Ecke, zweiter Klick — gegenüberliegende Ecke.', tips: ['Wird in der Ebene der angeklickten Fläche gezeichnet: auf dem Boden oder an einer Wand.', '<b>Umriss</b> oder <b>Gefüllt</b> — unter den Werkzeugen.'], keys: [['K', 'wählen'], ['Esc', 'abbrechen']] },
  },
  circle: {
    uk: { name: 'Коло', desc: 'Клік — центр, другий клік — радіус.', tips: ['Площина — грань, по якій клікнули.', '<b>Контур</b> або <b>Заповнене</b> — під інструментами.'], keys: [['C', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Circle', desc: 'Click the centre, then click for the radius.', tips: ['The plane is the clicked face.', '<b>Outline</b> or <b>Filled</b> — under the tools.'], keys: [['C', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Круг', desc: 'Клик — центр, второй клик — радиус.', tips: ['Плоскость — грань, по которой кликнули.', '<b>Контур</b> или <b>Заполненный</b> — под инструментами.'], keys: [['C', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Kreis', desc: 'Klick — Mitte, zweiter Klick — Radius.', tips: ['Die Ebene ist die angeklickte Fläche.', '<b>Umriss</b> oder <b>Gefüllt</b> — unter den Werkzeugen.'], keys: [['C', 'wählen'], ['Esc', 'abbrechen']] },
  },
  hex: {
    uk: { name: 'Шестикутник', desc: 'Клік — центр, другий клік — радіус.', tips: ['Контур або заповнений — під інструментами.'], keys: [['6', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Hexagon', desc: 'Click the centre, then click for the radius.', tips: ['Outline or filled — under the tools.'], keys: [['6', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Шестиугольник', desc: 'Клик — центр, второй клик — радиус.', tips: ['Контур или заполненный — под инструментами.'], keys: [['6', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Sechseck', desc: 'Klick — Mitte, zweiter Klick — Radius.', tips: ['Umriss oder gefüllt — unter den Werkzeugen.'], keys: [['6', 'wählen'], ['Esc', 'abbrechen']] },
  },
  oct: {
    uk: { name: 'Восьмикутник', desc: 'Клік — центр, другий клік — радіус.', tips: ['Зручно для веж і колон. Контур або заповнений — під інструментами.'], keys: [['8', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Octagon', desc: 'Click the centre, then click for the radius.', tips: ['Good for towers and columns. Outline or filled — under the tools.'], keys: [['8', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Восьмиугольник', desc: 'Клик — центр, второй клик — радиус.', tips: ['Удобно для башен и колонн. Контур или заполненный — под инструментами.'], keys: [['8', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Achteck', desc: 'Klick — Mitte, zweiter Klick — Radius.', tips: ['Gut für Türme und Säulen. Umriss oder gefüllt — unter den Werkzeugen.'], keys: [['8', 'wählen'], ['Esc', 'abbrechen']] },
  },
  cross: {
    uk: { name: 'Хрестик', desc: 'Клік — перший кут, другий клік — протилежний кут.', tips: ['Вид ✕ (діагоналі) або ✚ (прямий) і товщина 1–5 — під інструментами.'], keys: [['X', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Cross', desc: 'Click the first corner, then the opposite corner.', tips: ['Style ✕ (diagonals) or ✚ (straight) and thickness 1–5 — under the tools.'], keys: [['X', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Крестик', desc: 'Клик — первый угол, второй клик — противоположный угол.', tips: ['Вид ✕ (диагонали) или ✚ (прямой) и толщина 1–5 — под инструментами.'], keys: [['X', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Kreuz', desc: 'Klick — erste Ecke, zweiter Klick — gegenüberliegende Ecke.', tips: ['Art ✕ (diagonal) oder ✚ (gerade) und Dicke 1–5 — unter den Werkzeugen.'], keys: [['X', 'wählen'], ['Esc', 'abbrechen']] },
  },
  arrow: {
    uk: { name: 'Стрілка', desc: 'Клік — початок, другий клік — вістря.', tips: ['Товщина 1–5 — під інструментами. Зручно для вказівників на дорогах.'], keys: [['A', 'вибрати'], ['Esc', 'скасувати']] },
    en: { name: 'Arrow', desc: 'Click the start, then the tip.', tips: ['Thickness 1–5 — under the tools. Handy for signs on roads.'], keys: [['A', 'select'], ['Esc', 'cancel']] },
    ru: { name: 'Стрелка', desc: 'Клик — начало, второй клик — остриё.', tips: ['Толщина 1–5 — под инструментами. Удобно для указателей на дорогах.'], keys: [['A', 'выбрать'], ['Esc', 'отменить']] },
    de: { name: 'Pfeil', desc: 'Klick — Anfang, zweiter Klick — Spitze.', tips: ['Dicke 1–5 — unter den Werkzeugen. Praktisch für Wegweiser auf Straßen.'], keys: [['A', 'wählen'], ['Esc', 'abbrechen']] },
  },
  ruler: {
    uk: { name: 'Лінійка', desc: 'Кліками ставте скільки завгодно точок: видно довжину кожного відрізка, суму й відстані між точками.', tips: ['Наведіть на відрізок — з\'являться середина й чверті з координатами.', 'Перший Esc завершує вимір (лінія до курсора зникає, вимір лишається), другий — прибирає його. Клік після завершення починає новий вимір.'], keys: [['U', 'вибрати'], ['Backspace', 'прибрати точку'], ['Esc', 'завершити'], ['Esc ×2', 'очистити']] },
    en: { name: 'Ruler', desc: 'Click any number of points: you see each segment\'s length, the total and the distances between points.', tips: ['Hover a segment to see its middle and quarters with coordinates.', 'The first Esc finishes the measurement (the line to the cursor goes, the measurement stays), the second removes it. A click after that starts a new one.'], keys: [['U', 'select'], ['Backspace', 'remove point'], ['Esc', 'finish'], ['Esc ×2', 'clear']] },
    ru: { name: 'Линейка', desc: 'Кликами ставьте сколько угодно точек: видна длина каждого отрезка, сумма и расстояния между точками.', tips: ['Наведите на отрезок — появятся середина и четверти с координатами.', 'Первый Esc завершает замер (линия к курсору исчезает, замер остаётся), второй — убирает его. Клик после завершения начинает новый замер.'], keys: [['U', 'выбрать'], ['Backspace', 'убрать точку'], ['Esc', 'завершить'], ['Esc ×2', 'очистить']] },
    de: { name: 'Lineal', desc: 'Klicke beliebig viele Punkte: Du siehst die Länge jeder Strecke, die Summe und die Abstände zwischen den Punkten.', tips: ['Fahre über eine Strecke — Mitte und Viertel erscheinen mit Koordinaten.', 'Das erste Esc beendet die Messung (die Linie zum Mauszeiger verschwindet, die Messung bleibt), das zweite entfernt sie. Ein Klick danach beginnt eine neue.'], keys: [['U', 'wählen'], ['Rücktaste', 'Punkt entfernen'], ['Esc', 'beenden'], ['Esc ×2', 'leeren']] },
  },
  point: {
    uk: { name: 'Точка фігури', desc: 'Клік у сцені записує позицію (мінімальний кут) в активну фігуру, ескіз, криву чи імпорт.', tips: ['Для мосту кожен клік додає точку, доки не виберете інший інструмент.'], keys: [['O', 'вибрати'], ['ЛКМ', 'поставити позицію']] },
    en: { name: 'Shape point', desc: 'A click in the scene sets the position (min corner) of the active shape, sketch, curve or import.', tips: ['For a bridge every click adds a point until you pick another tool.'], keys: [['O', 'select'], ['LMB', 'set position']] },
    ru: { name: 'Точка фигуры', desc: 'Клик в сцене записывает позицию (минимальный угол) в активную фигуру, эскиз, кривую или импорт.', tips: ['Для моста каждый клик добавляет точку, пока не выберете другой инструмент.'], keys: [['O', 'выбрать'], ['ЛКМ', 'поставить позицию']] },
    de: { name: 'Formpunkt', desc: 'Ein Klick in die Szene setzt die Position (kleinste Ecke) der aktiven Form, Skizze, Kurve oder des Imports.', tips: ['Bei einer Brücke fügt jeder Klick einen Punkt hinzu, bis du ein anderes Werkzeug wählst.'], keys: [['O', 'wählen'], ['LMT', 'Position setzen']] },
  },
};

/** groups of the left panel, in order */
export const TOOL_GROUPS = [
  { uk: 'Блоки', en: 'Blocks', ru: 'Блоки', de: 'Blöcke', tools: ['place', 'erase', 'paint', 'pick', 'fill'] },
  { uk: 'Виділення', en: 'Selection', ru: 'Выделение', de: 'Auswahl', tools: ['select', 'move'] },
  { uk: 'Малювання', en: 'Drawing', ru: 'Рисование', de: 'Zeichnen', tools: ['line', 'rect', 'circle', 'hex', 'oct', 'cross', 'arrow'] },
  { uk: 'Вимір і позиція', en: 'Measure & position', ru: 'Замер и позиция', de: 'Messen & Position', tools: ['ruler', 'point'] },
];
export const groupName = g => g[LANG] || g.en || g.uk;
export const toolText = id => TOOL_HELP[id]?.[LANG] || TOOL_HELP[id]?.en || TOOL_HELP[id]?.uk;

/** the tooltip body for a tool (HTML; all text is ours, not user input) */
export function toolTipHtml(id) {
  const t = toolText(id); if (!t) return '';
  const head = LANG === 'en' ? 'Keys' : LANG === 'ru' ? 'Клавиши' : LANG === 'de' ? 'Tasten' : 'Клавіші';
  const kb = k => k.split(' + ').map(p => `<kbd>${p}</kbd>`).join('<i>+</i>');
  return `<div class="tip-head"><b>${t.name}</b><kbd class="tip-key">${t.keys[0][0]}</kbd></div>
    ${toolArt(id)}
    <p>${t.desc}</p>
    ${t.tips.length ? `<ul>${t.tips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    <div class="tip-keys"><span class="tip-kh">${head}</span>${t.keys.map(([k, what]) => `<span class="tip-k">${kb(k)}<span>${what}</span></span>`).join('')}</div>`;
}
