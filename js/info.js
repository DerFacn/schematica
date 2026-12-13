// "Info" dialog: user guide, changelog, about — in Ukrainian and English.
// To add a release: put a new entry at the top of CHANGELOG and bump APP_VERSION.
import { LANG } from './i18n.js';
import { icon } from './icons.js';

export const APP_VERSION = '0.5.1';
export const REPO_URL = 'https://github.com/DerFacn/schematica';

/** newest first; every entry has uk and en text */
export const CHANGELOG = [
  {
    v: '0.5.1',
    uk: ['Мультивиділення', [
      '<b>Мультивиділення</b>: Ctrl+клік інструментом Виділення додає ще одну область; заповнення, видалення, заміна, стіни, копіювання й рух стрілками працюють з усіма областями одразу. Ctrl/Shift+клік інструментом Переміщення додає фігури.',
      'Виправлено подвійний підпис на кнопці мови; експорт і матеріали «лише виділення» враховують виділену фігуру.',
    ]],
    en: ['Multi-selection', [
      '<b>Multi-selection</b>: Ctrl+click with the Select tool adds another area; fill, delete, replace, walls, copy and arrow moves work on all areas at once. Ctrl/Shift+click with the Move tool adds shapes.',
      'Fixed the doubled language button label; “selection only” export and materials respect a selected shape.',
    ]],
  },
  {
    v: '0.5.0',
    uk: ['Іконки та інвентар у прогулянці', [
      'Редактор оновлено візуально: замість емодзі й символів — однакові лінійні іконки на кнопках, вкладках, у меню експорту й діалогах; кнопки згруповано.',
      'Прогулянка: <b>хотбар</b> на 9 комірок (1–9 або колесо миші) та <b>інвентар</b> (E) з пошуком — вибір будь-якого блоку, включно з блоками текстур-паку.',
      'Esc в інвентарі ставить прогулянку на паузу; клік — продовжити, ще раз Esc — вийти.',
    ]],
    en: ['Icons and walk-mode inventory', [
      'Visual refresh: the same line icons replace emoji and symbols on buttons, tabs, the export menu and dialogs; buttons are grouped.',
      'Walk mode: a 9-slot <b>hotbar</b> (1–9 or mouse wheel) and an <b>inventory</b> (E) with search — pick any block, texture-pack blocks included.',
      'Esc in the inventory pauses the walk; click to continue, Esc again to exit.',
    ]],
  },
  {
    v: '0.4.0',
    uk: ['Камера, прогулянка, текстури, англійська', [
      'Нова камера: панорама «тримає» точку під курсором, зум — до курсора, швидкість не залежить від розміру сітки. <b>Shift</b> — швидше.',
      'Сітка адаптується до масштабу: зблизька видно кожен блок, здалеку — лише чанки (16) і регіони (256).',
      'Режим <b>Прогулянка</b> (V): ходьба від першої особи з зіткненнями, стрибки, біг (двічі W або R — як у Minecraft; Ctrl+W браузер не дає перехопити), політ (F), ламати/ставити блоки.',
      '<b>Текстур-паки</b>: завантажте ресурс-пак .zip або .jar моду/клієнта — блоки отримують текстури, нові текстури стають блоками в палітрі.',
      'Фарбування: розмір пензля (1/3/5/9) і заливка — уся видима <b>грань</b> або вся <b>фігура</b> того ж блоку. Розмір пензля працює і для «Ламати».',
      'Заливка (G) у режимі «Авто» заповнює горизонтальний шар у місці кліку — напр. дірку будь-якої форми (зірку) в підлозі.',
      'Шаблони фігур більше не змінюють ракурс камери.',
      'Перемикання інструмента прибирає недомальовану лінію.',
      'Англійська мова інтерфейсу (кнопка EN / УКР угорі).',
    ]],
    en: ['Camera, walk mode, textures, English', [
      'New camera: panning keeps the point under the cursor, zoom goes towards the cursor, speed no longer depends on the grid size. <b>Shift</b> — faster.',
      'The grid adapts to the zoom: every block up close, only chunks (16) and regions (256) from afar.',
      '<b>Walk</b> mode (V): first-person walking with collisions, jumping, sprinting (double-tap W or R — like Minecraft; browsers do not let pages catch Ctrl+W), flying (F), breaking/placing blocks.',
      '<b>Texture packs</b>: load a resource pack .zip or a mod/client .jar — blocks get textures, new textures become palette blocks.',
      'Paint: brush size (1/3/5/9) and fill — the whole visible <b>face</b> or the whole <b>shape</b> of the same block. Brush size works for Erase too.',
      'Fill (G) in "Auto" mode fills the horizontal layer where you click — e.g. a hole of any shape (a star) in a floor.',
      'Shape presets no longer move the camera.',
      'Switching tools clears an unfinished line.',
      'English UI (EN / УКР button in the top bar).',
    ]],
  },
  {
    v: '0.3.0',
    uk: ['Зручність інтерфейсу', [
      'Кнопка <b>Інфо</b> (F1): керівництво користувача, лог версій, посилання на репозиторій.',
      'Права панель тепер ховається повністю, як ліва: робоча зона займає звільнене місце.',
      'Меню «Експорт» більше не ховається під робочою зоною.',
      'Сітка під моделлю автоматично росте, коли будуєте за її межами.',
      'Робоча область збільшена до ±65 536 блоків по кожній осі (раніше ±2048).',
      'Іконки для інструментів, рівне вирівнювання назв і гарячих клавіш.',
    ]],
    en: ['UI polish', [
      '<b>Info</b> button (F1): user guide, changelog, repository link.',
      'The right panel now collapses completely, like the left one.',
      'The Export menu is no longer hidden behind the viewport.',
      'The ground grid grows automatically when you build past its edge.',
      'Working area extended to ±65,536 blocks on each axis (was ±2048).',
      'Tool icons, aligned names and shortcuts.',
    ]],
  },
  {
    v: '0.2.0',
    uk: ['Переміщення, заливка, хостинг', [
      'Праву панель можна ховати і розширювати, потягнувши за край.',
      'Попередній перегляд фігури ховається після «Застосувати»; <kbd class="k">H</kbd> або кнопка «Перегляд» — показати знову.',
      'Інструмент <b>Переміщення (M)</b>: клік по фігурі — виділення, стрілки й PgUp/PgDn — рух по трьох осях.',
      'Вкладка <b>Заповнення</b>: заливка замкнених контурів, інструмент Заливка (G), візерунки блоків, перефарбування.',
      'Гарячі клавіші працюють на будь-якій розкладці.',
      'Docker Compose (BusyBox, nginx — опційно), порт 24817, двомовний README.',
    ]],
    en: ['Moving, fills, self-hosting', [
      'The right panel can be hidden and resized by dragging its edge.',
      'The shape preview hides after Apply; <kbd class="k">H</kbd> or the Preview button shows it again.',
      '<b>Move (M)</b> tool: click a shape to select it, arrows and PgUp/PgDn move it on all three axes.',
      '<b>Fill</b> tab: enclosed-outline fill, the Fill tool (G), block patterns, repainting.',
      'Shortcuts work on any keyboard layout.',
      'Docker Compose (BusyBox, optional nginx), port 24817, bilingual README.',
    ]],
  },
  {
    v: '0.1.0',
    uk: ['Перша версія', [
      '3D-редактор блоків: ставити, ламати, фарбувати, піпетка, виділення, лінія; Undo/Redo.',
      'Параметричні тіла, розрізи й порожнисті оболонки; ескізи (арки: напівеліпс, парабола, ланцюгова, готична) → видавлювання, обертання, ребра.',
      'Криві: синусоїда, парабола, ланцюгова, спіраль, гвинт, Безьє, параметричні.',
      'Операції з виділенням: копіювання, переміщення, поворот, дзеркало, масштаб, масиви.',
      'Імпорт STL / OBJ / DXF (із Fusion), .nbt / .schem / .litematic. Експорт: Create .nbt (1.21.1), .schem, .mcfunction.',
    ]],
    en: ['First release', [
      '3D block editor: place, erase, paint, pick, select, line; undo/redo.',
      'Parametric solids, cuts and hollow shells; sketches (arches: half-ellipse, parabola, catenary, gothic) → extrude, revolve, ribs.',
      'Curves: sine, parabola, catenary, spiral, helix, Bézier, parametric.',
      'Selection operations: copy, move, rotate, mirror, scale, patterns.',
      'Import STL / OBJ / DXF (from Fusion), .nbt / .schem / .litematic. Export: Create .nbt (1.21.1), .schem, .mcfunction.',
    ]],
  },
];

