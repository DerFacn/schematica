// UI language. The interface is written in Ukrainian; for English / Russian / German every visible text
// node, title and placeholder is looked up in a dictionary (whitespace-normalised), and a
// MutationObserver keeps translating whatever the app renders later (messages, info lines…).
import { RU, RU_PATTERNS } from './i18n-ru.js';
import { DE_BY_EN, DE_PATTERNS } from './i18n-de.js';

export const LANGS = ['uk', 'en', 'ru', 'de'];
/** the language the user picked; on the first visit the browser's language, else English */
function pickLang() {
  const saved = localStorage.getItem('schematica.lang');
  if (LANGS.includes(saved)) return saved;
  for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || '']) {
    const base = String(l).toLowerCase().split('-')[0];
    if (LANGS.includes(base)) return base;
  }
  return 'en';
}
export const LANG = pickLang();
export function setLang(l) { localStorage.setItem('schematica.lang', l); }

const norm = s => s.replace(/\s+/g, ' ').trim();

const EN = {
  "Мапа висот (плями з переходами)": "Height map (patches with transitions)",
  "Згори (X–Z, підлога, земля)": "Top-down (X–Z, floor, ground)",
  "Стіна X–Y": "Wall X–Y",
  "Стіна Z–Y": "Wall Z–Y",
  "Об’ємно (3D)": "Volumetric (3D)",
  "Площина мапи": "Map plane",
  "Розмір плям": "Patch size",
  "Деталізація (октави 1–6)": "Detail (octaves 1–6)",
  "Шорсткість країв": "Edge roughness",
  "Контраст (більше = більші чисті плями)": "Contrast (more = larger clean patches)",
  "Зсув (− = більше нижніх, + = верхніх)": "Bias (− = more low levels, + = more high)",
  "мапи висот": "height map",
  ": блоки від найнижчого («найважчого») до найвищого («найлегшого»), по одному рівню на рядок (так само можна мікс через": ": blocks from the lowest (\"heaviest\") to the highest (\"lightest\"), one level per line (a mix with",
  "). Крайні рівні утворюють плями, середні — плавні кільця-переходи між ними. Мапа прив’язана до світу, тож кілька виділень чи заливок стикуються без швів.": " works too). The end levels form patches, the middle ones smooth transition rings between them. The map is tied to the world, so several selections or fills join without seams.",
  "Попередній перегляд візерунку (128 × 128 блоків довкола виділення)": "Pattern preview (128 × 128 blocks around the selection)",
  "Приклад: плями": "Example: patches",
  "Інший seed": "Another seed",
  "Візерунок «плями» увімкнено: залийте виділення чи намалюйте Рамкою — камінь, гравій і трава розкладуться плямами з переходами": "\"Patches\" pattern is on: fill a selection or draw with Rectangle — stone, gravel and grass spread in patches with transitions",
  "Арки над настилом з вертикальними підвісками": "Arches above the deck with vertical hangers",
  "Без верхніх арок": "No top arches",
  "Над кожним прольотом (між опорами)": "Over every span (between piers)",
  "Одна арка над усім мостом": "One arch over the whole bridge",
  "Форма верхньої арки": "Top arch shape",
  "Півкругла": "Round",
  "Полога": "Segmental",
  "Готична": "Gothic",
  "Коробова": "Basket",
  "Висота верхньої арки (0 = авто)": "Top arch height (0 = auto)",
  "Товщина ребра арки": "Arch rib thickness",
  "Підвіска кожні … блоків": "A hanger every … blocks",
  "Блок підвісок": "Hanger block",
  "Поперечні зв’язки зверху (де вистачає висоти)": "Cross ties at the top (where there is room)",
  "Арковий міст із підвісками": "Tied-arch bridge with hangers",
  "Для": "For the",
  "градієнта з шумом": "noisy gradient",
  ": кожен рядок — одна смуга градієнта, а в рядку можна змішати кілька блоків через": ": each line is one band of the gradient, and a line can mix several blocks with",
  ", напр.": ", e.g.",
  ". Шум робить межі смуг хвилястими, розмиття — перемішує сусідні смуги.": ". Noise makes band borders wavy, blur mixes neighbouring bands.",
  "Шестикутник": "Hexagon",
  "Восьмикутник": "Octagon",
  "Хрестик": "Cross",
  "Стрілка": "Arrow",
  "Лінійка": "Ruler",
  "Шестикутник (6)": "Hexagon (6)",
  "Восьмикутник (8)": "Octagon (8)",
  "Хрестик (X)": "Cross (X)",
  "Стрілка (A)": "Arrow (A)",
  "Лінійка (U)": "Ruler (U)",
  "Багатокутник: клік — центр, другий клік — радіус (у площині грані, по якій клікнули)": "Polygon: click — centre, second click — radius (in the plane of the clicked face)",
  "Хрестик: клік — перший кут, другий клік — протилежний кут": "Cross: click — first corner, second click — opposite corner",
  "Стрілка: клік — початок, другий клік — вістря. Товщина — під інструментами": "Arrow: click — start, second click — tip. Thickness — under the tools",
  "Лінійка: кліками ставте точки (по блоках або сітці). Наведіть на відрізок — побачите середину й чверті. Backspace — прибрати точку, Esc — очистити": "Ruler: click to add points (on blocks or the grid). Hover a segment to see its middle and quarters. Backspace — remove a point, Esc — clear",
  "Вид": "Style",
  "Товщина": "Thickness",
  "Хрест навхрест (діагоналі)": "Criss-cross (diagonals)",
  "Прямий хрест": "Straight cross",
  "↶ Точка": "↶ Point",
  "Прибрати останню точку (Backspace)": "Remove the last point (Backspace)",
  "Очистити": "Clear",
  "Клікніть наступну точку": "Click the next point",
  "Клікніть першу точку": "Click the first point",
  "Разом": "Total",
  "Градієнт із шумом і міксом (дорога, перехід)": "Noisy gradient with a mix (road, transition)",
  "Уздовж X": "Along X",
  "Уздовж Z": "Along Z",
  "По висоті (Y)": "By height (Y)",
  "Від середини до країв по X (дорога вздовж Z)": "From the middle to the edges along X (road along Z)",
  "Від середини до країв по Z (дорога вздовж X)": "From the middle to the edges along Z (road along X)",
  "Від центру по колу": "From the centre outwards (circle)",
  "Напрям градієнта": "Gradient direction",
  "Центр X": "Centre X",
  "Центр Z": "Centre Z",
  "Сила шуму (хвилястість меж)": "Noise strength (wavy borders)",
  "Розмір плям шуму": "Noise blob size",
  "Для <b>градієнта з шумом</b>: кожен рядок — одна смуга градієнта, а в рядку можна змішати кілька блоків через <code>|</code>, напр. <code>gravel 2 | cobblestone 1</code>. Шум робить межі смуг хвилястими, розмиття — перемішує сусідні смуги.": "For the <b>noisy gradient</b>: each line is one band of the gradient, and a line can mix several blocks with <code>|</code>, e.g. <code>gravel 2 | cobblestone 1</code>. Noise makes band borders wavy, blur mixes neighbouring bands.",
  "Діапазон з виділення/моделі": "Range from selection/model",
  "Приклад: дорога": "Example: road",
  "Візерунок «дорога» увімкнено: виділіть смугу або намалюйте Рамкою / Заливкою — середина буде стежкою, краї — гравієм і травою": "\"Road\" pattern is on: select a strip or draw with Rectangle / Fill — the middle becomes a path, the edges gravel and grass",
  "Міст (за точками)": "Bridge (by points)",
  "Міст з арками": "Bridge with arches",
  "Точки мосту: x y z на рядок (кнопка «Позиція з кліку» додає точку). X/Y/Z вище — зсув усього мосту": "Bridge points: x y z per line (\"Position from click\" adds a point). X/Y/Z above — offset of the whole bridge",
  "Ширина настилу": "Deck width",
  "Вигин (0 = прямі відрізки, 0.5 = плавно, 1 = круто)": "Bend (0 = straight segments, 0.5 = smooth, 1 = strong)",
  "Підйом середини (горб)": "Rise in the middle (hump)",
  "Блок настилу (порожньо = поточний блок / візерунок)": "Deck block (empty = current block / pattern)",
  "Блок конструкції (опори, арки, бортик)": "Structure block (piers, arches, kerb)",
  "Поручні": "Railings",
  "Огорожа (стінка / паркан)": "Wall / fence",
  "Парапет із блоків": "Parapet of blocks",
  "Без поручнів": "No railings",
  "Блок огорожі": "Railing block",
  "Ліхтарі на поручнях": "Lanterns on the railings",
  "Ліхтар кожні … блоків": "A lantern every … blocks",
  "Опори": "Piers",
  "Відстань між опорами": "Distance between piers",
  "Товщина опори": "Pier thickness",
  "Опори й арки до Y (або до першого блоку)": "Piers and arches down to Y (or the first block)",
  "Арки між опорами": "Arches between piers",
  "Півкруглі": "Round",
  "Пологі (сегментні)": "Segmental (flat)",
  "Готичні (стрілчасті)": "Gothic (pointed)",
  "Коробові (плоский верх)": "Basket (flat top)",
  "Балка під настилом": "Beam under the deck",
  "Без арок": "No arches",
  "Висота арки (0 = авто)": "Arch height (0 = auto)",
  "Потрібно щонайменше 2 точки": "At least 2 points are needed",
  "Театр": "Theatre",
  "Замок": "Castle",
  "Міст": "Bridge",
  "амфітеатр зі сценою, колонадою й фронтоном": "amphitheatre with a stage, colonnade and pediment",
  "мури, круглі вежі, брама й донжон": "walls, round towers, a gatehouse and a keep",
  "кам'яний міст із трьома арками": "stone bridge with three arches",
  "Недозволений символ у формулі": "Character not allowed in a formula",
  "вбудовані намальовані текстури (коли пак не завантажено)": "built-in drawn textures (when no pack is loaded)",
  "Рамка": "Rectangle",
  "Коло": "Circle",
  "Рамка (K)": "Rectangle (K)",
  "Коло (C)": "Circle (C)",
  "Клік — поставити блок; затисніть і ведіть — малювати блоками в площині першого блоку": "Click — place a block; hold and drag — draw blocks in the plane of the first one",
  "Рамка: клік — перший кут, другий клік — протилежний кут (у площині грані, по якій клікнули)": "Rectangle: click — first corner, second click — opposite corner (in the plane of the clicked face)",
  "Коло: клік — центр, другий клік — радіус (у площині грані, по якій клікнули)": "Circle: click — centre, second click — radius (in the plane of the clicked face)",
  "Форма": "Shape",
  "Контур": "Outline",
  "Заповнена": "Filled",
  "Показано перегляд — перевірте його й натисніть «Застосувати» ще раз": "Preview shown — check it and press \"Apply\" again",
  "Пресети": "Presets",
  "Будівля": "Building",
  "Готові невеликі будівлі для старту й експериментів. Виберіть картку — з'явиться перегляд; рухайте його стрілками маніпулятора (W), повертайте кільцями (R), потім «Застосувати». Потім можна розібрати, перефарбувати чи добудувати.": "Small ready-made builds to start and experiment with. Pick a card — a preview appears; move it with the manipulator arrows (W), turn it with the rings (R), then \"Apply\". After that you can take it apart, repaint or extend it.",
  "Будиночок": "Cottage",
  "Ангар": "Hangar",
  "Млин": "Windmill",
  "Заправка": "Gas station",
  "Заводик": "Small factory",
  "Маяк": "Lighthouse",
  "дерев'яний дім з двосхилим дахом": "wooden house with a gable roof",
  "еліптична арка з воротами": "elliptic arch with a gate",
  "кам'яна вежа з крилами": "stone tower with sails",
  "навіс, колонки й магазинчик": "canopy, pumps and a little shop",
  "цех із пилчастим дахом і трубою": "workshop with a saw-tooth roof and a chimney",
  "смугаста вежа з ліхтарем": "striped tower with a lantern room",
  // top bar
  'Новий': 'New', 'Відкрити…': 'Open…', 'Зберегти': 'Save', 'Експорт': 'Export',
  'Create / ванільна схематика (.nbt)': 'Create / vanilla structure (.nbt)', '.nbt з повітрям (очищає область)': '.nbt with air (clears the area)',
  'WorldEdit / Sponge (.schem)': 'WorldEdit / Sponge (.schem)', 'Команди (.mcfunction)': 'Commands (.mcfunction)',
  'Список матеріалів (.txt)': 'Material list (.txt)', 'Знімок екрану (.png)': 'Screenshot (.png)',
  'Ізо': 'Iso', 'Зверху': 'Top', 'Спереду': 'Front', 'Збоку': 'Side', 'Все': 'All', 'Прогулянка': 'Walk',
  'експорт лише виділення': 'export selection only', 'Інфо': 'Info', 'Перегляд': 'Preview',
  'Скасувати (Ctrl+Z)': 'Undo (Ctrl+Z)', 'Повторити (Ctrl+Y)': 'Redo (Ctrl+Y)', 'Ізометрія': 'Isometric', 'Вид зверху': 'Top view', 'Вид спереду': 'Front view', 'Вид збоку': 'Side view',
  'Шар нижче': 'Layer down', 'Шар вище': 'Layer up',
  'Сховати/показати ліву панель ([)': 'Hide/show the left panel ([)', 'Сховати/показати праву панель (])': 'Hide/show the right panel (])',
  'Новий проект': 'New project', 'Відкрити: проект .json, схематику .nbt/.schem/.litematic, модель .stl/.obj, ескіз .dxf': 'Open: project .json, schematic .nbt/.schem/.litematic, model .stl/.obj, sketch .dxf, texture pack .zip/.jar',
  'Зберегти проект (.json)': 'Save project (.json)', 'Показати все (F)': 'Frame all (F)',
  'Прогулянка від першої особи (V): WASD, пробіл, миша; двічі W — біг; E — інвентар; F — політ; Esc — вийти': 'First-person walk (V): WASD, Space, mouse; double-tap W — sprint; E — inventory; F — fly; Esc — exit',
  'Інвентар': 'Inventory', 'Закрити (E / Esc)': 'Close (E / Esc)',
  'Клік по блоку — покласти в активну комірку хотбару й повернутися до прогулянки. 1–9 або колесо — вибір комірки.': 'Click a block to put it into the active hotbar slot and return to walking. 1–9 or the wheel — choose a slot.',
  'Клікніть, щоб продовжити прогулянку · Esc — вийти': 'Click to continue walking · Esc — exit',
  'Довідка, як користуватись, що нового (F1)': 'Help, user guide, what\'s new (F1)', 'Довідка, як користуватись, що нового (F1) — є оновлення': 'Help, user guide, what\'s new (F1) — updated',
  'Показати/сховати попередній перегляд фігури (H)': 'Show/hide the shape preview (H)',
  'Потягніть, щоб змінити ширину панелі. Подвійний клік — стандартна ширина': 'Drag to resize the panel. Double-click — default width',
  'Перемкнути мову': 'Switch language', 'Мова інтерфейсу': 'Interface language',
  'Стрілки руху (W): тягніть стрілку — рух по осі': 'Move arrows (W): drag an arrow to move along its axis',
  'Кільця повороту (R): тягніть кільце — поворот навколо осі': 'Rotation rings (R): drag a ring to turn around its axis',
  'Сховати маніпулятор (Q)': 'Hide the manipulator (Q)',
  'Поворот X° (крок 90)': 'Rotate X° (90° steps)', 'Поворот Y° (крок 90)': 'Rotate Y° (90° steps)', 'Поворот Z° (крок 90)': 'Rotate Z° (90° steps)',
  // left panel
  'Інструменти': 'Tools', 'Ставити': 'Place', 'Ламати': 'Erase', 'Фарбувати': 'Paint', 'Піпетка': 'Pick', 'Виділення': 'Select',
  'Переміщення': 'Move', 'Заливка': 'Fill', 'Лінія': 'Line', 'Точка фігури': 'Shape point', 'Блок': 'Block', 'Пошук блоку…': 'Search blocks…',
  'Ставити (B)': 'Place (B)', 'Ламати (E)': 'Erase (E)', 'Фарбувати (P)': 'Paint (P)', 'Піпетка (I)': 'Pick block (I)', 'Виділення (S)': 'Select (S)',
  'Переміщення (M)': 'Move (M)', 'Заливка (G)': 'Fill (G)', 'Лінія (L)': 'Line (L)', 'Точка фігури (O)': 'Shape point (O)',
  'Фарбування': 'Painting', 'Пензель': 'Brush', 'Грань': 'Face', 'Фігура': 'Shape', 'Розмір пензля': 'Brush size',
  'Фарбує блоки під пензлем': 'Paints the blocks under the brush', 'Заливка: уся видима поверхня того ж блоку в цій площині': 'Fill: the whole visible surface of the same block in this plane',
  'Заливка: усі з\'єднані блоки того ж типу': 'Fill: all connected blocks of the same type',
  // walk
  'WASD — рух · пробіл — стрибок · Shift — присісти · двічі W або R — біг · F — політ · E — інвентар · ЛКМ — ламати · ПКМ — ставити · Esc — вийти': 'WASD — move · Space — jump · Shift — sneak · double-tap W or R — sprint · F — fly · E — inventory · LMB — break · RMB — place · Esc — exit',
  'WASD — рух · пробіл — стрибок · Shift — присісти · БІГ УВІМК. (R) · F — політ · E — інвентар · ЛКМ — ламати · ПКМ — ставити · Esc — вийти': 'WASD — move · Space — jump · Shift — sneak · SPRINT ON (R) · F — fly · E — inventory · LMB — break · RMB — place · Esc — exit',
  'ПОЛІТ · пробіл/Shift — вгору/вниз · двічі W або R — біг · F — політ · E — інвентар · ЛКМ — ламати · ПКМ — ставити · Esc — вийти': 'FLYING · Space/Shift — up/down · double-tap W or R — fast · F — fly · E — inventory · LMB — break · RMB — place · Esc — exit',
  'ПОЛІТ · пробіл/Shift — вгору/вниз · БІГ УВІМК. (R) · F — політ · E — інвентар · ЛКМ — ламати · ПКМ — ставити · Esc — вийти': 'FLYING · Space/Shift — up/down · FAST ON (R) · F — fly · E — inventory · LMB — break · RMB — place · Esc — exit',
  // tabs
  'Фігури 3D': '3D shapes', 'Ескіз': 'Sketch', 'Криві': 'Curves', 'Імпорт': 'Import', 'Заповнення': 'Fill', 'Вигляд': 'View',
  // shapes panel
  'Тіла задаються': 'Solids are defined by their', 'мінімальним кутом і розміром у блоках': 'minimum corner and size in blocks',
  '. Блок належить фігурі, якщо його центр задовольняє рівняння — тому парні й непарні розміри симетричні. "Розріз" лишає половину (напр. купол = верхня половина еліпсоїда), а площина розрізу проходить через крайній ряд.': '. A block belongs to the shape if its centre satisfies the equation, so both even and odd sizes are symmetric. "Cut" keeps one half (e.g. a dome = the top half of an ellipsoid); the cut plane passes through the edge row.',
  'Шаблони': 'Templates', 'Купол Ø31': 'Dome Ø31', 'Еліпсоїдний ангар 41×20×61': 'Ellipsoid hangar 41×20×61', 'Тунель-арка (циліндр)': 'Arch tunnel (cylinder)',
  'Сфера Ø21': 'Sphere Ø21', 'Градирня': 'Cooling tower', 'Тор': 'Torus', 'Конус': 'Cone', 'Хвиляста стеля': 'Wavy ceiling',
  'Тіло': 'Solid', 'Паралелепіпед (Box)': 'Box', 'Сфера / Еліпсоїд': 'Sphere / Ellipsoid', 'Циліндр (еліптичний)': 'Cylinder (elliptic)',
  'Конус / Зрізаний конус': 'Cone / Frustum', 'Піраміда': 'Pyramid', 'Тор (бублик)': 'Torus (donut)', 'Параболоїд (чаша)': 'Paraboloid (bowl)',
  'Гіперболоїд (градирня)': 'Hyperboloid (cooling tower)', 'Суперeліпсоїд (скруглений куб)': 'Superellipsoid (rounded cube)',
  'Хвиляста поверхня (синусоїда)': 'Wavy surface (sine)', 'Своя формула F(x,y,z) ≤ 0': 'Custom formula F(x,y,z) ≤ 0',
  'X (мін. кут)': 'X (min corner)', 'Розмір X': 'Size X', 'Розмір Y': 'Size Y', 'Розмір Z': 'Size Z', 'Вісь': 'Axis', 'Y (вертикаль)': 'Y (vertical)',
  'Розріз': 'Cut', 'Немає (ціле тіло)': 'None (whole solid)', 'Верхня половина (купол)': 'Top half (dome)', 'Нижня половина (чаша)': 'Bottom half (bowl)',
  '+X половина': '+X half', '−X половина': '−X half', '+Z половина': '+Z half', '−Z половина': '−Z half', 'Чверть (+X,+Y)': 'Quarter (+X,+Y)',
  'Порожнисте (оболонка)': 'Hollow (shell)', 'Суцільне': 'Solid', 'Товщина стінки': 'Wall thickness',
  'Щільна оболонка (без діагональних щілин, 26-сусідів)': 'Tight shell (no diagonal gaps, 26-neighbour)', 'Відкриті торці (без кришок по осі)': 'Open ends (no caps along the axis)',
  'Коефіцієнт': 'Ratio', 'Степінь n (2 = еліпсоїд, ∞ = куб)': 'Exponent n (2 = ellipsoid, ∞ = cube)', 'Перевернути': 'Flip',
  'Амплітуда': 'Amplitude', 'Період по X': 'Period along X', 'Період по Z (0=нема)': 'Period along Z (0 = none)', 'Фаза °': 'Phase °',
  'F(x,y,z) ≤ 0 — x,y,z від центру; a,b,c = півосі; доступні sin, cos, sqrt, abs, PI, ^': 'F(x,y,z) ≤ 0 — x,y,z from the centre; a,b,c = semi-axes; sin, cos, sqrt, abs, PI, ^ available',
  'Поворот X°': 'Rotate X°', 'Поворот Y°': 'Rotate Y°', 'Поворот Z°': 'Rotate Z°',
  'Операція (як у Fusion)': 'Operation (as in Fusion)', 'Додати (Join)': 'Join', 'Вирізати (Cut)': 'Cut', 'Замінити існуючі блоки': 'Replace existing blocks',
  'Перетин (лишити тільки всередині)': 'Intersect (keep only inside)', 'Застосувати (Enter)': 'Apply (Enter)', 'Застосувати й виділити': 'Apply and select',
  'Позиція з кліку (O)': 'Position from click (O)', 'До виділення': 'Fit to selection', 'Рух фігури': 'Move shape', 'або': 'or',
  'Після цього фігуру можна рухати стрілками': 'Then move the shape with the arrow keys',
  'блоків · розмір': 'blocks · size', 'Помилка в параметрах': 'Invalid parameters', '0 блоків — перевірте розміри': '0 blocks — check the sizes',
  // sketch
  'Як у Fusion:': 'As in Fusion:', '2D-профіль на площині → Видавлювання / Обертання': '2D profile on a plane → Extrude / Revolve',
  '. Арки (еліпс, парабола, ланцюгова, готична) рахуються точно за рівнянням; основа арки відкрита. Ширина — проліт у блоках, висота — від основи до вершини включно.': '. Arches (ellipse, parabola, catenary, gothic) are computed exactly from their equations; the arch base is open. Width — span in blocks, height — from the base to the apex inclusive.',
  'Ребра': 'Ribs', '= каркас: лишається кожен N-й зріз.': '= frame: every N-th slice is kept.',
  'Ангар: напівеліпс 41×20×60': 'Hangar: half-ellipse 41×20×60', 'Каркас ангара (ребра)': 'Hangar frame (ribs)', 'Параболічний ангар': 'Parabolic hangar',
  'Готична арка': 'Gothic arch', 'Купол-ланцюгова (обертання)': 'Catenary dome (revolve)', 'Вежа-восьмикутник': 'Octagonal tower', 'Зірка': 'Star',
  'Профіль': 'Profile', 'Прямокутник': 'Rectangle', 'Коло / Еліпс': 'Circle / Ellipse', 'Суперeліпс (скруглений прямокутник)': 'Superellipse (rounded rectangle)',
  'Правильний многокутник': 'Regular polygon', 'Арка: напівеліпс (ангар)': 'Arch: half-ellipse (hangar)', 'Арка: парабола': 'Arch: parabola',
  'Арка: ланцюгова лінія (catenary)': 'Arch: catenary', 'Арка: готична (стрільчаста)': 'Arch: gothic (pointed)', 'Арка: суперeліпс': 'Arch: superellipse',
  'Свій многокутник (точки)': 'Custom polygon (points)', 'Своя нерівність f(u,v) ≤ 0': 'Custom inequality f(u,v) ≤ 0',
  'Площина ескізу': 'Sketch plane', 'XY (фронт, видавлювання по Z)': 'XY (front, extrude along Z)', 'ZY (бік, видавлювання по X)': 'ZY (side, extrude along X)',
  'XZ (підлога, видавлювання вгору)': 'XZ (floor, extrude up)', 'Ширина (проліт)': 'Width (span)', 'Висота': 'Height', 'Операція': 'Feature',
  'Видавити': 'Extrude', 'Обертання': 'Revolve', 'Плоский (1 шар)': 'Flat (1 layer)', 'Довжина видавлювання': 'Extrude length',
  'Ребра кожні N (0 = суцільно)': 'Ribs every N (0 = solid)', 'Кут обертання °': 'Revolve angle °', 'Відкриті торці (без кришок)': 'Open ends (no caps)',
  'Степінь n': 'Exponent n', 'Кількість сторін/променів': 'Number of sides/points', 'Внутрішній радіус (0..1)': 'Inner radius (0..1)', 'Поворот профілю °': 'Profile rotation °',
  'Точки "x,y" через ";" (у блоках від мін. кута профілю)': 'Points "x,y" separated by ";" (in blocks from the profile\'s min corner)',
  'f(u,v) ≤ 0 — u,v від центру; a,b = півосі': 'f(u,v) ≤ 0 — u,v from the centre; a,b = semi-axes',
  // curves
  'Криві з товщиною (кругла "кисть"). 2D-криві лежать у площині і можуть бути видавлені на висоту (напр. хвиляста стіна). Позиція — центр першого блоку кривої.': 'Curves with thickness (round "brush"). 2D curves lie in a plane and can be extruded (e.g. a wavy wall). Position — centre of the curve\'s first block.',
  'Синусоїдна стіна': 'Sine wall', 'Гвинтові сходи': 'Spiral stairs', 'Ланцюг моста': 'Bridge chain', 'Спіраль': 'Spiral', 'Крива': 'Curve',
  'Синусоїда': 'Sine wave', 'Парабола y = k·x²': 'Parabola y = k·x²', 'Ланцюгова лінія': 'Catenary', 'Спіраль Архімеда': 'Archimedean spiral',
  'Своя функція v = f(u)': 'Custom function v = f(u)', 'Гелікс (гвинтова лінія)': 'Helix', 'Параметрична x(t), y(t), z(t)': 'Parametric x(t), y(t), z(t)',
  'Крива Безьє (точки)': 'Bézier curve (points)', 'Площина': 'Plane', 'XZ (горизонтальна)': 'XZ (horizontal)', 'XY (вертикальна, вздовж X)': 'XY (vertical, along X)',
  'ZY (вертикальна, вздовж Z)': 'ZY (vertical, along Z)', 'Довжина': 'Length', 'Період': 'Period', 'k (кривизна)': 'k (curvature)', 'Провисання/висота': 'Sag/height',
  'Радіус': 'Radius', 'Обертів': 'Turns', 'Приріст радіуса за оберт': 'Radius growth per turn', 'Крок (висота оберту)': 'Pitch (height per turn)',
  't від': 't from', 't до': 't to', 'Контрольні точки "x,y,z" через ";" (відносно позиції)': 'Control points "x,y,z" separated by ";" (relative to the position)',
  'Товщина (діаметр)': 'Thickness (diameter)', 'Видавити на (блоків)': 'Extrude by (blocks)', 'Без діагональних щілин (для товщини 1)': 'No diagonal gaps (for thickness 1)',
  // selection panel
  'Інструмент': 'Tool', ': два кліки в сцені. Або введіть координати вручну.': ': two clicks in the scene. Or type the coordinates.',
  'Від': 'From', 'До': 'To', 'Усе': 'All', 'Скинути (Esc)': 'Clear (Esc)', 'Лише блоки в рамці': 'Only blocks inside the box', 'Рух виділеного': 'Move selection',
  'Заповнити': 'Fill', 'Видалити (Del)': 'Delete (Del)', 'Замінити всі на поточний': 'Replace all with current', 'Стіни': 'Walls', 'Каркас (ребра)': 'Frame (edges)',
  'Коробка': 'Box', 'Порожнина, товщина': 'Hollow, thickness', 'щільна': 'tight', 'Зробити порожнистим': 'Make hollow', 'Буфер': 'Clipboard',
  'Копіювати (Ctrl+C)': 'Copy (Ctrl+C)', 'Вирізати (Ctrl+X)': 'Cut (Ctrl+X)', 'Вставити в мін. кут виділення (Ctrl+V)': 'Paste at the selection\'s min corner (Ctrl+V)',
  'Перетворення': 'Transform', 'Зсув': 'Offset', 'копія': 'copy', 'Перемістити': 'Move', 'Поворот навколо': 'Rotate around', 'Повернути': 'Rotate',
  'Дзеркало по': 'Mirror along', 'на місці': 'in place', 'копія поруч': 'copy alongside', 'копія зі спільним рядом (непарна симетрія)': 'copy sharing the middle row (odd symmetry)',
  'Віддзеркалити': 'Mirror', 'Масштаб ×': 'Scale ×', 'Збільшити': 'Scale up', 'Масиви (Pattern)': 'Patterns (arrays)', 'Лінійний: к-сть': 'Linear: count',
  'крок': 'step', 'Створити': 'Create', 'Круговий (вісь Y): к-сть': 'Circular (Y axis): count', 'кут': 'angle', 'центр X': 'centre X', 'центр виділення': 'selection centre',
  'Немає виділення': 'No selection',
  // import
  'З Fusion 360:': 'From Fusion 360:', 'тіло → ПКМ →': 'body → right-click →',
  '(STL/OBJ) — модель вокселізується в блоки. Ескіз → ПКМ →': '(STL/OBJ) — the model is voxelized into blocks. Sketch → right-click →',
  '— контур растеризується на площину (з видавлюванням).': '— the outline is rasterized onto a plane (with extrusion).',
  'Схематики:': 'Schematics:', '.nbt (Create/ванільні), .schem (WorldEdit), .litematic.': '.nbt (Create/vanilla), .schem (WorldEdit), .litematic.',
  'Вибрати файл…': 'Choose file…', 'Файл не вибрано': 'No file selected', 'Найбільший розмір у блоках (0 = за масштабом)': 'Largest size in blocks (0 = use scale)',
  'Блоків на одиницю моделі (мм → 0.001 = 1 блок/м)': 'Blocks per model unit (mm → 0.001 = 1 block/m)', 'Модель Z-вгору (Fusion за замовчуванням)': 'Model is Z-up (Fusion default)',
  'Суцільне заповнення (інакше лише поверхня)': 'Solid fill (otherwise surface only)', 'XZ (план)': 'XZ (plan)', 'XY (фасад)': 'XY (facade)',
  'Заповнити замкнені контури': 'Fill closed outlines', 'Видавити на': 'Extrude by',
  // fill panel
  'Розумна заливка по контуру': 'Smart contour fill', 'Заливає простір,': 'Fills the space', 'замкнений існуючими блоками': 'enclosed by existing blocks',
  ', будь-якої форми (еліпс, арка, купол). "Зрізи" — кожен шар окремо: напр. для ребер ангара вздовж Z оберіть': ', of any shape (ellipse, arch, dome). "Slices" — each layer separately: e.g. for hangar ribs along Z choose',
  ', і кожне ребро заллється по своєму контуру. "Основа закрита" — низ області вважається стіною, тому арка/купол на землі теж заливається. Працює в межах виділення (або всієї моделі).': ', and every rib is filled along its own outline. "Closed base" — the bottom of the area counts as a wall, so an arch/dome standing on the ground gets filled too. Works within the selection (or the whole model).',
  'Режим': 'Mode', 'Зрізи ⟂ Z (контури в площині XY)': 'Slices ⟂ Z (outlines in the XY plane)', 'Зрізи ⟂ X (контури в площині ZY)': 'Slices ⟂ X (outlines in the ZY plane)',
  'Зрізи ⟂ Y (горизонтальні контури)': 'Slices ⟂ Y (horizontal outlines)', '3D — замкнені об\'єми': '3D — closed volumes', 'Основа закрита (низ області = стіна)': 'Closed base (bottom of the area = wall)',
  'Площина для інструмента Заливка (G)': 'Plane for the Fill tool (G)', 'Авто — горизонтальний шар у місці кліку (крізь дірку)': 'Auto — horizontal layer where you click (through the hole)',
  'XZ (горизонтальна, від грані)': 'XZ (horizontal, from the face)', 'Залити замкнені області': 'Fill enclosed areas', 'Інструмент Заливка (G)': 'Fill tool (G)',
  'Візерунок блоків': 'Block pattern', 'Коли увімкнено,': 'When enabled,', 'усі': 'all',
  'операції (ставити, фігури, заливка, заповнення, стіни…) беруть блоки з візерунку. Список: один блок на рядок, число після нього — вага.': 'operations (place, shapes, fill, walls…) take their blocks from the pattern. List: one block per line, the number after it is the weight.',
  'Використовувати візерунок для всіх операцій': 'Use the pattern for all operations', 'Тип': 'Type', 'Один блок (поточний)': 'Single block (current)',
  'Випадковий мікс (за вагами)': 'Random mix (by weight)', 'Шахівниця (чергування)': 'Checkerboard', 'Смуги вздовж осі': 'Stripes along an axis',
  'Градієнт по висоті (знизу → вгору)': 'Height gradient (bottom → top)', 'Блоки (id вага)': 'Blocks (id weight)', 'Вісь смуг': 'Stripe axis', 'Ширина смуги': 'Stripe width',
  'Від Y': 'From Y', 'До Y': 'To Y', 'Розмиття переходу': 'Transition blur', 'Поточний блок у список': 'Current block to the list', 'Висота з виділення/моделі': 'Height from selection/model',
  'Перефарбування (у виділенні або всій моделі)': 'Repaint (in the selection or the whole model)', 'Перефарбувати все': 'Repaint all', 'Лише поверхню': 'Surface only',
  'Замінити тип': 'Replace type', 'На поточний': 'With current',
  'Підказка: піпеткою (I) виберіть блок, який хочете замінити, скопіюйте його id сюди, потім виберіть новий блок.': 'Tip: pick the block you want to replace with the picker (I), copy its id here, then choose the new block.',
  // view panel
  'Пошарово (для будівництва в грі)': 'Layer by layer (for building in game)', 'обмежити висоту': 'limit height', 'лише один шар': 'single layer only',
  'У режимі "лише один шар" клік по сітці ставить блоки на цей шар.': 'In "single layer" mode clicking the grid places blocks on that layer.',
  'Текстур-пак': 'Texture pack', 'Завантажте ресурс-пак Minecraft (': 'Load a Minecraft resource pack (',
  ') — блоки отримають його текстури, а текстури з паку, яких немає в списку, з\'являться в палітрі як нові блоки. Підходить і': ') — blocks get its textures, and pack textures that are not in the list appear in the palette as new blocks. You can also load a',
  'моду (напр. Create) або клієнта Minecraft (': 'of a mod (e.g. Create) or of the Minecraft client (',
  ') — для ванільних текстур. Паки зберігаються в браузері; пізніший перекриває попередній.': ') — for vanilla textures. Packs are kept in the browser; a later pack overrides an earlier one.',
  'Завантажити пак…': 'Load pack…', 'показувати текстури': 'show textures', 'Прибрати пак': 'Remove pack', 'Не завантажено — блоки показуються кольорами.': 'None loaded — blocks are shown as colours.',
  'Сцена': 'Scene', 'Сітка під моделлю росте автоматично, коли будуєте за її межами. Робоча область: ±65 536 блоків по кожній осі.': 'The ground grid grows automatically when you build past its edge. Working area: ±65,536 blocks on each axis.',
  'Матеріали': 'Materials', '(у виділенні)': '(in selection)', '(уся модель)': '(whole model)', 'Разом': 'Total',
  // info dialog header
  'Як користуватись': 'User guide', 'Що нового': 'What\'s new', 'Про проект': 'About', 'Закрити (Esc)': 'Close (Esc)',
  // messages
  'Клікніть у сцені — позиція (мін. кут) запишеться в активну фігуру': 'Click in the scene — the position (min corner) goes into the active shape',
  'Клік — перший кут, другий клік — протилежний кут. Ctrl+клік — додати ще одну область': 'Click — first corner, second click — opposite corner. Ctrl+click — add another area', 'Клік — початок, другий клік — кінець лінії': 'Click — start, second click — end of the line',
  'Клік по блоку — виділити всю фігуру (Shift або Ctrl — додати, Alt — лише блоки того ж типу). Далі стрілки ←↑→↓ і PgUp/PgDn (Shift = ×5)': 'Click a block to select the whole shape (Shift or Ctrl — add, Alt — same block type only). Then arrows ←↑→↓ and PgUp/PgDn (Shift = ×5)',
  'Клік у порожнє місце всередині контуру — заливка (площина у вкладці "Заповнення"). Shift+клік по блоку — перефарбувати область': 'Click an empty spot inside an outline to fill it (plane in the "Fill" tab). Shift+click a block — repaint the area',
  'Клікніть по області з блоками': 'Click on an area with blocks', 'Під курсором немає замкненого горизонтального контуру (у межах моделі/виділення)': 'No closed horizontal outline under the cursor (within the model/selection)',
  'Лінія. Наступний клік продовжить, Esc — завершити': 'Line. Next click continues it, Esc — finish', 'Немає блоків': 'No blocks', 'Немає попереднього перегляду': 'No preview',
  'Спочатку виберіть файл': 'Choose a file first', 'Спочатку виділіть область (S)': 'Select an area first (S)', 'Буфер порожній': 'Clipboard is empty',
  'Відкрийте вкладку фігури/ескізу/кривої/імпорту': 'Open a shape/sketch/curve/import tab', 'Проект збережено': 'Project saved',
  'Експортовано .nbt (DataVersion 3955, 1.21.1)': 'Exported .nbt (DataVersion 3955, 1.21.1)', 'Експортовано .nbt з повітрям': 'Exported .nbt with air', 'Експортовано .schem (Sponge v3)': 'Exported .schem (Sponge v3)',
  'Не знайдено замкнених областей — перевірте режим/виділення': 'No enclosed areas found — check the mode/selection',
  'Прогулянка: клікніть у сцену, якщо миша не захопилась. Esc — вийти': 'Walk mode: click the scene if the mouse is not captured. Esc — exit',
  'Очистити все? (можна скасувати Ctrl+Z)': 'Clear everything? (Ctrl+Z can undo it)', 'Замінити поточний проект?': 'Replace the current project?',
  'Назва файлу (латиницею, без пробілів — для /place template):': 'File name (Latin letters, no spaces — for /place template):',
  // errors
  'Забагато блоків для заливки': 'Too many blocks to fill', 'Клікніть по блоку': 'Click a block', 'Початкова точка зайнята блоком': 'The start point is occupied by a block',
  'Контур не замкнений — заливка "витікає" за межі. Виділіть область або закрийте контур': 'The outline is not closed — the fill leaks out. Select an area or close the outline',
  'Модель без трикутників': 'The model has no triangles', 'Невідомий формат проекту': 'Unknown project format', 'Немає блоків для експорту': 'No blocks to export',
  'Область завелика для заливки': 'Area too large to fill', 'Потрібно щонайменше 2 точки x,y,z': 'At least 2 points x,y,z are required', 'Потрібно щонайменше 3 точки': 'At least 3 points are required',
  'Старий MCEdit .schematic (до 1.13) не підтримується': 'Legacy MCEdit .schematic (pre-1.13) is not supported', 'У DXF не знайдено ліній': 'No lines found in the DXF',
  'У архіві немає текстур блоків (assets/<ns>/textures/block/*.png)': 'The archive has no block textures (assets/<ns>/textures/block/*.png)',
  'Це не NBT файл': 'Not an NBT file', 'Це не zip/jar архів': 'Not a zip/jar archive',
  'Schematica — CAD для схематик Minecraft': 'Schematica — CAD for Minecraft schematics',
  "Лінійка: кліками ставте точки (по блоках або сітці). Наведіть на відрізок — побачите середину й чверті. Backspace — прибрати точку, Esc — завершити вимір, ще раз Esc — очистити": "Ruler: click to set points (on blocks or the grid). Hover a segment to see its middle and quarters. Backspace — remove a point, Esc — finish the measurement, Esc again — clear",
  "Вимір завершено й лишається на екрані. Esc — прибрати, клік — новий вимір": "Measurement finished and kept on screen. Esc — remove it, click — new measurement",
  "Вимір завершено. Клік — новий вимір, Esc — прибрати": "Measurement finished. Click — new measurement, Esc — remove",
  "Esc (двічі)": "Esc (twice)",
  "Не вдалося зберегти в браузері (сховище переповнене?)": "Could not save in the browser (storage full?)",
  "Мої візерунки": "My patterns",
  "Збережені налаштування візерунку (тип, блоки, шум, seed…). Клік по картці — завантажити й увімкнути. Зберігаються лише в цьому браузері; щоб перенести на інший комп'ютер — «Експорт» і «Імпорт».": "Saved pattern settings (type, blocks, noise, seed…). Click a card to load and turn it on. They are kept only in this browser; to move them to another computer use Export and Import.",
  "Зберегти поточний…": "Save current…",
  "Імпорт…": "Import…",
  "Нещодавні": "Recent",
  "Візерунок завантажено й увімкнено": "Pattern loaded and turned on",
  "Назва візерунка:": "Pattern name:",
  "Завантажити цей візерунок": "Load this pattern",
  "Видалити": "Delete",
  "Зберегти в «Мої візерунки»": "Save to My patterns",
  "Видалити візерунок?": "Delete the pattern?",
  "Поки порожньо. Налаштуйте візерунок і натисніть «Зберегти поточний…».": "Empty so far. Set up a pattern and press \"Save current…\".",
  "Виберіть тип візерунку (не «Один блок»)": "Choose a pattern type (not \"Single block\")",
  "Немає збережених візерунків": "No saved patterns",
  "У файлі немає візерунків Schematica": "The file has no Schematica patterns",
  "Розмір: виділіть прямокутну область інструментом Виділення (S) — на її гранях з'являться ручки": "Size: select a box area with the Select tool (S) — handles appear on its faces",
  "Розмір виділення (T): тягніть кубик на грані — розширити або звузити виділення": "Selection size (T): drag a cube on a face to grow or shrink the selection",
};
/** German is kept by English text; a few Ukrainian words share one English word but not one German one */
const DE_BY_UK = { 'Суцільне': 'Massiv', 'Вирізати (Cut)': 'Abziehen (Cut)', 'Тіло': 'Körper', 'Коробка': 'Kasten' };
const DE = Object.fromEntries(Object.entries(EN).map(([k, v]) => [k, DE_BY_UK[k] ?? DE_BY_EN[v] ?? v]));
const DICT = new Map(Object.entries(LANG === 'ru' ? RU : LANG === 'de' ? DE : EN).map(([k, v]) => [norm(k), v]));

