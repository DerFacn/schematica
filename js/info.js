// "Info" dialog: user guide, changelog, about — in Ukrainian and English.
// To add a release: put a new entry at the top of CHANGELOG and bump APP_VERSION.
import { LANG } from './i18n.js';
import { icon } from './icons.js';

export const APP_VERSION = '0.10.0';
export const REPO_URL = 'https://github.com/DerFacn/schematica';

/** newest first; every entry has uk and en text */
export const CHANGELOG = [
  {
    v: '0.10.0',
    uk: ['Ліва панель із підказками, мої візерунки, розмір виділення, німецька', [
      'Нова мова: <b>німецька</b>. При першому відкритті мова береться з браузера (українська, англійська, російська чи німецька), інакше — англійська; вибір у списку вгорі праворуч запам\'ятовується.',
      'Ліва панель: інструменти зібрані в групи (<b>Блоки</b>, <b>Виділення</b>, <b>Малювання</b>, <b>Вимір і позиція</b>) і стали кнопками-іконками. Наведіть на кнопку — з\'явиться <b>підказка з малюнком</b>, як користуватися інструментом, і плашкою клавіш.',
      '<b>Мої візерунки</b> у вкладці «Заповнення»: збережіть налаштування візерунку (мапа висот, дорога, мікс…) і потім вибирайте їх одним кліком. Останні використані візерунки самі потрапляють у «Нещодавні». Усе зберігається в браузері; «Експорт» / «Імпорт» переносять візерунки на інший комп\'ютер.',
      'Маніпулятор: новий режим <b>Розмір (T)</b> — на гранях рамки виділення з\'являються кубики, тягніть їх, щоб розширити чи звузити виділення, як у Blender.',
      'Лінійка: перший Esc завершує вимір (лінія до курсора зникає, вимір лишається на екрані), другий — прибирає його. Клік після завершення починає новий вимір.',
      'Гарячі клавіші працюють на будь-якій розкладці: на українській чи російській діє клавіша на тому ж місці, що й латинська літера, а 6 / 8 — і з цифр на numpad.',
      'Нова ліцензія <b>Schematica License 1.0</b>: безкоштовно для некомерційного використання, хостинг для інших — без реклами й з посиланням на автора, форки — з посиланням на оригінал; права на внески переходять до автора.',
    ]],
    en: ['Left panel with tooltips, my patterns, selection size, German', [
      'New language: <b>German</b>. On the first visit the browser\'s language is used (Ukrainian, English, Russian or German), otherwise English; the choice in the list at the top right is remembered.',
      'Left panel: tools are grouped (<b>Blocks</b>, <b>Selection</b>, <b>Drawing</b>, <b>Measure &amp; position</b>) and are icon buttons now. Hover a button to see a <b>tooltip with a picture</b>, how to use the tool and its keys.',
      '<b>My patterns</b> in the Fill tab: save pattern settings (height map, road, mix…) and pick them again with one click. Patterns you used lately show up in "Recent" by themselves. Everything is kept in the browser; Export / Import move patterns to another computer.',
      'Manipulator: a new <b>Size (T)</b> mode — cubes appear on the faces of the selection box; drag them to grow or shrink the selection, like in Blender.',
      'Ruler: the first Esc finishes the measurement (the line to the cursor goes, the measurement stays on screen), the second removes it. A click after that starts a new one.',
      'Shortcuts work on any layout: on a Cyrillic one the key in the place of the Latin letter works, and 6 / 8 work from the numpad too.',
      'New licence <b>Schematica License 1.0</b>: free for noncommercial use, hosting for others without ads and with credit to the author, forks must link to the original; rights in contributions pass to the author.',
    ]],
    ru: ['Левая панель с подсказками, мои узоры, размер выделения, немецкий', [
      'Новый язык: <b>немецкий</b>. При первом открытии язык берётся из браузера (украинский, английский, русский или немецкий), иначе — английский; выбор в списке вверху справа запоминается.',
      'Левая панель: инструменты собраны в группы (<b>Блоки</b>, <b>Выделение</b>, <b>Рисование</b>, <b>Замер и позиция</b>) и стали кнопками-иконками. Наведите на кнопку — появится <b>подсказка с рисунком</b>, как пользоваться инструментом, и плашкой клавиш.',
      '<b>Мои узоры</b> во вкладке «Заполнение»: сохраните настройки узора (карта высот, дорога, микс…) и потом выбирайте их одним кликом. Последние использованные узоры сами попадают в «Недавние». Всё хранится в браузере; «Экспорт» / «Импорт» переносят узоры на другой компьютер.',
      'Манипулятор: новый режим <b>Размер (T)</b> — на гранях рамки выделения появляются кубики, тяните их, чтобы расширить или сузить выделение, как в Blender.',
      'Линейка: первый Esc завершает замер (линия к курсору исчезает, замер остаётся на экране), второй — убирает его. Клик после завершения начинает новый замер.',
      'Горячие клавиши работают на любой раскладке: на русской или украинской действует клавиша на месте латинской буквы, а 6 / 8 — и с цифр на numpad.',
      'Новая лицензия <b>Schematica License 1.0</b>: бесплатно для некоммерческого использования, хостинг для других — без рекламы и со ссылкой на автора, форки — со ссылкой на оригинал; права на вклад переходят к автору.',
    ]],
    de: ['Linke Leiste mit Tooltips, meine Muster, Auswahlgröße, Deutsch', [
      'Neue Sprache: <b>Deutsch</b>. Beim ersten Besuch wird die Sprache des Browsers gewählt (Ukrainisch, Englisch, Russisch oder Deutsch), sonst Englisch; die Auswahl oben rechts bleibt gespeichert.',
      'Linke Leiste: Die Werkzeuge sind gruppiert (<b>Blöcke</b>, <b>Auswahl</b>, <b>Zeichnen</b>, <b>Messen &amp; Position</b>) und sind jetzt Symbolknöpfe. Fahre über einen Knopf, um einen <b>Tooltip mit Bild</b>, eine Anleitung und die Tasten zu sehen.',
      '<b>Meine Muster</b> im Reiter „Füllen“: Speichere Mustereinstellungen (Höhenkarte, Straße, Mischung…) und wähle sie später mit einem Klick. Zuletzt benutzte Muster landen von selbst unter „Zuletzt“. Alles bleibt im Browser; Export / Import bringen die Muster auf einen anderen Computer.',
      'Manipulator: neuer Modus <b>Größe (T)</b> — auf den Flächen des Auswahlrahmens erscheinen Würfel; ziehe sie, um die Auswahl zu vergrößern oder zu verkleinern, wie in Blender.',
      'Lineal: Das erste Esc beendet die Messung (die Linie zum Mauszeiger verschwindet, die Messung bleibt sichtbar), das zweite entfernt sie. Ein Klick danach beginnt eine neue Messung.',
      'Tastenkürzel funktionieren auf jeder Belegung: Auf QWERTZ gilt der aufgedruckte Buchstabe, auf einer kyrillischen die Taste an der Stelle des lateinischen Buchstabens; 6 / 8 gehen auch über den Nummernblock.',
      'Neue Lizenz <b>Schematica License 1.0</b>: kostenlos für nichtkommerzielle Nutzung, Hosting für andere ohne Werbung und mit Nennung des Autors, Forks mit Link auf das Original; die Rechte an Beiträgen gehen an den Autor.',
    ]],
  },
  {
    v: '0.9.0',
    uk: ['Градієнт-дороги, лінійка, нові фігури, мости', [
      'Візерунок <b>«Градієнт із шумом і міксом»</b>: смуги блоків уздовж осі, від середини до країв (дорога) або від центру по колу; у кожній смузі — мікс кількох блоків через <code>|</code>, а шум робить межі хвилястими. Кнопка «Приклад: дорога» — стежка посередині, гравій і трава по краях.',
      'Нові інструменти: <b>шестикутник</b> (6), <b>восьмикутник</b> (8), <b>хрестик</b> ✕ / ✚ (X) і <b>стрілка</b> (A) з налаштовною товщиною.',
      '<b>Лінійка</b> (U): скільки завгодно точок, довжина кожного відрізка, сума, пряма відстань і відстані між усіма точками; наведіть на відрізок — середина й чверті з координатами.',
      'Візерунок <b>«Мапа висот»</b>: блоки від найнижчого до найвищого, фрактальний шум розкладає їх плямами з плавними кільцями-переходами; розмір плям, деталізація, контраст, зсув і площина налаштовуються, а прев’ю показує мапу ще до застосування.',
      'У «Фігурах 3D» — <b>Міст (за точками)</b>: проставте точки кліками, міст піде плавною кривою через них. Налаштовуються вигин, горб посередині, ширина, поручні з ліхтарями, опори та арки між ними (півкруглі, пологі, готичні, коробові або балка). Настил — поточний блок або візерунок, тож можна одразу зробити міст-дорогу. Над настилом можна додати <b>арки з вертикальними підвісками</b> (над кожним прольотом або одну на весь міст) і поперечні зв’язки.',
    ]],
    en: ['Gradient roads, ruler, new shapes, bridges', [
      'Pattern <b>"Noisy gradient with a mix"</b>: bands of blocks along an axis, from the middle to the edges (a road) or from a centre outwards; each band mixes several blocks with <code>|</code>, and noise makes the borders wavy. "Example: road" gives a path in the middle with gravel and grass at the edges.',
      'New tools: <b>hexagon</b> (6), <b>octagon</b> (8), <b>cross</b> ✕ / ✚ (X) and <b>arrow</b> (A) with adjustable thickness.',
      '<b>Ruler</b> (U): any number of points, each segment\'s length, the total, the straight distance and the distances between all points; hover a segment to see its middle and quarters with coordinates.',
      'Pattern <b>"Height map"</b>: blocks from the lowest to the highest, fractal noise lays them out in patches with smooth transition rings; patch size, detail, contrast, bias and plane are adjustable, and a preview shows the map before applying.',
      'In 3D shapes — <b>Bridge (by points)</b>: click points and the bridge follows a smooth curve through them. Adjustable bend, hump, width, railings with lanterns, piers and arches between them (round, segmental, gothic, basket or a beam). The deck uses the current block or pattern, so a bridge can be a road right away. Above the deck you can add <b>arches with vertical hangers</b> (over every span or one over the whole bridge) and cross ties.',
    ]],
    ru: ['Градиент-дороги, линейка, новые фигуры, мосты', [
      'Узор <b>«Градиент с шумом и миксом»</b>: полосы блоков вдоль оси, от середины к краям (дорога) или от центра по кругу; в каждой полосе — микс нескольких блоков через <code>|</code>, а шум делает границы волнистыми. Кнопка «Пример: дорога» — тропа посередине, гравий и трава по краям.',
      'Новые инструменты: <b>шестиугольник</b> (6), <b>восьмиугольник</b> (8), <b>крестик</b> ✕ / ✚ (X) и <b>стрелка</b> (A) с настраиваемой толщиной.',
      '<b>Линейка</b> (U): сколько угодно точек, длина каждого отрезка, сумма, прямое расстояние и расстояния между всеми точками; наведите на отрезок — середина и четверти с координатами.',
      'Узор <b>«Карта высот»</b>: блоки от нижнего к верхнему, фрактальный шум раскладывает их пятнами с плавными кольцами-переходами; размер пятен, детализация, контраст, сдвиг и плоскость настраиваются, а превью показывает карту ещё до применения.',
      'В «Фигурах 3D» — <b>Мост (по точкам)</b>: поставьте точки кликами, мост пойдёт плавной кривой через них. Настраиваются изгиб, горб посередине, ширина, перила с фонарями, опоры и арки между ними (полукруглые, пологие, готические, коробовые или балка). Настил — текущий блок или узор, так что можно сразу сделать мост-дорогу. Над настилом можно добавить <b>арки с вертикальными подвесками</b> (над каждым пролётом или одну на весь мост) и поперечные связи.',
    ]],
    de: ['Verlaufsstraßen, Lineal, neue Formen, Brücken', [
      'Muster <b>„Verlauf mit Rauschen und Mischung“</b>: Bänder von Blöcken entlang einer Achse, von der Mitte zu den Rändern (eine Straße) oder von einem Mittelpunkt nach außen; jedes Band mischt mehrere Blöcke mit <code>|</code>, und Rauschen macht die Grenzen wellig. „Beispiel: Straße“ ergibt einen Weg in der Mitte mit Kies und Gras an den Rändern.',
      'Neue Werkzeuge: <b>Sechseck</b> (6), <b>Achteck</b> (8), <b>Kreuz</b> ✕ / ✚ (X) und <b>Pfeil</b> (A) mit einstellbarer Dicke.',
      '<b>Lineal</b> (U): beliebig viele Punkte, die Länge jeder Strecke, die Summe, die direkte Entfernung und die Abstände zwischen allen Punkten; fahre über eine Strecke, um Mitte und Viertel mit Koordinaten zu sehen.',
      'Muster <b>„Höhenkarte“</b>: Blöcke von der niedrigsten bis zur höchsten Stufe, fraktales Rauschen verteilt sie in Flecken mit weichen Übergangsringen; Fleckengröße, Detail, Kontrast, Verschiebung und Ebene sind einstellbar, und eine Vorschau zeigt die Karte vor dem Anwenden.',
      'Bei den 3D-Formen — <b>Brücke (nach Punkten)</b>: Klicke Punkte, und die Brücke folgt einer weichen Kurve durch sie. Einstellbar sind Krümmung, Buckel, Breite, Geländer mit Laternen, Pfeiler und Bögen dazwischen (rund, flach, gotisch, Korbbogen oder ein Träger). Die Fahrbahn nutzt den aktuellen Block oder das Muster, also kann eine Brücke gleich eine Straße sein. Über der Fahrbahn lassen sich <b>Bögen mit senkrechten Hängern</b> (über jedem Feld oder einer über der ganzen Brücke) und Querverbände ergänzen.',
    ]],
  },
  {
    v: '0.8.0',
    uk: ['Моделі блоків, прогулянка, нові пресети, безпека', [
      '<b>Справжні моделі блоків</b>: сходи, плити, двері, люки, паркани, стіни, скляні панелі й ґрати (самі з\'єднуються з сусідами), факели, квіти й рослини, ліхтарі, драбини, килими, кнопки… Кожен усе ще займає одну клітинку.',
      'Розумне ставлення: двері — одразу 1×2, ліжко — 2×1, високі рослини — у два блоки; сходи й двері дивляться туди, куди ви, печі й скрині — фасадом до вас, колоди лягають уздовж грані, факел на стіні стає настінним. Зламати одну половину дверей — зникають обидві.',
      'Прогулянка: ви стоїте на сітці, а не на найнижчому блоці моделі; стрибок вищий — на блок тепер вискакується. Блоки можна ставити на порожню підлогу.',
      'Камера більше не «вилітає» за поле: обертання ПКМ іде навколо того, що в центрі екрана, а зум біля горизонту не тягне центр обертання в далечінь.',
      'Нові пресети: <b>Театр</b> (амфітеатр зі сценою й колонадою), <b>Замок</b>, <b>Міст</b>. Пресет з\'являється там, куди дивиться камера, і ракурс не скидається.',
      'Безпека: політика CSP (сторінка нікуди не надсилає дані), перевірка Three.js за хешем, очищення назв блоків із чужих файлів, у формулах — лише математика. Розділ «Приватність і безпека» в «Інфо».',
    ]],
    en: ['Block models, walking, new presets, security', [
      '<b>Real block models</b>: stairs, slabs, doors, trapdoors, fences, walls, glass panes and bars (they join their neighbours), torches, flowers and plants, lanterns, ladders, carpets, buttons… Each still takes one cell.',
      'Smart placement: doors are placed 1×2, beds 2×1, tall plants two blocks high; stairs and doors face where you look, furnaces and chests face you, logs follow the clicked face, a torch on a wall becomes a wall torch. Breaking one half of a door removes both.',
      'Walk mode: you stand on the grid, not on the lowest block of the model; the jump is higher, so you can jump onto a block. Blocks can be placed on the empty floor.',
      'The camera no longer flies off across the field: right-drag orbits around what is in the middle of the screen, and zooming near the horizon no longer drags the orbit centre far away.',
      'New presets: <b>Theatre</b> (amphitheatre with a stage and colonnade), <b>Castle</b>, <b>Bridge</b>. A preset appears where the camera looks, and the view is not reset.',
      'Security: a CSP policy (the page sends data nowhere), Three.js checked by hash, block names from other people\'s files are cleaned, formulas accept only math. See "Privacy and security" in Info.',
    ]],
    ru: ['Модели блоков, прогулка, новые пресеты, безопасность', [
      '<b>Настоящие модели блоков</b>: ступеньки, плиты, двери, люки, заборы, стены, стеклянные панели и решётки (сами соединяются с соседями), факелы, цветы и растения, фонари, лестницы, ковры, кнопки… Каждый всё ещё занимает одну клетку.',
      'Умная установка: двери — сразу 1×2, кровать — 2×1, высокие растения — в два блока; ступеньки и двери смотрят туда, куда вы, печи и сундуки — фасадом к вам, брёвна ложатся вдоль грани, факел на стене становится настенным. Сломать половину двери — исчезают обе.',
      'Прогулка: вы стоите на сетке, а не на самом нижнем блоке модели; прыжок выше — на блок теперь запрыгивается. Блоки можно ставить на пустой пол.',
      'Камера больше не «вылетает» за поле: вращение ПКМ идёт вокруг того, что в центре экрана, а зум у горизонта не утягивает центр вращения вдаль.',
      'Новые пресеты: <b>Театр</b> (амфитеатр со сценой и колоннадой), <b>Замок</b>, <b>Мост</b>. Пресет появляется там, куда смотрит камера, и ракурс не сбрасывается.',
      'Безопасность: политика CSP (страница никуда не отправляет данные), проверка Three.js по хешу, очистка названий блоков из чужих файлов, в формулах — только математика. Раздел «Приватность и безопасность» в «Инфо».',
    ]],
    de: ['Blockmodelle, Laufen, neue Vorlagen, Sicherheit', [
      '<b>Echte Blockmodelle</b>: Treppen, Stufen, Türen, Falltüren, Zäune, Mauern, Glasscheiben und Gitter (sie verbinden sich mit Nachbarn), Fackeln, Blumen und Pflanzen, Laternen, Leitern, Teppiche, Knöpfe… Jeder belegt weiterhin eine Zelle.',
      'Intelligentes Setzen: Türen werden 1×2 gesetzt, Betten 2×1, hohe Pflanzen zwei Blöcke hoch; Treppen und Türen schauen in deine Blickrichtung, Öfen und Truhen zu dir, Stämme folgen der angeklickten Fläche, eine Fackel an der Wand wird zur Wandfackel. Wird eine Türhälfte abgebaut, verschwinden beide.',
      'Laufmodus: Du stehst auf dem Raster, nicht auf dem niedrigsten Block des Modells; der Sprung ist höher, sodass man auf einen Block springen kann. Blöcke lassen sich auf den leeren Boden setzen.',
      'Die Kamera fliegt nicht mehr übers Feld davon: Ziehen mit der rechten Maustaste dreht um das, was in der Bildmitte ist, und Zoomen nahe am Horizont zieht den Drehpunkt nicht mehr weit weg.',
      'Neue Vorlagen: <b>Theater</b> (Amphitheater mit Bühne und Säulengang), <b>Burg</b>, <b>Brücke</b>. Eine Vorlage erscheint dort, wohin die Kamera schaut, und die Ansicht wird nicht zurückgesetzt.',
      'Sicherheit: eine CSP-Richtlinie (die Seite sendet nirgendwohin Daten), Three.js per Hash geprüft, Blocknamen aus fremden Dateien werden bereinigt, Formeln erlauben nur Mathematik. Siehe „Datenschutz und Sicherheit“ unter Info.',
    ]],
  },
  {
    v: '0.7.0',
    uk: ['Текстури, пресети, рамка й коло', [
      '<b>Вбудовані текстури</b> для всіх блоків у стилі «Bare Bones»: дошки, кора й кільця колод, цегла, бруківка, руди, шерсть, скло, листя, рослини, печі, книжкові полиці, скрині, TNT… — блок видно з першого погляду. Вимикаються у вкладці «Вигляд». Оригінальні текстури Mojang у проєкт класти не можна, але завантажте свій клієнт Minecraft (.jar) — і будуть саме вони.',
      'Нова вкладка <b>Пресети</b>: Будиночок, Ангар, Млин, Заправка, Заводик, Маяк — з мініатюрами. Перегляд з\'являється поруч із моделлю, рухається й повертається маніпулятором.',
      '<b>Ставити</b>: затисніть ЛКМ і ведіть — блоки малюються в площині першого (одна дія для «Скасувати»).',
      'Нові інструменти <b>Рамка</b> (K) і <b>Коло</b> (C): контур або заповнені, на підлозі чи на стіні.',
      'На старті камера дивиться згори, а шаблон фігури не показується, доки ви його не відкриєте.',
    ]],
    en: ['Textures, presets, rectangle and circle', [
      '<b>Built-in textures</b> for every block, "Bare Bones" style: planks, bark and log rings, bricks, cobblestone, ores, wool, glass, leaves, plants, furnaces, bookshelves, chests, TNT… — you can tell blocks apart at a glance. Toggle them in the View tab. Mojang\'s original textures can\'t be shipped with the project, but load your own Minecraft client (.jar) and you get exactly those.',
      'New <b>Presets</b> tab: Cottage, Hangar, Windmill, Gas station, Small factory, Lighthouse — with thumbnails. The preview appears next to your model and can be moved and turned with the manipulator.',
      '<b>Place</b>: hold the left button and drag to draw blocks in the plane of the first one (one undo step).',
      'New tools <b>Rectangle</b> (K) and <b>Circle</b> (C): outline or filled, on the floor or on a wall.',
      'On start the camera looks from above, and no shape preview is shown until you open a shape.',
    ]],
    ru: ['Текстуры, пресеты, рамка и круг', [
      '<b>Встроенные текстуры</b> для всех блоков в стиле «Bare Bones»: доски, кора и кольца брёвен, кирпич, булыжник, руды, шерсть, стекло, листва, растения, печи, книжные полки, сундуки, TNT… — блок видно с первого взгляда. Отключаются во вкладке «Вид». Оригинальные текстуры Mojang класть в проект нельзя, но загрузите свой клиент Minecraft (.jar) — и будут именно они.',
      'Новая вкладка <b>Пресеты</b>: Домик, Ангар, Мельница, Заправка, Заводик, Маяк — с миниатюрами. Предпросмотр появляется рядом с моделью, двигается и поворачивается манипулятором.',
      '<b>Ставить</b>: зажмите ЛКМ и ведите — блоки рисуются в плоскости первого (одно действие для «Отменить»).',
      'Новые инструменты <b>Рамка</b> (K) и <b>Круг</b> (C): контур или заполненные, на полу или на стене.',
      'На старте камера смотрит сверху, а шаблон фигуры не показывается, пока вы его не откроете.',
    ]],
    de: ['Texturen, Vorlagen, Rechteck und Kreis', [
      '<b>Eingebaute Texturen</b> für jeden Block im „Bare Bones“-Stil: Bretter, Rinde und Jahresringe, Ziegel, Bruchstein, Erze, Wolle, Glas, Laub, Pflanzen, Öfen, Bücherregale, Truhen, TNT… — Blöcke sind auf einen Blick zu unterscheiden. Ein-/ausschalten im Reiter „Ansicht“. Mojangs Originaltexturen dürfen nicht mitgeliefert werden, aber wenn du deinen eigenen Minecraft-Client (.jar) lädst, bekommst du genau diese.',
      'Neuer Reiter <b>Vorlagen</b>: Häuschen, Hangar, Windmühle, Tankstelle, Kleine Fabrik, Leuchtturm — mit Vorschaubildern. Die Vorschau erscheint neben deinem Modell und lässt sich mit dem Manipulator verschieben und drehen.',
      '<b>Setzen</b>: Linke Maustaste halten und ziehen zeichnet Blöcke in der Ebene des ersten (ein Rückgängig-Schritt).',
      'Neue Werkzeuge <b>Rechteck</b> (K) und <b>Kreis</b> (C): Umriss oder gefüllt, auf dem Boden oder an einer Wand.',
      'Beim Start schaut die Kamera von oben, und es wird keine Formvorschau gezeigt, bis du eine Form öffnest.',
    ]],
  },
  {
    v: '0.6.0',
    uk: ['Маніпулятор, повний список блоків, російська', [
      '<b>Маніпулятор</b> як в Autodesk: стрілки (W) — тягніть, щоб рухати виділення або фігуру по осі; кільця (R) — поворот навколо X / Y / Z (виділення — по 90°, фігури 3D — по 15°, ескізи й криві — по 90°, напр. горизонтальна спіраль чи гелікс). Q — сховати. Перетягування — один крок Undo.',
      'Рухоме виділення більше не знищує те, що під ним: блоки повертаються, коли виділення їде далі. Остаточно воно «лягає», коли ви робите щось інше.',
      '<b>Повітря</b> — тепер порожнеча: ставити, заповнювати чи заливати повітрям означає видаляти блоки (напр. прорізи між колонами).',
      'Палітра: майже всі блоки Minecraft до 1.21.1 (сходи, плити, стіни, двері, факели, воронки, поршні…). Блоки Create прибрано — їх дає текстур-пак або .jar моду. Ванільні текстури — завантажте клієнт Minecraft (.jar).',
      'Мова: випадаючий список — українська, English, <b>русский</b>.',
      'Іконка вкладки браузера, однаковий стиль полів чисел (свої кнопки ±), галочок і списків.',
      'Ліцензія PolyForm Noncommercial 1.0.0: форки — з посиланням на оригінал, без комерційного використання; внески вітаються (CONTRIBUTING.md).',
    ]],
    en: ['Manipulator, full block list, Russian', [
      'An Autodesk-style <b>manipulator</b>: arrows (W) — drag to move the selection or the shape along an axis; rings (R) — turn around X / Y / Z (selection in 90° steps, 3D shapes in 15°, sketches and curves in 90°, e.g. a horizontal spiral or helix). Q hides it. A whole drag is one undo step.',
      'A moving selection no longer destroys what it passes over: the blocks come back once the selection moves on. It lands for good when you do something else.',
      '<b>Air</b> is now emptiness: placing, filling or flooding with air removes blocks (e.g. openings between pillars).',
      'Palette: nearly every Minecraft block up to 1.21.1 (stairs, slabs, walls, doors, torches, hoppers, pistons…). Create blocks were removed — a texture pack or the mod .jar provides them. For vanilla textures load the Minecraft client (.jar).',
      'Language: a drop-down list — Ukrainian, English, <b>Russian</b>.',
      'Browser tab icon; one style for number fields (own ± buttons), checkboxes and lists.',
      'Licence PolyForm Noncommercial 1.0.0: forks must credit the original, no commercial use; contributions are welcome (CONTRIBUTING.md).',
    ]],
    ru: ['Манипулятор, полный список блоков, русский', [
      '<b>Манипулятор</b> как в Autodesk: стрелки (W) — тяните, чтобы двигать выделение или фигуру по оси; кольца (R) — поворот вокруг X / Y / Z (выделение — по 90°, фигуры 3D — по 15°, эскизы и кривые — по 90°, напр. горизонтальная спираль или геликс). Q — скрыть. Перетаскивание — один шаг Undo.',
      'Движущееся выделение больше не уничтожает то, что под ним: блоки возвращаются, когда выделение едет дальше. Окончательно оно «ложится», когда вы делаете что-то другое.',
      '<b>Воздух</b> — теперь пустота: ставить, заполнять или заливать воздухом значит удалять блоки (напр. проёмы между колоннами).',
      'Палитра: почти все блоки Minecraft до 1.21.1 (ступени, плиты, стены, двери, факелы, воронки, поршни…). Блоки Create убраны — их даёт текстур-пак или .jar мода. Ванильные текстуры — загрузите клиент Minecraft (.jar).',
      'Язык: выпадающий список — українська, English, <b>русский</b>.',
      'Иконка вкладки браузера, единый стиль числовых полей (свои кнопки ±), галочек и списков.',
      'Лицензия PolyForm Noncommercial 1.0.0: форки — со ссылкой на оригинал, без коммерческого использования; вклад приветствуется (CONTRIBUTING.md).',
    ]],
    de: ['Manipulator, volle Blockliste, Russisch', [
      'Ein <b>Manipulator</b> wie bei Autodesk: Pfeile (W) — ziehen, um die Auswahl oder die Form entlang einer Achse zu verschieben; Ringe (R) — drehen um X / Y / Z (Auswahl in 90°-Schritten, 3D-Formen in 15°, Skizzen und Kurven in 90°, z. B. eine waagerechte Spirale oder Helix). Q blendet ihn aus. Ein ganzer Zug ist ein Rückgängig-Schritt.',
      'Eine bewegte Auswahl zerstört nicht mehr, worüber sie fährt: Die Blöcke kommen zurück, sobald die Auswahl weiterzieht. Endgültig abgelegt wird sie, wenn du etwas anderes tust.',
      '<b>Luft</b> ist jetzt Leere: Setzen, Füllen oder Fluten mit Luft entfernt Blöcke (z. B. Öffnungen zwischen Säulen).',
      'Palette: fast jeder Minecraft-Block bis 1.21.1 (Treppen, Stufen, Mauern, Türen, Fackeln, Trichter, Kolben…). Create-Blöcke wurden entfernt — ein Texturpaket oder die Mod-.jar liefert sie. Für Vanilla-Texturen lade den Minecraft-Client (.jar).',
      'Sprache: eine Auswahlliste — Ukrainisch, Englisch, <b>Russisch</b>.',
      'Symbol im Browser-Tab; ein Stil für Zahlenfelder (eigene ±-Knöpfe), Häkchen und Listen.',
      'Lizenz PolyForm Noncommercial 1.0.0: Forks müssen das Original nennen, keine kommerzielle Nutzung; Beiträge sind willkommen (CONTRIBUTING.md).',
    ]],
  },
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
    ru: ['Мультивыделение', [
      '<b>Мультивыделение</b>: Ctrl+клик инструментом Выделение добавляет ещё одну область; заполнение, удаление, замена, стены, копирование и движение стрелками работают со всеми областями сразу. Ctrl/Shift+клик инструментом Перемещение добавляет фигуры.',
      'Исправлена двойная подпись на кнопке языка; экспорт и материалы «только выделение» учитывают выделенную фигуру.',
    ]],
    de: ['Mehrfachauswahl', [
      '<b>Mehrfachauswahl</b>: Strg+Klick mit dem Auswahlwerkzeug fügt einen weiteren Bereich hinzu; Füllen, Löschen, Ersetzen, Wände, Kopieren und Verschieben mit den Pfeilen wirken auf alle Bereiche zugleich. Strg/Shift+Klick mit dem Verschiebewerkzeug fügt Formen hinzu.',
      'Doppelte Beschriftung des Sprachknopfs behoben; Export und Materialien „nur Auswahl“ berücksichtigen eine ausgewählte Form.',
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
    ru: ['Иконки и инвентарь в прогулке', [
      'Редактор обновлён визуально: вместо эмодзи и символов — одинаковые линейные иконки на кнопках, вкладках, в меню экспорта и диалогах; кнопки сгруппированы.',
      'Прогулка: <b>хотбар</b> на 9 ячеек (1–9 или колесо мыши) и <b>инвентарь</b> (E) с поиском — выбор любого блока, включая блоки текстур-пака.',
      'Esc в инвентаре ставит прогулку на паузу; клик — продолжить, ещё раз Esc — выйти.',
    ]],
    de: ['Symbole und Inventar im Laufmodus', [
      'Neues Aussehen: einheitliche Liniensymbole ersetzen Emoji und Zeichen auf Knöpfen, Reitern, im Exportmenü und in Dialogen; Knöpfe sind gruppiert.',
      'Laufmodus: eine <b>Schnellleiste</b> mit 9 Plätzen (1–9 oder Mausrad) und ein <b>Inventar</b> (E) mit Suche — wähle jeden Block, auch Blöcke aus Texturpaketen.',
      'Esc im Inventar pausiert das Laufen; Klick zum Weiterlaufen, noch einmal Esc zum Beenden.',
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
    ru: ['Камера, прогулка, текстуры, английский', [
      'Новая камера: панорама «держит» точку под курсором, зум — к курсору, скорость не зависит от размера сетки. <b>Shift</b> — быстрее.',
      'Сетка подстраивается под масштаб: вблизи видно каждый блок, издалека — только чанки (16) и регионы (256).',
      'Режим <b>Прогулка</b> (V): ходьба от первого лица со столкновениями, прыжки, бег (дважды W или R — как в Minecraft; Ctrl+W браузер перехватить не даёт), полёт (F), ломать/ставить блоки.',
      '<b>Текстур-паки</b>: загрузите ресурс-пак .zip или .jar мода/клиента — блоки получают текстуры, новые текстуры становятся блоками в палитре.',
      'Покраска: размер кисти (1/3/5/9) и заливка — вся видимая <b>грань</b> или вся <b>фигура</b> того же блока. Размер кисти работает и для «Ломать».',
      'Заливка (G) в режиме «Авто» заполняет горизонтальный слой в месте клика — напр. дыру любой формы (звезду) в полу.',
      'Шаблоны фигур больше не меняют ракурс камеры.',
      'Смена инструмента убирает недорисованную линию.',
      'Английский язык интерфейса.',
    ]],
    de: ['Kamera, Laufmodus, Texturen, Englisch', [
      'Neue Kamera: Beim Schwenken bleibt der Punkt unter dem Mauszeiger, Zoom geht zum Mauszeiger, die Geschwindigkeit hängt nicht mehr von der Rastergröße ab. <b>Shift</b> — schneller.',
      'Das Raster passt sich dem Zoom an: aus der Nähe jeder Block, aus der Ferne nur Chunks (16) und Regionen (256).',
      'Modus <b>Laufen</b> (V): in der Ego-Sicht laufen mit Kollisionen, Springen, Sprinten (zweimal W oder R — wie in Minecraft; Browser lassen Seiten Strg+W nicht abfangen), Fliegen (F), Blöcke abbauen/setzen.',
      '<b>Texturpakete</b>: Lade ein Ressourcenpaket .zip oder eine Mod-/Client-.jar — Blöcke bekommen Texturen, neue Texturen werden zu Blöcken in der Palette.',
      'Färben: Pinselgröße (1/3/5/9) und Füllen — die ganze sichtbare <b>Fläche</b> oder die ganze <b>Form</b> desselben Blocks. Die Pinselgröße gilt auch fürs Abbauen.',
      'Füllen (G) im Modus „Auto“ füllt die waagerechte Schicht an der Klickstelle — z. B. ein Loch beliebiger Form (einen Stern) im Boden.',
      'Formvorlagen bewegen die Kamera nicht mehr.',
      'Ein Werkzeugwechsel verwirft eine unfertige Linie.',
      'Englische Oberfläche (Knopf EN / УКР oben).',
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
    ru: ['Удобство интерфейса', [
      'Кнопка <b>Инфо</b> (F1): руководство пользователя, журнал версий, ссылка на репозиторий.',
      'Правая панель теперь скрывается полностью, как левая: рабочая зона занимает освободившееся место.',
      'Меню «Экспорт» больше не прячется под рабочей зоной.',
      'Сетка под моделью автоматически растёт, когда строите за её пределами.',
      'Рабочая область увеличена до ±65 536 блоков по каждой оси (раньше ±2048).',
      'Иконки для инструментов, ровное выравнивание названий и горячих клавиш.',
    ]],
    de: ['Feinschliff der Oberfläche', [
      'Knopf <b>Info</b> (F1): Anleitung, Änderungsprotokoll, Link zum Repository.',
      'Die rechte Leiste lässt sich jetzt ganz einklappen, wie die linke.',
      'Das Exportmenü wird nicht mehr von der Szene verdeckt.',
      'Das Bodenraster wächst automatisch, wenn du über seinen Rand baust.',
      'Arbeitsbereich auf ±65.536 Blöcke je Achse erweitert (vorher ±2048).',
      'Werkzeugsymbole, ausgerichtete Namen und Tastenkürzel.',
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
    ru: ['Перемещение, заливка, хостинг', [
      'Правую панель можно скрывать и расширять, потянув за край.',
      'Предпросмотр фигуры скрывается после «Применить»; <kbd class="k">H</kbd> или кнопка «Просмотр» — показать снова.',
      'Инструмент <b>Перемещение (M)</b>: клик по фигуре — выделение, стрелки и PgUp/PgDn — движение по трём осям.',
      'Вкладка <b>Заполнение</b>: заливка замкнутых контуров, инструмент Заливка (G), узоры блоков, перекраска.',
      'Горячие клавиши работают на любой раскладке.',
      'Docker Compose (BusyBox, nginx — опционально), порт 24817, двуязычный README.',
    ]],
    de: ['Verschieben, Füllen, eigenes Hosting', [
      'Die rechte Leiste kann ausgeblendet und durch Ziehen am Rand in der Breite verändert werden.',
      'Die Formvorschau verschwindet nach „Anwenden“; <kbd class="k">H</kbd> oder der Knopf „Vorschau“ zeigt sie wieder.',
      'Werkzeug <b>Verschieben (M)</b>: Klicke eine Form, um sie auszuwählen; Pfeile und Bild↑/Bild↓ verschieben sie auf allen drei Achsen.',
      'Reiter <b>Füllen</b>: Umrissfüllung, das Füllwerkzeug (G), Blockmuster, Umfärben.',
      'Tastenkürzel funktionieren auf jeder Tastaturbelegung.',
      'Docker Compose (BusyBox, optional nginx), Port 24817, zweisprachige README.',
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
    ru: ['Первая версия', [
      '3D-редактор блоков: ставить, ломать, красить, пипетка, выделение, линия; Undo/Redo.',
      'Параметрические тела, разрезы и полые оболочки; эскизы (арки: полуэллипс, парабола, цепная, готическая) → выдавливание, вращение, рёбра.',
      'Кривые: синусоида, парабола, цепная, спираль, винт, Безье, параметрические.',
      'Операции с выделением: копирование, перемещение, поворот, зеркало, масштаб, массивы.',
      'Импорт STL / OBJ / DXF (из Fusion), .nbt / .schem / .litematic. Экспорт: Create .nbt (1.21.1), .schem, .mcfunction.',
    ]],
    de: ['Erste Version', [
      '3D-Blockeditor: setzen, abbauen, färben, Pipette, auswählen, Linie; Rückgängig/Wiederholen.',
      'Parametrische Körper, Schnitte und hohle Schalen; Skizzen (Bögen: Halbellipse, Parabel, Kettenlinie, gotisch) → extrudieren, drehen, Rippen.',
      'Kurven: Sinus, Parabel, Kettenlinie, Spirale, Helix, Bézier, parametrisch.',
      'Auswahloperationen: kopieren, verschieben, drehen, spiegeln, skalieren, Reihen.',
      'Import STL / OBJ / DXF (aus Fusion), .nbt / .schem / .litematic. Export: Create-.nbt (1.21.1), .schem, .mcfunction.',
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

<h4>Інструменти (ліва панель)</h4>
<p>Інструменти зібрані в групи: <b>Блоки</b>, <b>Виділення</b>, <b>Малювання</b>, <b>Вимір і позиція</b>. <b>Наведіть на кнопку й зачекайте мить</b> — з'явиться підказка з малюнком, як користуватися інструментом, і його клавішами. Маленька літера в куті кнопки — її клавіша.</p>
<table>
  <tr><td>Блоки</td><td><kbd class="k">B</kbd> ставити · <kbd class="k">E</kbd> ламати · <kbd class="k">P</kbd> фарбувати · <kbd class="k">I</kbd> піпетка · <kbd class="k">G</kbd> заливка</td></tr>
  <tr><td>Виділення</td><td><kbd class="k">S</kbd> виділення · <kbd class="k">M</kbd> переміщення</td></tr>
  <tr><td>Малювання</td><td><kbd class="k">L</kbd> лінія · <kbd class="k">K</kbd> рамка · <kbd class="k">C</kbd> коло · <kbd class="k">6</kbd> / <kbd class="k">8</kbd> шести- й восьмикутник · <kbd class="k">X</kbd> хрестик · <kbd class="k">A</kbd> стрілка</td></tr>
  <tr><td>Вимір і позиція</td><td><kbd class="k">U</kbd> лінійка · <kbd class="k">O</kbd> точка фігури</td></tr>
</table>
<p>Клавіші показано латинськими літерами. На українській чи російській розкладці працює клавіша на тому ж місці (B — це та, де «И»).</p>
<p>Блок вибирається в палітрі зліва (є пошук; там майже всі блоки Minecraft до 1.21.1) або вводиться вручну, напр. <code>minecraft:oak_stairs[facing=east]</code> чи блок моду <code>create:andesite_casing</code>. <b>air</b> (повітря) — порожнеча: ставити чи заливати ним = видаляти блоки.</p>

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
<p>Блоки, над якими проїжджає виділення, не губляться: вони повертаються, щойно виділення рухається далі. Остаточно виділення «лягає», коли ви робите щось інше.</p>

<h4>Маніпулятор (стрілки й кільця)</h4>
<table>
  <tr><td>W — стрілки</td><td>тягніть стрілку — рух виділення або фігури вздовж осі, крок 1 блок</td></tr>
  <tr><td>R — кільця</td><td>тягніть кільце — поворот навколо осі: виділення по 90°, фігури 3D по 15°, ескізи й криві по 90° (напр. горизонтальна спіраль)</td></tr>
  <tr><td>T — ручки розміру</td><td>для рамки виділення: тягніть кубик на грані — розширити або звузити виділення по цій осі</td></tr>
  <tr><td>Q</td><td>сховати маніпулятор (кнопки є й угорі зліва сцени)</td></tr>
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
  <tr><td>Кнопка мови</td><td>українська / English / русский / Deutsch</td></tr>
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

<h4>Tools (left panel)</h4>
<p>Tools are grouped: <b>Blocks</b>, <b>Selection</b>, <b>Drawing</b>, <b>Measure &amp; position</b>. <b>Hover a button for a moment</b> to see a tooltip with a picture, how to use the tool and its keys. The small letter in the button's corner is its key.</p>
<table>
  <tr><td>Blocks</td><td><kbd class="k">B</kbd> place · <kbd class="k">E</kbd> erase · <kbd class="k">P</kbd> paint · <kbd class="k">I</kbd> pick · <kbd class="k">G</kbd> fill</td></tr>
  <tr><td>Selection</td><td><kbd class="k">S</kbd> select · <kbd class="k">M</kbd> move</td></tr>
  <tr><td>Drawing</td><td><kbd class="k">L</kbd> line · <kbd class="k">K</kbd> rectangle · <kbd class="k">C</kbd> circle · <kbd class="k">6</kbd> / <kbd class="k">8</kbd> hexagon and octagon · <kbd class="k">X</kbd> cross · <kbd class="k">A</kbd> arrow</td></tr>
  <tr><td>Measure &amp; position</td><td><kbd class="k">U</kbd> ruler · <kbd class="k">O</kbd> shape point</td></tr>
</table>
<p>Keys are shown as Latin letters. On a non-Latin layout (e.g. Cyrillic) the key in the same place works.</p>
<p>Choose a block in the palette on the left (searchable; it has nearly every Minecraft block up to 1.21.1) or type an id, e.g. <code>minecraft:oak_stairs[facing=east]</code> or a mod block such as <code>create:andesite_casing</code>. <b>air</b> is emptiness: placing or filling with it removes blocks.</p>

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
<p>Blocks the selection passes over are not lost: they come back as soon as the selection moves on. The selection lands for good when you do something else.</p>

<h4>Manipulator (arrows and rings)</h4>
<table>
  <tr><td>W — arrows</td><td>drag an arrow to move the selection or shape along its axis, 1-block steps</td></tr>
  <tr><td>R — rings</td><td>drag a ring to turn around its axis: selection in 90° steps, 3D shapes in 15°, sketches and curves in 90° (e.g. a horizontal spiral)</td></tr>
  <tr><td>T — size handles</td><td>for a box selection: drag a cube on a face to grow or shrink the selection along that axis</td></tr>
  <tr><td>Q</td><td>hide the manipulator (the buttons are also at the top left of the scene)</td></tr>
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
  <tr><td>Language button</td><td>українська / English / русский / Deutsch</td></tr>
</table>
<p class="note">The project is saved in the browser automatically. For a backup use “Save” (.json).</p>
`;

const GUIDE_RU = `
<h4>Камера</h4>
<table>
  <tr><td>ПКМ + движение</td><td>вращать камеру</td></tr>
  <tr><td>СКМ + движение</td><td>панорама — точка под курсором «едет» за мышью</td></tr>
  <tr><td>Колесо</td><td>масштаб в сторону курсора</td></tr>
  <tr><td>Shift</td><td>держите вместе с колесом / СКМ — втрое быстрее</td></tr>
  <tr><td>F / «Всё»</td><td>показать всю модель (или выделение)</td></tr>
  <tr><td>Изо, Сверху, Спереди, Сбоку</td><td>стандартные виды</td></tr>
  <tr><td>V / «Прогулка»</td><td>ходьба от первого лица: WASD, пробел — прыжок, Shift — присесть, дважды W или R — бег, F — полёт, ЛКМ/ПКМ — ломать/ставить, Esc — выйти</td></tr>
  <tr><td>E · 1–9 · колесо</td><td>в прогулке: инвентарь (любой блок в активную ячейку) и выбор ячейки хотбара</td></tr>
</table>

<h4>Инструменты (левая панель)</h4>
<p>Инструменты собраны в группы: <b>Блоки</b>, <b>Выделение</b>, <b>Рисование</b>, <b>Замер и позиция</b>. <b>Наведите на кнопку и подождите миг</b> — появится подсказка с рисунком, как пользоваться инструментом, и его клавишами. Маленькая буква в углу кнопки — её клавиша.</p>
<table>
  <tr><td>Блоки</td><td><kbd class="k">B</kbd> ставить · <kbd class="k">E</kbd> ломать · <kbd class="k">P</kbd> красить · <kbd class="k">I</kbd> пипетка · <kbd class="k">G</kbd> заливка</td></tr>
  <tr><td>Выделение</td><td><kbd class="k">S</kbd> выделение · <kbd class="k">M</kbd> перемещение</td></tr>
  <tr><td>Рисование</td><td><kbd class="k">L</kbd> линия · <kbd class="k">K</kbd> рамка · <kbd class="k">C</kbd> круг · <kbd class="k">6</kbd> / <kbd class="k">8</kbd> шести- и восьмиугольник · <kbd class="k">X</kbd> крестик · <kbd class="k">A</kbd> стрелка</td></tr>
  <tr><td>Замер и позиция</td><td><kbd class="k">U</kbd> линейка · <kbd class="k">O</kbd> точка фигуры</td></tr>
</table>
<p>Клавиши показаны латинскими буквами. На русской или украинской раскладке работает клавиша на том же месте (B — та, где «И»).</p>
<p>Блок выбирается в палитре слева (есть поиск; там почти все блоки Minecraft до 1.21.1) или вводится вручную, напр. <code>minecraft:oak_stairs[facing=east]</code> или блок мода <code>create:andesite_casing</code>. <b>air</b> (воздух) — пустота: ставить или заливать им = удалять блоки.</p>

<h4>Фигуры, эскизы, кривые (правая панель)</h4>
<ol>
  <li>Откройте вкладку <b>Фигуры 3D</b>, <b>Эскиз</b> или <b>Кривые</b> и выберите шаблон или тип.</li>
  <li>Задайте позицию (минимальный угол) и размеры — <b>всё в блоках</b>. Синий полупрозрачный предпросмотр показывает результат.</li>
  <li>Позицию можно взять кликом («Позиция по клику» или инструмент O), двигать предпросмотр стрелками или манипулятором.</li>
  <li><b>Операция</b>: Добавить / Вырезать / Заменить / Пересечение — как Join / Cut / Intersect в Fusion.</li>
  <li><b>Заполнение</b>: сплошное или оболочка толщиной t. «Разрез» оставляет половину тела (купол, чаша, арка).</li>
  <li>«Применить» (Enter) — поставить блоки. «Применить и выделить» — сразу выделить фигуру для перемещения.</li>
</ol>
<p><b>Пример — ангар с эллиптическим потолком:</b> Эскиз → «Ангар: полуэллипс» → ширина 41, высота 20, длина 60 → Применить. Для каркаса задайте «Рёбра каждые N». Ворота: Фигуры 3D → Параллелепипед, операция «Вырезать».</p>

<h4>Перемещение фигур</h4>
<table>
  <tr><td>←↑→↓</td><td>движение по горизонтали относительно камеры («вверх» = от себя)</td></tr>
  <tr><td>PgUp / PgDn, Ctrl+↑↓</td><td>движение по высоте (Y)</td></tr>
  <tr><td>Shift + стрелка</td><td>шаг 5 блоков</td></tr>
  <tr><td>Без выделения</td><td>стрелки двигают предпросмотр фигуры</td></tr>
</table>
<p>Блоки, над которыми проезжает выделение, не теряются: они возвращаются, как только выделение движется дальше. Окончательно выделение «ложится», когда вы делаете что-то другое.</p>

<h4>Манипулятор (стрелки и кольца)</h4>
<table>
  <tr><td>W — стрелки</td><td>тяните стрелку — движение выделения или фигуры вдоль оси, шаг 1 блок</td></tr>
  <tr><td>R — кольца</td><td>тяните кольцо — поворот вокруг оси: выделение по 90°, фигуры 3D по 15°, эскизы и кривые по 90° (напр. горизонтальная спираль)</td></tr>
  <tr><td>T — ручки размера</td><td>для рамки выделения: тяните кубик на грани — расширить или сузить выделение по этой оси</td></tr>
  <tr><td>Q</td><td>скрыть манипулятор (кнопки есть и вверху слева сцены)</td></tr>
</table>

<h4>Заполнение (вкладка «Заполнение»)</h4>
<ul>
  <li><b>Залить замкнутые области</b> — заполняет всё, что окружено блоками, в каждом слое (X / Y / Z) или в 3D. «Основание закрыто» — низ рамки считается стеной (для арок на земле).</li>
  <li><b>Узор</b> — микс блоков по весам, шахматка, полосы, градиент по высоте. Когда включено, его используют все инструменты и фигуры.</li>
  <li>Перекрасить всё / только поверхность, заменить один тип блока другим.</li>
</ul>

<h4>Текстур-паки (вкладка «Вид»)</h4>
<ul>
  <li>Загрузите ресурс-пак <b>.zip</b> — блоки рисуются его текстурами.</li>
  <li>Для ванильных текстур можно загрузить сам клиент Minecraft: <code>.minecraft/versions/1.21.1/1.21.1.jar</code>; для Create — <code>.jar</code> мода из папки <code>mods</code>.</li>
  <li>Текстуры из пака, которых нет во встроенном списке, появляются в палитре как новые блоки — ими можно рисовать.</li>
  <li>Паки хранятся в браузере. Галочка «показывать текстуры» включает/выключает их.</li>
</ul>

<h4>Импорт из Fusion и других программ</h4>
<ul>
  <li><b>STL / OBJ</b> (Fusion: правый клик по телу → Save as Mesh) — вокселизация, масштаб в блоках.</li>
  <li><b>DXF</b> (Fusion: правый клик по эскизу → Save as DXF) — контуры в блоки, с выдавливанием.</li>
  <li><b>.nbt / .schem / .litematic</b> — готовые схематики.</li>
</ul>

<h4>Перенос в Minecraft (NeoForge 1.21.1 + Create)</h4>
<ol>
  <li><b>Create:</b> Экспорт → <code>.nbt</code> → положить в <code>.minecraft/schematics/</code>. В игре: Schematic Table + пустая схема → выбрать файл → разместить → Schematicannon.</li>
  <li><b>Без модов:</b> тот же <code>.nbt</code> в <code>saves/&lt;мир&gt;/generated/minecraft/structures/имя.nbt</code>, затем <code>/place template minecraft:имя ~ ~ ~</code>.</li>
  <li><b>WorldEdit:</b> <code>.schem</code> в <code>config/worldedit/schematics/</code>, затем <code>//schem load имя</code> и <code>//paste</code>.</li>
  <li><b>Датапак:</b> <code>.mcfunction</code> строит от позиции игрока.</li>
</ol>

<h4>Прочее</h4>
<table>
  <tr><td>Ctrl+Z / Ctrl+Y</td><td>отменить / повторить</td></tr>
  <tr><td>Ctrl+C / X / V</td><td>копировать / вырезать / вставить под курсор</td></tr>
  <tr><td>Del</td><td>удалить выделенное</td></tr>
  <tr><td>Esc</td><td>скрыть предпросмотр, затем сбросить выделение</td></tr>
  <tr><td>H</td><td>скрыть / показать предпросмотр фигуры</td></tr>
  <tr><td>[ и ]</td><td>скрыть / показать левую и правую панель</td></tr>
  <tr><td>F1</td><td>это окно</td></tr>
  <tr><td>Кнопка языка</td><td>українська / English / русский / Deutsch</td></tr>
</table>
<p class="note">Проект автоматически сохраняется в браузере. Для бэкапа — «Сохранить» (.json).</p>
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
<p>Чистий JavaScript (ES-модулі, без збірки), Three.js для 3D. Усе працює в браузері — модель і текстур-паки нікуди не відправляються.</p>
<h4>Приватність і безпека</h4>
<ul>
  <li><b>Усе локально.</b> Немає сервера, акаунтів, реклами й аналітики. Модель, текстур-паки й налаштування зберігаються лише у вашому браузері; файли, які ви відкриваєте, нікуди не надсилаються.</li>
  <li>Сторінка має політику безпеки (CSP): код вантажиться лише з неї самої та бібліотеки Three.js, яку браузер перевіряє за хешем, а надсилати дані кудись їй заборонено.</li>
  <li>Чужі схематики й паки безпечні: назви блоків із файлів очищуються від усього, що могло б стати HTML чи скриптом, а формули приймають лише числа, змінні й математичні функції.</li>
  <li>Оригінальні текстури Minecraft беруться з вашого власного .jar і теж лишаються на вашому комп'ютері.</li>
</ul>
<h4>Ліцензія</h4>
<p>Schematica License 1.0 (файл <code>LICENSE.md</code>). Користуватися можна безкоштовно для некомерційних цілей; те, що ви побудували, — ваше. Хостити для інших — безкоштовно, без реклами, з посиланням на автора й оригінальний репозиторій. Форки — на тій самій ліцензії, з посиланням на оригінал. Комерційне використання — лише за згодою автора. Внески (pull request) вітаються, див. <code>CONTRIBUTING.md</code>.</p>`;
const ABOUT_EN = () => `
<h4>Schematica ${APP_VERSION}</h4>
<p>An online CAD for designing Minecraft buildings in blocks: parametric shapes, sketches and curves with exact math, import from Fusion, export to Create / WorldEdit schematics.</p>
${repoLink()}
<p>Source code, bug reports and ideas are welcome there.</p>
<div class="info">${icon('warning')}The entire project — code, documentation and configuration — was written with the help of artificial intelligence (Claude by Anthropic) based on the author's requirements.</div>
<h4>Technology</h4>
<p>Plain JavaScript (ES modules, no build step) and Three.js for 3D. Everything runs in the browser — your model and texture packs are never uploaded.</p>
<h4>Privacy and security</h4>
<ul>
  <li><b>Everything is local.</b> No server, no accounts, no ads, no analytics. Your model, texture packs and settings stay in your browser; files you open are never uploaded.</li>
  <li>The page has a security policy (CSP): code loads only from the page itself and the Three.js library, which the browser checks by hash, and the page is not allowed to send data anywhere.</li>
  <li>Schematics and packs from other people are safe to open: block names from files are stripped of anything that could become HTML or script, and formulas accept only numbers, variables and math functions.</li>
  <li>The original Minecraft textures come from your own .jar and also stay on your computer.</li>
</ul>
<h4>Licence</h4>
<p>Schematica License 1.0 (see <code>LICENSE.md</code>). Free to use for noncommercial purposes; what you build is yours. You may host it for others for free, without ads, crediting the author and the original repository. Forks use the same license and link to the original. Commercial use needs the author's permission. Contributions (pull requests) are welcome, see <code>CONTRIBUTING.md</code>.</p>`;
const ABOUT_RU = () => `
<h4>Schematica ${APP_VERSION}</h4>
<p>Онлайн-CAD для проектирования построек Minecraft в блоках: параметрические фигуры, эскизы и кривые с точной математикой, импорт из Fusion, экспорт в схематики Create / WorldEdit.</p>
${repoLink()}
<p>Там можно найти исходный код, сообщить об ошибке или предложить идею.</p>
<div class="info">${icon('warning')}Весь проект — код, документация и конфигурация — написан с помощью искусственного интеллекта (Claude, Anthropic) по техническому заданию автора.</div>
<h4>Технологии</h4>
<p>Чистый JavaScript (ES-модули, без сборки), Three.js для 3D. Всё работает в браузере — модель и текстур-паки никуда не отправляются.</p>
<h4>Приватность и безопасность</h4>
<ul>
  <li><b>Всё локально.</b> Нет сервера, аккаунтов, рекламы и аналитики. Модель, текстур-паки и настройки хранятся только в вашем браузере; открытые файлы никуда не отправляются.</li>
  <li>У страницы есть политика безопасности (CSP): код загружается только с неё самой и из библиотеки Three.js, которую браузер проверяет по хешу, а отправлять данные куда-либо ей запрещено.</li>
  <li>Чужие схематики и паки безопасны: названия блоков из файлов очищаются от всего, что могло бы стать HTML или скриптом, а формулы принимают только числа, переменные и математические функции.</li>
  <li>Оригинальные текстуры Minecraft берутся из вашего собственного .jar и тоже остаются на вашем компьютере.</li>
</ul>
<h4>Лицензия</h4>
<p>Schematica License 1.0 (файл <code>LICENSE.md</code>). Пользоваться можно бесплатно в некоммерческих целях; то, что вы построили, — ваше. Хостить для других — бесплатно, без рекламы, со ссылкой на автора и оригинальный репозиторий. Форки — на той же лицензии, со ссылкой на оригинал. Коммерческое использование — только с согласия автора. Вклад (pull request) приветствуется, см. <code>CONTRIBUTING.md</code>.</p>`;

const GUIDE_DE = `
<h4>Kamera</h4>
<table>
  <tr><td>RMT + ziehen</td><td>Kamera drehen</td></tr>
  <tr><td>MMT + ziehen</td><td>schwenken — der Punkt unter dem Mauszeiger folgt der Maus</td></tr>
  <tr><td>Mausrad</td><td>zum Mauszeiger hin zoomen</td></tr>
  <tr><td>Shift</td><td>zusammen mit Mausrad / MMT halten — dreimal schneller</td></tr>
  <tr><td>F / „Alles“</td><td>das ganze Modell (oder die Auswahl) zeigen</td></tr>
  <tr><td>Iso, Oben, Vorne, Seite</td><td>Standardansichten</td></tr>
  <tr><td>V / „Laufen“</td><td>Laufen in der Ego-Sicht: WASD, Leertaste — springen, Shift — schleichen, zweimal W oder R — sprinten, F — fliegen, LMT/RMT — abbauen/setzen, Esc — beenden</td></tr>
  <tr><td>E · 1–9 · Mausrad</td><td>im Laufmodus: Inventar (jeder Block in den aktiven Platz) und Wahl des Schnellleisten-Platzes</td></tr>
</table>

<h4>Werkzeuge (linke Leiste)</h4>
<p>Die Werkzeuge sind gruppiert: <b>Blöcke</b>, <b>Auswahl</b>, <b>Zeichnen</b>, <b>Messen &amp; Position</b>. <b>Fahre über einen Knopf und warte kurz</b> — ein Tooltip zeigt ein Bild, die Bedienung und die Tasten des Werkzeugs. Der kleine Buchstabe in der Ecke des Knopfes ist seine Taste.</p>
<table>
  <tr><td>Blöcke</td><td><kbd class="k">B</kbd> setzen · <kbd class="k">E</kbd> abbauen · <kbd class="k">P</kbd> färben · <kbd class="k">I</kbd> Pipette · <kbd class="k">G</kbd> füllen</td></tr>
  <tr><td>Auswahl</td><td><kbd class="k">S</kbd> auswählen · <kbd class="k">M</kbd> verschieben</td></tr>
  <tr><td>Zeichnen</td><td><kbd class="k">L</kbd> Linie · <kbd class="k">K</kbd> Rechteck · <kbd class="k">C</kbd> Kreis · <kbd class="k">6</kbd> / <kbd class="k">8</kbd> Sechs- und Achteck · <kbd class="k">X</kbd> Kreuz · <kbd class="k">A</kbd> Pfeil</td></tr>
  <tr><td>Messen &amp; Position</td><td><kbd class="k">U</kbd> Lineal · <kbd class="k">O</kbd> Formpunkt</td></tr>
</table>
<p>Die Tasten sind als lateinische Buchstaben angegeben; auf QWERTZ gilt der aufgedruckte Buchstabe (Strg+Z ist Rückgängig). Auf einer nicht-lateinischen Belegung (z. B. kyrillisch) funktioniert die Taste an derselben Stelle.</p>
<p>Wähle einen Block in der Palette links (mit Suche; fast jeder Minecraft-Block bis 1.21.1) oder tippe eine ID, z. B. <code>minecraft:oak_stairs[facing=east]</code> oder einen Mod-Block wie <code>create:andesite_casing</code>. <b>air</b> ist Leere: Setzen oder Füllen damit entfernt Blöcke.</p>

<h4>Formen, Skizzen, Kurven (rechte Leiste)</h4>
<ol>
  <li>Öffne den Reiter <b>3D-Formen</b>, <b>Skizze</b> oder <b>Kurven</b> und wähle eine Vorlage oder einen Typ.</li>
  <li>Lege Position (kleinste Ecke) und Größen fest — <b>alles in Blöcken</b>. Die halbdurchsichtige blaue Vorschau zeigt das Ergebnis.</li>
  <li>Die Position kommt per Klick („Position per Klick“ oder Werkzeug O), oder verschiebe die Vorschau mit den Pfeilen.</li>
  <li><b>Operation</b>: Vereinigen / Abziehen / Ersetzen / Schnittmenge — wie in Fusion.</li>
  <li><b>Füllung</b>: massiv oder eine Schale der Dicke t. „Schnitt“ behält eine Hälfte des Körpers (Kuppel, Schale, Bogen).</li>
  <li>„Anwenden“ (Enter) setzt die Blöcke. „Anwenden und auswählen“ wählt die neue Form gleich zum Verschieben aus.</li>
</ol>
<p><b>Beispiel — Hangar mit elliptischer Decke:</b> Skizze → „Hangar: Halbellipse“ → Breite 41, Höhe 20, Länge 60 → Anwenden. Für ein Gerippe „Rippen alle N“ setzen. Tore: 3D-Formen → Quader, Operation „Abziehen“.</p>

<h4>Formen verschieben</h4>
<table>
  <tr><td>←↑→↓</td><td>waagerecht relativ zur Kamera („hoch“ = von dir weg)</td></tr>
  <tr><td>Bild↑ / Bild↓, Strg+↑↓</td><td>senkrecht (Y)</td></tr>
  <tr><td>Shift + Pfeil</td><td>Schritt von 5 Blöcken</td></tr>
  <tr><td>Ohne Auswahl</td><td>die Pfeile verschieben die Formvorschau</td></tr>
</table>
<p>Blöcke, über die die Auswahl fährt, gehen nicht verloren: Sie kommen zurück, sobald die Auswahl weiterzieht. Endgültig abgelegt wird die Auswahl, wenn du etwas anderes tust.</p>

<h4>Manipulator (Pfeile und Ringe)</h4>
<table>
  <tr><td>W — Pfeile</td><td>einen Pfeil ziehen — Auswahl oder Form entlang der Achse verschieben, in Schritten von 1 Block</td></tr>
  <tr><td>R — Ringe</td><td>einen Ring ziehen — um die Achse drehen: Auswahl in 90°-Schritten, 3D-Formen in 15°, Skizzen und Kurven in 90° (z. B. eine waagerechte Spirale)</td></tr>
  <tr><td>T — Größengriffe</td><td>für einen Auswahlrahmen: einen Würfel auf einer Fläche ziehen — die Auswahl entlang dieser Achse vergrößern oder verkleinern</td></tr>
  <tr><td>Q</td><td>Manipulator ausblenden (die Knöpfe sind auch oben links in der Szene)</td></tr>
</table>

<h4>Reiter „Füllen“</h4>
<ul>
  <li><b>Umschlossene Bereiche füllen</b> — füllt alles, was von Blöcken umgeben ist, pro Schicht (X / Y / Z) oder in 3D. „Geschlossener Boden“ — die Unterseite des Rahmens zählt als Wand (für Bögen auf dem Boden).</li>
  <li><b>Muster</b> — gewichtete Blockmischung, Schachbrett, Streifen, Höhenverlauf, Verlauf mit Rauschen, Höhenkarte. Wenn aktiviert, nutzen es alle Werkzeuge und Formen. Unter <b>Meine Muster</b> lassen sich Einstellungen speichern und wieder laden.</li>
  <li>Alles / nur die Oberfläche umfärben, eine Blockart durch eine andere ersetzen.</li>
</ul>

<h4>Texturpakete (Reiter „Ansicht“)</h4>
<ul>
  <li>Lade ein Ressourcenpaket <b>.zip</b> — Blöcke werden mit seinen Texturen gezeichnet.</li>
  <li>Für Vanilla-Texturen lade den Minecraft-Client selbst: <code>.minecraft/versions/1.21.1/1.21.1.jar</code>; für Create — die Mod-<code>.jar</code> aus dem Ordner <code>mods</code>.</li>
  <li>Texturen aus dem Paket, die nicht in der eingebauten Liste sind, erscheinen in der Palette als neue Blöcke zum Bauen.</li>
  <li>Pakete werden im Browser gespeichert. Das Häkchen „Texturen anzeigen“ schaltet sie ein/aus.</li>
</ul>

<h4>Import aus Fusion und anderen Programmen</h4>
<ul>
  <li><b>STL / OBJ</b> (Fusion: Rechtsklick auf einen Körper → Save as Mesh) — Umwandlung in Blöcke, Maßstab in Blöcken.</li>
  <li><b>DXF</b> (Fusion: Rechtsklick auf eine Skizze → Save as DXF) — Umrisse zu Blöcken, mit Extrusion.</li>
  <li><b>.nbt / .schem / .litematic</b> — vorhandene Schematics.</li>
</ul>

<h4>Ins Spiel bringen (NeoForge 1.21.1 + Create)</h4>
<ol>
  <li><b>Create:</b> Export → <code>.nbt</code> → nach <code>.minecraft/schematics/</code>. Im Spiel: Schematic Table + leere Schematic → Datei wählen → platzieren → Schematicannon.</li>
  <li><b>Ohne Mods:</b> dieselbe <code>.nbt</code> nach <code>saves/&lt;Welt&gt;/generated/minecraft/structures/name.nbt</code>, dann <code>/place template minecraft:name ~ ~ ~</code>.</li>
  <li><b>WorldEdit:</b> <code>.schem</code> nach <code>config/worldedit/schematics/</code>, dann <code>//schem load name</code> und <code>//paste</code>.</li>
  <li><b>Datenpaket:</b> <code>.mcfunction</code> baut ab der Position des Spielers.</li>
</ol>

<h4>Sonstiges</h4>
<table>
  <tr><td>Strg+Z / Strg+Y</td><td>rückgängig / wiederholen</td></tr>
  <tr><td>Strg+C / X / V</td><td>kopieren / ausschneiden / unter dem Mauszeiger einfügen</td></tr>
  <tr><td>Entf</td><td>Auswahl löschen</td></tr>
  <tr><td>Esc</td><td>Vorschau ausblenden, danach Auswahl aufheben</td></tr>
  <tr><td>H</td><td>Formvorschau aus-/einblenden</td></tr>
  <tr><td>[ und ]</td><td>linke und rechte Leiste aus-/einblenden</td></tr>
  <tr><td>F1</td><td>dieses Fenster</td></tr>
  <tr><td>Sprachliste</td><td>українська / English / русский / Deutsch</td></tr>
</table>
<p class="note">Das Projekt wird automatisch im Browser gespeichert. Für eine Sicherung „Speichern“ (.json) nutzen.</p>
`;

const ABOUT_DE = () => `
<h4>Schematica ${APP_VERSION}</h4>
<p>Ein Online-CAD zum Entwerfen von Minecraft-Bauten in Blöcken: parametrische Formen, Skizzen und Kurven mit exakter Mathematik, Import aus Fusion, Export als Create- / WorldEdit-Schematics.</p>
${repoLink()}
<p>Dort gibt es den Quellcode, und Fehlerberichte und Ideen sind willkommen.</p>
<div class="info">${icon('warning')}Das ganze Projekt — Code, Dokumentation und Konfiguration — wurde mit Hilfe künstlicher Intelligenz (Claude von Anthropic) nach den Vorgaben des Autors geschrieben.</div>
<h4>Technik</h4>
<p>Reines JavaScript (ES-Module, ohne Build-Schritt) und Three.js für 3D. Alles läuft im Browser — dein Modell und deine Texturpakete werden nirgendwohin hochgeladen.</p>
<h4>Datenschutz und Sicherheit</h4>
<ul>
  <li><b>Alles bleibt lokal.</b> Kein Server, keine Konten, keine Werbung, keine Analyse. Modell, Texturpakete und Einstellungen bleiben in deinem Browser; geöffnete Dateien werden nirgendwohin gesendet.</li>
  <li>Die Seite hat eine Sicherheitsrichtlinie (CSP): Code wird nur von der Seite selbst und aus der Bibliothek Three.js geladen, die der Browser per Hash prüft, und die Seite darf keine Daten irgendwohin senden.</li>
  <li>Schematics und Pakete von anderen sind sicher zu öffnen: Blocknamen aus Dateien werden von allem bereinigt, was zu HTML oder Skript werden könnte, und Formeln akzeptieren nur Zahlen, Variablen und mathematische Funktionen.</li>
  <li>Die Original-Minecraft-Texturen kommen aus deiner eigenen .jar und bleiben ebenfalls auf deinem Computer.</li>
</ul>
<h4>Lizenz</h4>
<p>Schematica License 1.0 (siehe <code>LICENSE.md</code>). Kostenlos für nichtkommerzielle Zwecke; was du baust, gehört dir. Du darfst es für andere kostenlos und ohne Werbung hosten, mit Nennung des Autors und des Original-Repositorys. Forks stehen unter derselben Lizenz und verlinken das Original. Kommerzielle Nutzung braucht die Erlaubnis des Autors. Beiträge (Pull Requests) sind willkommen, siehe <code>CONTRIBUTING.md</code>.</p>`;

function changesHtml() {
  const en = LANG === 'en';
  return CHANGELOG.map((e, i) => {
    const [title, items] = e[LANG] || e.en || e.uk;
    return `<div class="ver-entry${i === 0 ? ' latest' : ''}"><h4>v${e.v}<small>${title}</small></h4><ul>${items.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  }).join('') + (en
    ? `<p class="note">Full history — in the <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">GitHub repository</a>.</p>`
    : LANG === 'de' ? `<p class="note">Die ganze Geschichte — im <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">GitHub-Repository</a>.</p>`
    : LANG === 'ru' ? `<p class="note">Полная история изменений — в <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">репозитории на GitHub</a>.</p>`
    : `<p class="note">Повна історія змін — у <a href="${REPO_URL}/commits" target="_blank" rel="noopener noreferrer">репозиторії на GitHub</a>.</p>`);
}

export function initInfo() {
  const dlg = document.getElementById('infoDlg');
  const body = document.getElementById('infoBody');
  const en = LANG === 'en';
  document.getElementById('infoVer').textContent = 'v' + APP_VERSION;
  const ru = LANG === 'ru';
  const de = LANG === 'de';
  body.innerHTML = `<section data-sec="guide" class="help">${en ? GUIDE_EN : ru ? GUIDE_RU : de ? GUIDE_DE : GUIDE_UK}</section>
    <section data-sec="changes">${changesHtml()}</section>
    <section data-sec="about">${en ? ABOUT_EN() : ru ? ABOUT_RU() : de ? ABOUT_DE() : ABOUT_UK()}</section>`;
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