const GUIDE_UK = `
<h4>Камера</h4>
<table>
  <tr><td>ПКМ + рух</td><td>обертати камеру</td></tr>
  <tr><td>СКМ + рух</td><td>панорама — точка під курсором «їде» за мишею</td></tr>
  <tr><td>Колесо</td><td>масштаб у бік курсора</td></tr>
  <tr><td>Shift</td><td>утримуйте разом з колесом / СКМ — утричі швидше</td></tr>
  <tr><td>F / «Все»</td><td>показати всю модель (або виділення)</td></tr>
  <tr><td>Ізо, Зверху, Спереду, Збоку</td><td>стандартні види</td></tr>
  <tr><td>V / «Прогулянка»</td><td>ходьба від першої особи: WASD, пробіл — стрибок, Shift — присісти, двічі W або R — біг, F — політ, ЛКМ/ПКМ — ламати/ставити, Esc — вийти</td></tr>
  <tr><td>E · 1–9 · колесо</td><td>у прогулянці: інвентар (будь-який блок у активну комірку) і вибір комірки хотбару</td></tr>
</table>

<h4>Інструменти (ліва панель, ЛКМ)</h4>
<table>
  <tr><td>B — Ставити</td><td>ставить поточний блок на грань під курсором або на сітку</td></tr>
  <tr><td>E — Ламати</td><td>видаляє блоки, можна протягувати; розмір пензля 1/3/5/9</td></tr>
  <tr><td>P — Фарбувати</td><td><b>Пензель</b> (1/3/5/9, протягувати) · <b>Грань</b> — уся видима поверхня того ж блоку в цій площині · <b>Фігура</b> — усі з'єднані блоки того ж типу</td></tr>
  <tr><td>I — Піпетка</td><td>бере блок зі сцени як поточний</td></tr>
  <tr><td>S — Виділення</td><td>два кліки — два протилежні кути рамки; <b>Ctrl</b>+кліки — додати ще одну область (операції працюють з усіма)</td></tr>
  <tr><td>M — Переміщення</td><td>клік по блоку виділяє всю зв'язну фігуру (Shift або Ctrl — додати ще, Alt — лише той самий тип блоку)</td></tr>
  <tr><td>G — Заливка</td><td>«Авто»: клік у дірку — заливається горизонтальний шар, обмежений блоками (будь-якої форми). Shift+клік по блоку — перефарбувати зв'язну область</td></tr>
  <tr><td>L — Лінія</td><td>клік — початок, наступні кліки — ламана лінія; Esc або інший інструмент — завершити</td></tr>
  <tr><td>O — Точка фігури</td><td>клік у сцені записує позицію в активну фігуру</td></tr>
</table>
<p>Блок вибирається в палітрі зліва (є пошук) або вводиться вручну, напр. <code>create:andesite_casing</code> чи <code>minecraft:oak_stairs[facing=east]</code>.</p>

<h4>Фігури, ескізи, криві (права панель)</h4>
<ol>
  <li>Відкрийте вкладку <b>Фігури 3D</b>, <b>Ескіз</b> або <b>Криві</b> і виберіть шаблон або тип.</li>
  <li>Задайте позицію (мінімальний кут) і розміри — <b>усе в блоках</b>. Синій напівпрозорий перегляд показує результат.</li>
  <li>Позицію можна взяти кліком («Позиція з кліку» або інструмент O) або рухати перегляд стрілками.</li>
  <li><b>Операція</b>: Додати / Вирізати / Замінити / Перетин — як Join / Cut / Intersect у Fusion.</li>
  <li><b>Заповнення</b>: суцільно або оболонка товщиною t. «Розріз» лишає половину тіла (купол, чаша, арка).</li>
  <li>«Застосувати» (Enter) — поставити блоки. «Застосувати й виділити» — одразу виділити фігуру для переміщення.</li>
</ol>
<p><b>Приклад — ангар з еліптичною стелею:</b> Ескіз → «Ангар: напівеліпс» → ширина 41, висота 20, довжина 60 → Застосувати. Для каркаса задайте «Ребра кожні N». Ворота: Фігури 3D → Паралелепіпед, операція «Вирізати».</p>

<h4>Переміщення фігур</h4>
<table>
  <tr><td>←↑→↓</td><td>рух по горизонталі відносно камери («вгору» = від себе)</td></tr>
  <tr><td>PgUp / PgDn, Ctrl+↑↓</td><td>рух по висоті (Y)</td></tr>
  <tr><td>Shift + стрілка</td><td>крок 5 блоків</td></tr>
  <tr><td>Без виділення</td><td>стрілки рухають попередній перегляд фігури</td></tr>
</table>

<h4>Заповнення (вкладка «Заповнення»)</h4>
<ul>
  <li><b>Залити замкнені області</b> — заповнює все, що оточене блоками, у кожному шарі (X / Y / Z) або в 3D. «Основа закрита» — низ рамки вважається стіною (для арок на землі).</li>
  <li><b>Візерунок</b> — мікс блоків за вагами, шахівниця, смуги, градієнт по висоті. Коли увімкнено, його використовують усі інструменти й фігури.</li>
  <li>Перефарбувати все / лише поверхню, замінити один тип блоку на інший.</li>
</ul>

<h4>Текстур-паки (вкладка «Вигляд»)</h4>
<ul>
  <li>Завантажте ресурс-пак <b>.zip</b> — блоки малюються його текстурами.</li>
  <li>Для ванільних текстур можна завантажити сам клієнт Minecraft: <code>.minecraft/versions/1.21.1/1.21.1.jar</code>; для Create — <code>.jar</code> моду з папки <code>mods</code>.</li>
  <li>Текстури з паку, яких немає у вбудованому списку, з'являються в палітрі як нові блоки — ними можна малювати.</li>
  <li>Паки зберігаються в браузері. Галочка «показувати текстури» вмикає/вимикає їх.</li>
</ul>

<h4>Імпорт з Fusion та інших програм</h4>
<ul>
  <li><b>STL / OBJ</b> (Fusion: правий клік по тілу → Save as Mesh) — вокселізація, масштаб у блоках.</li>
  <li><b>DXF</b> (Fusion: правий клік по ескізу → Save as DXF) — контури в блоки, з видавлюванням.</li>
  <li><b>.nbt / .schem / .litematic</b> — готові схематики.</li>
</ul>

<h4>Перенесення в Minecraft (NeoForge 1.21.1 + Create)</h4>
<ol>
  <li><b>Create:</b> Експорт → <code>.nbt</code> → покласти в <code>.minecraft/schematics/</code>. У грі: Schematic Table + порожня схема → вибрати файл → розмістити → Schematicannon.</li>
  <li><b>Без модів:</b> той самий <code>.nbt</code> у <code>saves/&lt;світ&gt;/generated/minecraft/structures/назва.nbt</code>, потім <code>/place template minecraft:назва ~ ~ ~</code>.</li>
  <li><b>WorldEdit:</b> <code>.schem</code> у <code>config/worldedit/schematics/</code>, потім <code>//schem load назва</code> і <code>//paste</code>.</li>
  <li><b>Датапак:</b> <code>.mcfunction</code> будує від позиції гравця.</li>
</ol>

<h4>Інше</h4>
<table>
  <tr><td>Ctrl+Z / Ctrl+Y</td><td>скасувати / повторити</td></tr>
  <tr><td>Ctrl+C / X / V</td><td>копіювати / вирізати / вставити під курсор</td></tr>
  <tr><td>Del</td><td>видалити виділене</td></tr>
  <tr><td>Esc</td><td>сховати перегляд, потім скинути виділення</td></tr>
  <tr><td>H</td><td>сховати / показати перегляд фігури</td></tr>
  <tr><td>[ і ]</td><td>сховати / показати ліву і праву панель</td></tr>
  <tr><td>F1</td><td>це вікно</td></tr>
  <tr><td>EN / УКР</td><td>мова інтерфейсу</td></tr>
</table>
<p class="note">Проект автоматично зберігається в браузері. Для бекапу — «Зберегти» (.json).</p>
`;

