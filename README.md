# Schematica

![version](https://img.shields.io/badge/version-0.10.0-4fc3ff)
![license](https://img.shields.io/badge/license-Schematica%20License%201.0%20(noncommercial)-orange)
![no build](https://img.shields.io/badge/build-none%20(static%20HTML%2BJS)-brightgreen)
![languages](https://img.shields.io/badge/UI-UA%20%C2%B7%20EN%20%C2%B7%20RU%20%C2%B7%20DE-blueviolet)

**[Українська](#українська) · [English](#english)**

> [!IMPORTANT]
> **Увесь проект написано за допомогою штучного інтелекту** (Claude, Anthropic) на основі вимог автора.
> **This entire project was written with the help of artificial intelligence** (Claude by Anthropic), based on the author's requirements.

> [!NOTE]
> **Ліцензія:** [Schematica License 1.0](LICENSE.md) — безкоштовне некомерційне використання й хостинг із посиланням на автора, форки з посиланням на оригінал, внески вітаються ([CONTRIBUTING.md](CONTRIBUTING.md)).
> **License:** [Schematica License 1.0](LICENSE.md) — free noncommercial use and hosting with credit to the author, forks must credit the original, contributions welcome ([CONTRIBUTING.md](CONTRIBUTING.md)).

---

## Українська

### Що це
Schematica — це онлайн-CAD для будівель у Minecraft, де все вимірюється в блоках. Ідея та сама, що в Fusion 360: ескіз → видавлювання / обертання, булеві операції, масиви, дзеркала. Тільки результат одразу складається з блоків і експортується в схематику для **Create**, **WorldEdit** або ванільного `/place template`.

Застосунок повністю статичний (HTML + JavaScript, Three.js). Сервера, бази даних і збірки немає. Проекти зберігаються в браузері користувача (localStorage) і у файлах `.json`.

### Можливості
- **Пресети:** готові будівлі для старту — будиночок, ангар, млин, заправка, заводик, маяк, театр, замок, міст.
- **Мости за точками** (криві, з опорами й арками), **градієнт-візерунки з шумом** (дороги), **лінійка** з кількома точками.
- **Мої візерунки:** збережені налаштування візерунків і список нещодавніх — у браузері, з експортом / імпортом у файл.
- **Ліва панель з підказками:** інструменти згруповані, а при наведенні на кнопку видно малюнок, опис і клавіші.
- **Моделі блоків:** сходи, плити, двері (1×2), паркани й панелі, що з'єднуються, факели, рослини, ліхтарі…
- **Приватність:** усе працює локально в браузері, сторінка нікуди не надсилає дані (CSP).
- **Вбудовані текстури** для всіх блоків (свої, у стилі Bare Bones); оригінальні — з вашого клієнта Minecraft (.jar).
- **3D-тіла:** паралелепіпед, сфера/еліпсоїд, циліндр, конус, піраміда, тор, параболоїд, гіперболоїд (градирня), суперeліпсоїд, хвиляста поверхня, своя формула `F(x,y,z) ≤ 0`. Підтримуються повороти, розрізи (купол = половина еліпсоїда) і порожнисті стінки заданої товщини.
- **Ескіз → операція:** прямокутник, еліпс, многокутник, зірка, свої точки, своя нерівність, а також **математично точні арки**: напівеліпс (ангар), парабола, ланцюгова лінія, готична. Профіль можна видавити, обернути або лишити плоским. Режим «ребра» будує каркас.
- **Криві:** синусоїда, парабола, ланцюгова, спіраль, гелікс, параметрична `x(t), y(t), z(t)`, Безьє. Задаються товщина і видавлювання.
- **Булеві операції:** Додати / Вирізати / Замінити / Перетин.
- **Виділення:**
  - Рамка або ціла фігура одним кліком (інструмент «Переміщення»).
  - Рух стрілками по трьох осях або **маніпулятором** (стрілки й кільця, як в Autodesk). Блоки, над якими проїжджає виділення, не губляться.
  - Кілька областей одразу: Ctrl+клік.
  - Копіювання / вставка, поворот, дзеркало, масштаб.
  - Лінійний і круговий масиви, порожнина, стіни, каркас.
- **Розумна заливка:** заливає простір, замкнений блоками будь-якої форми, пошарово або в 3D, з опцією «основа закрита». Є також інструмент-відро.
- **Блоки:** майже всі блоки Minecraft до 1.21.1; ванільні текстури — з клієнта Minecraft (`.jar`). `air` — порожнеча (видаляє блоки).
- **Мова інтерфейсу:** українська, English, русский, Deutsch. При першому відкритті береться мова браузера, інакше — англійська.
- **Візерунки блоків:** випадковий мікс за вагами, шахівниця, смуги, градієнт по висоті. Працюють для всіх операцій. Можна перефарбувати все або тільки поверхню, чи замінити один тип блоку іншим.
- **Імпорт:** STL / OBJ із Fusion 360 (вокселізація), DXF-ескізи, а також `.nbt`, `.schem` і `.litematic`.
- **Експорт:** `.nbt` (Create / ванільна структура, DataVersion 3955 = 1.21.1), `.schem` (Sponge v3), `.mcfunction`, список матеріалів, PNG.

### Керування
| Дія | Клавіші |
|---|---|
| Обертати / панорама / масштаб | ПКМ / СКМ / колесо (зум до курсора); Shift — швидше |
| Прогулянка від першої особи | V або «Прогулянка»: WASD, пробіл, двічі W або R — біг, E — інвентар, 1–9 — хотбар, F — політ, Esc — вийти |
| Мова | список мов у верхній панелі (UA / EN / RU / DE) |
| Інструменти | B ставити · E ламати · P фарбувати · I піпетка · S виділення · M переміщення · G заливка · L лінія · K рамка · C коло · 6/8 шести-/восьмикутник · X хрестик · A стрілка · U лінійка · O точка фігури (B: затисніть і ведіть — малювати) |
| Рух фігури / виділення | ←↑→↓ (відносно камери), PgUp/PgDn або Ctrl+↑↓ по Y, Shift — крок 5 |
| Маніпулятор | W стрілки (рух) · R кільця (поворот) · T розмір виділення (тягніть кубики на гранях) · Q сховати |
| Перегляд фігури | H — сховати/показати, Esc — сховати |
| Панелі | `[` / `]` або кнопки ◧ ◨; праву панель можна тягнути за край |
| Інше | Ctrl+Z/Y, Ctrl+C/X/V, Del, F — показати все, Enter — застосувати |
| Довідка | F1 або кнопка «Інфо»: керівництво, лог версій, про проект |

Гарячі клавіші працюють і на українській розкладці (діє клавіша на місці латинської літери). Наведіть на кнопку інструмента — побачите підказку з малюнком і клавішами. Лінійка: перший Esc завершує вимір, другий — прибирає його.

Робоча область — ±65 536 блоків по кожній осі; сітка під моделлю росте автоматично.

**Текстур-паки:** вкладка «Вигляд» → «Завантажити пак…» — ресурс-пак `.zip`, `.jar` моду (Create) або клієнта Minecraft (`versions/1.21.1/1.21.1.jar`) для ванільних текстур. Паки зберігаються лише у браузері (IndexedDB) і нікуди не відправляються.

### Як перенести в Minecraft (NeoForge 1.21.1 + Create)
1. **Create:** Експорт → `.nbt` → `.minecraft/schematics/`. У грі: Schematic Table → покласти схему → Schematicannon.
2. **Миттєво, без модів:** `.nbt` → `saves/<світ>/generated/minecraft/structures/<назва>.nbt`, потім `/place template minecraft:<назва> ~ ~ ~`.
3. **WorldEdit / FAWE:** `.schem` → `config/worldedit/schematics/`, потім `//schem load <назва>` і `//paste`.
4. **Датапак:** `.mcfunction` будує від позиції гравця.

### Розгортання на своєму сервері (Docker)
Потрібні Docker і Docker Compose.

```bash
cp .env.example .env          # за бажанням змініть SCHEMATICA_PORT
docker compose up -d --build  # легкий варіант (BusyBox httpd, ~5 МБ)
```
Сайт буде доступний на `http://<сервер>:24817`.

**Варіант із nginx (необов'язковий):** додає gzip і заголовки кешу. Запускайте **замість** легкого варіанта:
```bash
docker compose down
docker compose --profile nginx up -d --build schematica-nginx
```

**Порт.** За замовчуванням використовується `24817`: він не закріплений за жодним поширеним сервісом і не потрапляє в діапазон тимчасових портів Linux. Контейнер завжди слухає `24817`, а на хості порт змінюється змінною `SCHEMATICA_PORT` у `.env`.

**Nginx Proxy Manager.** Додайте Proxy Host: Scheme `http`, Forward Hostname — IP сервера (або `schematica`, якщо NPM у тій самій Docker-мережі), Forward Port `24817`. Потім увімкніть SSL (Let's Encrypt). WebSocket і спеціальні налаштування не потрібні.

> Якщо NPM працює в Docker на тому ж хості, можна прибрати `ports:` і підключити обидва контейнери до спільної мережі. Тоді порт не відкривається назовні.

Бібліотека Three.js завантажується з CDN jsDelivr, тож браузеру користувача потрібен доступ до `cdn.jsdelivr.net`.

### Локальний запуск без Docker
```bash
python -m http.server 8123
```
Потім відкрийте http://localhost:8123.

### Структура
| Файл | Призначення |
|---|---|
| `js/shapes.js` | Математика: тіла, профілі, арки, видавлювання/обертання, криві, оболонки |
| `js/ops.js` | Операції: булеві, рух, поворот, дзеркало, масиви, заливки |
| `js/pattern.js` | Візерунки блоків |
| `js/formats.js` | `.nbt`, `.schem`, `.litematic`, `.mcfunction` |
| `js/meshimport.js` | STL / OBJ / DXF |
| `js/nbt.js` | NBT + gzip |
| `js/voxels.js` | Сховище блоків, undo/redo |
| `js/renderer.js` | 3D-сцена (Three.js) |
| `js/main.js` | Інтерфейс |
| `js/controls.js` | Камера (орбіта, панорама, зум) і прогулянка від першої особи |
| `js/textures.js` | Текстур-паки: читання zip/jar, кеш у браузері |
| `js/i18n.js`, `js/i18n-ru.js`, `js/i18n-de.js` | Англійський, російський і німецький переклад інтерфейсу, вибір мови |
| `js/gizmo.js` | Маніпулятор руху й повороту |
| `js/proctex.js` | Вбудовані намальовані текстури блоків |
| `js/presets.js` | Готові будівлі для вкладки «Пресети» |
| `js/models.js` | Моделі блоків (сходи, двері, паркани…) і розумне ставлення |
| `js/draw2d.js` | Плоскі фігури: багатокутники, хрестик, стрілка |
| `js/bridge.js` | Генератор мостів |
| `js/icons.js` | Набір іконок інтерфейсу |
| `js/toolhelp.js` | Підказки інструментів лівої панелі: малюнки, тексти (UA / EN / RU / DE), групи |
| `js/info.js` | Вікно «Інфо»: керівництво, **лог версій** (`CHANGELOG`), версія застосунку |
| `docker/`, `docker-compose.yml` | Розгортання |

### Обмеження
- Під час повороту й дзеркалення оновлюються лише властивості `facing`, `axis`, `half` / `type`.
- Сутності й вміст блоків (скрині тощо) не експортуються.
- Старий формат MCEdit `.schematic` (до 1.13) не підтримується.

### Ліцензія
[Schematica License 1.0](LICENSE.md) — код відкритий, але це не open source:
- користуватися — безкоштовно для некомерційних цілей; те, що ви побудували (схематики, світи), — ваше;
- хостити для інших — безкоштовно, без реклами й платного доступу, з видимим посиланням на автора й цей репозиторій;
- форки й зміни — на тій самій ліцензії, зі збереженням `LICENSE.md` (рядок `Required Notice`), посиланням на оригінал і позначкою, що версія змінена;
- внески вітаються, права на них переходять до автора — див. [CONTRIBUTING.md](CONTRIBUTING.md);
- комерційне використання — лише автор або за його письмовою згодою.

---

## English

### What it is
Schematica is an online CAD for Minecraft builds where everything is measured in blocks. It follows the Fusion 360 idea (sketch → extrude / revolve, booleans, patterns, mirrors), but the result is made of blocks right away and exports to a schematic for **Create**, **WorldEdit** or vanilla `/place template`.

The app is fully static (HTML + JavaScript, Three.js). There is no server, database or build step. Projects are stored in the user's browser (localStorage) and in `.json` files.

### Features
- **Presets:** ready-made builds to start from — cottage, hangar, windmill, gas station, small factory, lighthouse, theatre, castle, bridge.
- **Bridges by points** (curved, with piers and arches), **noisy gradient patterns** (roads), a multi-point **ruler**.
- **My patterns:** saved pattern settings and a list of recent ones — in the browser, with export / import to a file.
- **Left panel with tooltips:** tools are grouped, and hovering a button shows a picture, a description and the keys.
- **Block models:** stairs, slabs, doors (1×2), connecting fences and panes, torches, plants, lanterns…
- **Privacy:** everything runs locally in the browser; the page sends data nowhere (CSP).
- **Built-in textures** for every block (our own, Bare Bones style); the originals come from your Minecraft client (.jar).
- **3D solids:** box, sphere/ellipsoid, cylinder, cone, pyramid, torus, paraboloid, hyperboloid (cooling tower), superellipsoid, wave surface, custom formula `F(x,y,z) ≤ 0`. Rotation, cuts (dome = half ellipsoid) and hollow walls of any thickness are supported.
- **Sketch → feature:** rectangle, ellipse, polygon, star, custom points, custom inequality, plus **mathematically exact arches**: half-ellipse (hangar), parabola, catenary, gothic. A profile can be extruded, revolved or kept flat. "Ribs" mode builds a skeleton frame.
- **Curves:** sine, parabola, catenary, spiral, helix, parametric `x(t), y(t), z(t)`, Bézier, with thickness and extrusion.
- **Booleans:** Join / Cut / Replace / Intersect.
- **Selection:**
  - Box selection, or a whole figure in one click (Move tool).
  - Arrow-key movement on all three axes, or the **manipulator** (arrows and rings, Autodesk-style). Blocks the selection passes over are not lost.
  - Several areas at once: Ctrl+click.
  - Copy / paste, rotate, mirror, scale.
  - Linear and circular patterns, hollow, walls, frame.
- **Smart fill:** fills space enclosed by blocks of any shape, slice by slice or in 3D, with a "closed base" option. There is also a bucket tool.
- **Blocks:** nearly every Minecraft block up to 1.21.1; vanilla textures come from the Minecraft client (`.jar`). `air` is emptiness (removes blocks).
- **UI languages:** Ukrainian, English, Russian, German. On the first visit the browser language is used, otherwise English.
- **Block patterns:** weighted random mix, checkerboard, stripes, height gradient. They work for every operation. You can repaint everything or only the surface, or replace one block type with another.
- **Import:** STL / OBJ from Fusion 360 (voxelized), DXF sketches, plus `.nbt`, `.schem` and `.litematic`.
- **Export:** `.nbt` (Create / vanilla structure, DataVersion 3955 = 1.21.1), `.schem` (Sponge v3), `.mcfunction`, material list, PNG.

### Controls
| Action | Keys |
|---|---|
| Orbit / pan / zoom | RMB / MMB / wheel (zoom to cursor); Shift — faster |
| First-person walk | V or “Walk”: WASD, Space, double-tap W or R — sprint, E — inventory, 1–9 — hotbar, F — fly, Esc — exit |
| Language | language drop-down in the top bar (UA / EN / RU / DE) |
| Tools | B place · E erase · P paint · I pick · S select · M move · G fill · L line · K rectangle · C circle · 6/8 hexagon/octagon · X cross · A arrow · U ruler · O shape point (B: hold and drag to draw) |
| Move figure / selection | ←↑→↓ (camera-relative), PgUp/PgDn or Ctrl+↑↓ for Y, Shift = 5 blocks |
| Manipulator | W arrows (move) · R rings (rotate) · T selection size (drag the cubes on the faces) · Q hide |
| Shape preview | H toggle, Esc hide |
| Panels | `[` / `]` or the ◧ ◨ buttons; drag the right panel's edge to resize |
| Other | Ctrl+Z/Y, Ctrl+C/X/V, Del, F frame all, Enter apply |
| Help | F1 or the “Info” button: user guide, changelog, about |

Shortcuts work on any keyboard layout (on a Cyrillic one, the key in the place of the Latin letter). Hover a tool button to see a tooltip with a picture and its keys. Ruler: the first Esc finishes the measurement, the second removes it.

The working area is ±65,536 blocks on each axis; the ground grid grows automatically.

**Texture packs:** View tab → “Load pack…” — a resource pack `.zip`, a mod `.jar` (Create) or the Minecraft client (`versions/1.21.1/1.21.1.jar`) for vanilla textures. Packs stay in the browser (IndexedDB) and are never uploaded.

### Getting it into Minecraft (NeoForge 1.21.1 + Create)
1. **Create:** Export → `.nbt` → `.minecraft/schematics/`. In game: Schematic Table → place the schematic → Schematicannon.
2. **Instant, no mods:** `.nbt` → `saves/<world>/generated/minecraft/structures/<name>.nbt`, then `/place template minecraft:<name> ~ ~ ~`.
3. **WorldEdit / FAWE:** `.schem` → `config/worldedit/schematics/`, then `//schem load <name>` and `//paste`.
4. **Datapack:** `.mcfunction` builds relative to the player.

### Self-hosting (Docker)
Requires Docker and Docker Compose.

```bash
cp .env.example .env          # optionally change SCHEMATICA_PORT
docker compose up -d --build  # lightweight variant (BusyBox httpd, ~5 MB)
```
The site is served at `http://<server>:24817`.

**Optional nginx variant:** adds gzip and cache headers. Run it **instead of** the lightweight one:
```bash
docker compose down
docker compose --profile nginx up -d --build schematica-nginx
```

**Port.** The default is `24817`: it is not tied to any common service and sits outside the Linux ephemeral port range. The container always listens on `24817`; change the host port with `SCHEMATICA_PORT` in `.env`.

**Nginx Proxy Manager.** Add a Proxy Host: scheme `http`, forward hostname = the server IP (or `schematica` if NPM shares a Docker network with it), forward port `24817`. Then enable SSL (Let's Encrypt). No WebSocket or custom config is needed.

> If NPM runs in Docker on the same host, you can remove `ports:` and attach both containers to a shared network, so the port is never exposed publicly.

Three.js is loaded from the jsDelivr CDN, so users' browsers need access to `cdn.jsdelivr.net`.

### Running locally without Docker
```bash
python -m http.server 8123
```
Then open http://localhost:8123.

### Project layout
| File | Purpose |
|---|---|
| `js/shapes.js` | Math: solids, profiles, arches, extrude/revolve, curves, shells |
| `js/ops.js` | Operations: booleans, move, rotate, mirror, patterns, fills |
| `js/pattern.js` | Block patterns |
| `js/formats.js` | `.nbt`, `.schem`, `.litematic`, `.mcfunction` |
| `js/meshimport.js` | STL / OBJ / DXF |
| `js/nbt.js` | NBT + gzip |
| `js/voxels.js` | Block storage, undo/redo |
| `js/renderer.js` | 3D scene (Three.js) |
| `js/main.js` | User interface |
| `js/controls.js` | Camera (orbit, pan, zoom) and first-person walk |
| `js/textures.js` | Texture packs: zip/jar reader, browser cache |
| `js/i18n.js`, `js/i18n-ru.js`, `js/i18n-de.js` | English, Russian and German UI translation, language choice |
| `js/gizmo.js` | Move / rotate manipulator |
| `js/proctex.js` | Built-in drawn block textures |
| `js/presets.js` | Ready-made builds for the Presets tab |
| `js/models.js` | Block models (stairs, doors, fences…) and smart placement |
| `js/draw2d.js` | Flat shapes: polygons, cross, arrow |
| `js/bridge.js` | Bridge generator |
| `js/icons.js` | UI icon set |
| `js/toolhelp.js` | Left-panel tool tooltips: pictures, texts (UA / EN / RU / DE), groups |
| `js/info.js` | Info dialog: user guide, **changelog** (`CHANGELOG`), app version |
| `docker/`, `docker-compose.yml` | Deployment |

### Limitations
- Rotation and mirroring update only the `facing`, `axis`, `half` / `type` block properties.
- Entities and block contents (chests etc.) are not exported.
- The legacy MCEdit `.schematic` format (pre-1.13) is not supported.

### License
[Schematica License 1.0](LICENSE.md) — source-available, not open source:
- use it for free for noncommercial purposes; what you build with it (schematics, worlds) is yours;
- host it for others for free, without ads or paid access, with a visible link to the author and this repository;
- forks and changes use the same license, keep `LICENSE.md` (with its `Required Notice` line), link to the original and say the version is modified;
- contributions are welcome and their rights pass to the author — see [CONTRIBUTING.md](CONTRIBUTING.md);
- commercial use is reserved to the author, or by their written permission.