const N = '([\\d\\s\\u00a0\\u202f.,]+)';
const EN_PATTERNS = [
  [/^Візерунок збережено: (.*)$/, (m, p) => `Pattern saved: ${p}`], [/^Імпортовано візерунків: (\d+)$/, (m, n) => `Patterns imported: ${n}`],
  [new RegExp(`^${N} блоків$`), (m, n) => `${n} blocks`],
  [new RegExp(`^${N} трикутників$`), (m, n) => `${n} triangles`],
  [new RegExp(`^${N} контурів$`), (m, n) => `${n} outlines`],
  [new RegExp(`^(.+), ${N} блоків$`), (m, f, n) => `${f}, ${n} blocks`],
  [/^· від \((.*)\) до \((.*)\) · (\d+) мс$/, (m, a, b, t) => `· from (${a}) to (${b}) · ${t} ms`],
  [/^≈ (\d+) стаків \((.*) шалкерів\)$/, (m, a, b) => `≈ ${a} stacks (${b} shulker boxes)`],
  [/^\((\d+)ст \+ (\d+)\)$/, (m, a, b) => `(${a} st + ${b})`],
  [/^Виділення (\S+) \((.*) → (.*)\)$/, (m, s, a, b) => `Selection ${s} (${a} → ${b})`],
  [/^Виділена фігура:$/, () => 'Selected shape:'], [/^Областей:$/, () => 'Areas:'], [/^, блоків у них:$/, () => ', blocks in them:'],
  [/^Виділено областей: (\d+)$/, (m, n) => `Selected areas: ${n}`],
  [/^Додано область — усього (\d+)\. .*$/, (m, n) => `Area added — ${n} in total. Ctrl+click — one more, Esc — clear`], [/^блоків, габарит$/, () => 'blocks, extent'],
  [/^Розмір$/, () => 'Size'], [/^, блоків всередині:$/, () => ', blocks inside:'],
  [new RegExp(`^Залито ${N} блоків у шарі Y=(-?\\d+)$`), (m, n, y) => `Filled ${n} blocks in layer Y=${y}`],
  [new RegExp(`^Залито ${N} блоків$`), (m, n) => `Filled ${n} blocks`],
  [new RegExp(`^Перефарбовано ${N} блоків$`), (m, n) => `Repainted ${n} blocks`],
  [new RegExp(`^Скопійовано ${N} блоків$`), (m, n) => `Copied ${n} blocks`],
  [new RegExp(`^Виділено фігуру: ${N} блоків\\. (.*)$`), (m, n) => `Selected shape: ${n} blocks. Arrows / PgUp / PgDn — move, Ctrl+C — copy, Del — delete`],
  [new RegExp(`^Застосовано й виділено ${N} блоків — .*$`), (m, n) => `Applied and selected ${n} blocks — move with the arrows / PgUp / PgDn`],
  [new RegExp(`^Застосовано: ${N} блоків\\. .*$`), (m, n) => `Applied: ${n} blocks. Preview hidden (H — show, changing a parameter too)`],
  [/^Текстур-пак "(.*)": (\d+) текстур блоків$/, (m, f, n) => `Texture pack "${f}": ${n} block textures`],
  [/^Читаю текстур-пак (.*)…$/, (m, f) => `Reading texture pack ${f}…`],
  [/^Позиція: (.*)$/, (m, p) => `Position: ${p}`], [/^Вибрано (.*)$/, (m, p) => `Picked ${p}`],
  [/^Відкрито (.*)$/, (m, p) => `Opened ${p}`], [/^Імпортовано: (.*)$/, (m, p) => `Imported: ${p}`],
  [/^Завантажено (.*) — налаштуйте і натисніть "Застосувати"$/, (m, p) => `Loaded ${p} — adjust and press "Apply"`],
  [/^Задалеко: (.*) блоків\. Зменшіть розмір\.$/, (m, p) => `Too large: ${p} blocks. Reduce the size.`],
  [/^Занадто великий об'єм \((.*)\)$/, (m, p) => `Volume too large (${p})`],
  [/^Невідом\S+ (фігура|профіль|крива|формат схематики:|NBT тег) (.*)$/, (m, w, p) => `Unknown ${{ 'фігура': 'shape', 'профіль': 'profile', 'крива': 'curve', 'формат схематики:': 'schematic format:', 'NBT тег': 'NBT tag' }[w]} ${p}`],
  [/^Непідтримуване стиснення zip: (.*)$/, (m, p) => `Unsupported zip compression: ${p}`],
  [/^Помилка: (.*)$/, (m, e) => `Error: ${tr(e)}`],
  [/^Невідоме слово у формулі: (.*)$/, (m, w) => `Unknown word in the formula: ${w}`],
  [/^P(\d+)→P(\d+) напряму$/, (m, a, b) => `P${a}→P${b} straight`],
  [/^Δ (.*) · (\d+) бл\.$/, (m, d, n) => `Δ ${d} · ${n} blocks`],
  [/^Точка мосту (\d+): (.*) — клікайте далі, інший інструмент — завершити$/, (m, n, p) => `Bridge point ${n}: ${p} — keep clicking, another tool finishes`],
  [/^Пресет: (.*)$/, (m, p) => `Preset: ${tr(p)}`],
  [/^(.*): перегляд там, куди дивиться камера — W\/R для руху й повороту, Enter — поставити$/, (m, p) => `${tr(p)}: preview where the camera looks — W/R to move and turn, Enter to place`],
];

const PATTERNS = LANG === 'ru' ? RU_PATTERNS(tr) : LANG === 'de' ? DE_PATTERNS(tr) : EN_PATTERNS;

export function tr(s) {
  if (LANG === 'uk' || !s) return s;
  const k = norm(s);
  const hit = DICT.get(k);
  if (hit !== undefined) return hit;
  for (const [re, fn] of PATTERNS) { const m = k.match(re); if (m) return fn(...m); }
  return s;
}

const CYR = /[А-Яа-яІіЇїЄєҐґ]/;
function trNode(n) {
  const v = n.nodeValue; if (!v || !CYR.test(v)) return;
  if (n.parentElement?.closest('#infoBody, #palette, textarea, [data-notr]')) return;
  const t = tr(v);
  if (t !== v) { const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0]; n.nodeValue = lead + t + tail; }
}
function trEl(e) {
  for (const a of ['title', 'placeholder']) { const v = e.getAttribute?.(a); if (v && CYR.test(v)) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } }
}
function trTree(root) {
  if (root.nodeType === 3) return trNode(root);
  if (root.nodeType !== 1) return;
  trEl(root);
  root.querySelectorAll('[title],[placeholder]').forEach(trEl);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) trNode(n);
}

/** translate the page now and keep translating new content */
export function startTranslation() {
  document.documentElement.lang = LANG;
  if (LANG === 'uk') return;
  document.title = tr(document.title);
  trTree(document.body);
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') trEl(m.target);
      else m.addedNodes.forEach(trTree);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
}