const GUIDE_EN = `
<h4>Camera</h4>
<table>
  <tr><td>RMB + drag</td><td>orbit</td></tr>
  <tr><td>MMB + drag</td><td>pan — the point under the cursor follows the mouse</td></tr>
  <tr><td>Wheel</td><td>zoom towards the cursor</td></tr>
  <tr><td>Shift</td><td>hold with the wheel / MMB — three times faster</td></tr>
  <tr><td>F / “All”</td><td>frame the whole model (or the selection)</td></tr>
  <tr><td>Iso, Top, Front, Side</td><td>standard views</td></tr>
  <tr><td>V / “Walk”</td><td>first-person walk: WASD, Space — jump, Shift — sneak, double-tap W or R — sprint, F — fly, LMB/RMB — break/place, Esc — exit</td></tr>
  <tr><td>E · 1–9 · wheel</td><td>in walk mode: inventory (any block into the active slot) and hotbar slot selection</td></tr>
</table>

<h4>Tools (left panel, LMB)</h4>
<table>
  <tr><td>B — Place</td><td>places the current block on the face under the cursor or on the grid</td></tr>
  <tr><td>E — Erase</td><td>removes blocks, drag to erase more; brush size 1/3/5/9</td></tr>
  <tr><td>P — Paint</td><td><b>Brush</b> (1/3/5/9, drag) · <b>Face</b> — the whole visible surface of the same block in that plane · <b>Shape</b> — all connected blocks of the same type</td></tr>
  <tr><td>I — Pick</td><td>takes a block from the scene as the current one</td></tr>
  <tr><td>S — Select</td><td>two clicks — two opposite corners of the box; <b>Ctrl</b>+clicks — add another area (operations act on all of them)</td></tr>
  <tr><td>M — Move</td><td>clicking a block selects the whole connected shape (Shift or Ctrl — add, Alt — same block type only)</td></tr>
  <tr><td>G — Fill</td><td>“Auto”: click into a hole — the horizontal layer bounded by blocks (any shape) is filled. Shift+click a block — repaint the connected area</td></tr>
  <tr><td>L — Line</td><td>click — start, next clicks — polyline; Esc or another tool — finish</td></tr>
  <tr><td>O — Shape point</td><td>a click in the scene sets the position of the active shape</td></tr>
</table>
<p>Choose a block in the palette on the left (searchable) or type an id, e.g. <code>create:andesite_casing</code> or <code>minecraft:oak_stairs[facing=east]</code>.</p>

<h4>Shapes, sketches, curves (right panel)</h4>
<ol>
  <li>Open the <b>3D shapes</b>, <b>Sketch</b> or <b>Curves</b> tab and pick a preset or a type.</li>
  <li>Set the position (minimum corner) and sizes — <b>everything in blocks</b>. The translucent blue preview shows the result.</li>
  <li>Take the position from a click (“Position from click” or tool O) or move the preview with the arrows.</li>
  <li><b>Operation</b>: Join / Cut / Replace / Intersect — like in Fusion.</li>
  <li><b>Fill</b>: solid or a shell of thickness t. “Cut” keeps half of the solid (dome, bowl, arch).</li>
  <li>“Apply” (Enter) places the blocks. “Apply and select” selects the new shape for moving.</li>
</ol>
<p><b>Example — hangar with an elliptic ceiling:</b> Sketch → “Hangar: half-ellipse” → width 41, height 20, length 60 → Apply. For a frame set “Ribs every N”. Doors: 3D shapes → Box, operation “Cut”.</p>

<h4>Moving shapes</h4>
<table>
  <tr><td>←↑→↓</td><td>horizontal move relative to the camera (“up” = away from you)</td></tr>
  <tr><td>PgUp / PgDn, Ctrl+↑↓</td><td>vertical move (Y)</td></tr>
  <tr><td>Shift + arrow</td><td>5-block step</td></tr>
  <tr><td>No selection</td><td>the arrows move the shape preview</td></tr>
</table>

<h4>Fill tab</h4>
<ul>
  <li><b>Fill enclosed areas</b> — fills everything surrounded by blocks, per layer (X / Y / Z) or in 3D. “Closed base” — the bottom of the box counts as a wall (for arches standing on the ground).</li>
  <li><b>Pattern</b> — weighted block mix, checkerboard, stripes, height gradient. When enabled, every tool and shape uses it.</li>
  <li>Repaint all / surface only, replace one block type with another.</li>
</ul>

<h4>Texture packs (View tab)</h4>
<ul>
  <li>Load a resource pack <b>.zip</b> — blocks are drawn with its textures.</li>
  <li>For vanilla textures load the Minecraft client itself: <code>.minecraft/versions/1.21.1/1.21.1.jar</code>; for Create — the mod <code>.jar</code> from the <code>mods</code> folder.</li>
  <li>Pack textures that are not in the built-in list appear in the palette as new blocks you can build with.</li>
  <li>Packs are stored in the browser. The “show textures” checkbox turns them on/off.</li>
</ul>

<h4>Import from Fusion and other tools</h4>
<ul>
  <li><b>STL / OBJ</b> (Fusion: right-click a body → Save as Mesh) — voxelization, scale in blocks.</li>
  <li><b>DXF</b> (Fusion: right-click a sketch → Save as DXF) — outlines to blocks, with extrusion.</li>
  <li><b>.nbt / .schem / .litematic</b> — existing schematics.</li>
</ul>

<h4>Getting it into Minecraft (NeoForge 1.21.1 + Create)</h4>
<ol>
  <li><b>Create:</b> Export → <code>.nbt</code> → put it in <code>.minecraft/schematics/</code>. In game: Schematic Table + empty schematic → choose the file → place it → Schematicannon.</li>
  <li><b>No mods:</b> the same <code>.nbt</code> into <code>saves/&lt;world&gt;/generated/minecraft/structures/name.nbt</code>, then <code>/place template minecraft:name ~ ~ ~</code>.</li>
  <li><b>WorldEdit:</b> <code>.schem</code> into <code>config/worldedit/schematics/</code>, then <code>//schem load name</code> and <code>//paste</code>.</li>
  <li><b>Datapack:</b> <code>.mcfunction</code> builds from the player's position.</li>
</ol>

<h4>Other</h4>
<table>
  <tr><td>Ctrl+Z / Ctrl+Y</td><td>undo / redo</td></tr>
  <tr><td>Ctrl+C / X / V</td><td>copy / cut / paste under the cursor</td></tr>
  <tr><td>Del</td><td>delete the selection</td></tr>
  <tr><td>Esc</td><td>hide the preview, then clear the selection</td></tr>
  <tr><td>H</td><td>hide / show the shape preview</td></tr>
  <tr><td>[ and ]</td><td>hide / show the left and right panels</td></tr>
  <tr><td>F1</td><td>this window</td></tr>
  <tr><td>EN / УКР</td><td>interface language</td></tr>
</table>
<p class="note">The project is saved in the browser automatically. For a backup use “Save” (.json).</p>
`;

const GH_ICON = icon('github');
const repoLink = () => `<p><a class="repo-link" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${GH_ICON} ${REPO_URL.replace('https://', '')}</a></p>`;

const ABOUT_UK = () => `
<h4>Schematica ${APP_VERSION}</h4>
<p>Онлайн CAD для проектування будівель Minecraft у блоках: параметричні фігури, ескізи й криві з точною математикою, імпорт з Fusion, експорт у схематики Create / WorldEdit.</p>
${repoLink()}
<p>Там можна знайти вихідний код, повідомити про помилку або запропонувати ідею.</p>
<div class="info">${icon('warning')}Увесь проект — код, документація й конфігурація — написаний за допомогою штучного інтелекту (Claude, Anthropic) за технічним завданням автора.</div>
<h4>Технології</h4>
<p>Чистий JavaScript (ES-модулі, без збірки), Three.js для 3D. Усе працює в браузері — модель і текстур-паки нікуди не відправляються.</p>`;
const ABOUT_EN = () => `
<h4>Schematica ${APP_VERSION}</h4>
<p>An online CAD for designing Minecraft buildings in blocks: parametric shapes, sketches and curves with exact math, import from Fusion, export to Create / WorldEdit schematics.</p>
${repoLink()}
<p>Source code, bug reports and ideas are welcome there.</p>
<div class="info">${icon('warning')}The entire project — code, documentation and configuration — was written with the help of artificial intelligence (Claude by Anthropic) based on the author's requirements.</div>
<h4>Technology</h4>
<p>Plain JavaScript (ES modules, no build step) and Three.js for 3D. Everything runs in the browser — your model and texture packs are never uploaded.</p>`;

function changesHtml() {
  const en = LANG === 'en';
  return CHANGELOG.map((e, i) => {
    const [title, items] = en ? e.en : e.uk;
    return `<div class="ver-entry${i === 0 ? ' latest' : ''}"><h4>v${e.v}<small>${title}</small></h4><ul>${items.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  }).join('') + (en
    ? `<p class="note">Full history — in the <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">GitHub repository</a>.</p>`
    : `<p class="note">Повна історія змін — у <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">репозиторії на GitHub</a>.</p>`);
}

export function initInfo() {
  const dlg = document.getElementById('infoDlg');
  const body = document.getElementById('infoBody');
  const en = LANG === 'en';
  document.getElementById('infoVer').textContent = 'v' + APP_VERSION;
  body.innerHTML = `<section data-sec="guide" class="help">${en ? GUIDE_EN : GUIDE_UK}</section>
    <section data-sec="changes">${changesHtml()}</section>
    <section data-sec="about">${en ? ABOUT_EN() : ABOUT_UK()}</section>`;
  const tabs = dlg.querySelectorAll('header button.tab');
  const show = sec => {
    tabs.forEach(b => b.classList.toggle('on', b.dataset.sec === sec));
    body.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.dataset.sec === sec));
    body.scrollTop = 0;
  };
  tabs.forEach(b => b.onclick = () => show(b.dataset.sec));
  document.getElementById('infoClose').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // click on backdrop
  const btn = document.getElementById('infoBtn');
  let fresh = localStorage.getItem('schematica.seenVersion') !== APP_VERSION;
  if (fresh) { btn.classList.add('on-state'); btn.title += ' — є оновлення'; }
  // after an update the first opening shows "What's new", otherwise the guide
  const open = sec => {
    show(sec || (fresh ? 'changes' : 'guide'));
    fresh = false; btn.classList.remove('on-state');
    if (!dlg.open) dlg.showModal();
    localStorage.setItem('schematica.seenVersion', APP_VERSION);
  };
  btn.onclick = () => open();
  return { open, isOpen: () => dlg.open };
}
