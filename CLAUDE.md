# Schematica — notes for Claude

Online CAD for Minecraft builds in blocks. Static site: plain ES modules + Three.js from a CDN, **no build step,
no server, no npm**. File map: see the "Структура / Project layout" table in README.md.

## Working with the author

- The author (DerFacn) writes in Ukrainian — answer in Ukrainian.
- They work on this repo from two computers (home and work). Commit straight to `main`; **do not push** unless
  they ask — they review and push themselves.
- Git identity for this repo is set locally (`git config user.name DerFacn`, `user.email nikitalupalo145@gmail.com`).
  If a commit shows another author (e.g. a work identity), stop and tell them before it gets pushed.
- Licence: custom **Schematica License 1.0** (LICENSE.md): noncommercial use and hosting with credit, forks under
  the same licence linking to the original, contributions assigned to the author. The copyright holder is just
  "DerFacn" — the author chose not to put their real name there.
- README / About say the whole project is written with AI (Claude). Keep that notice.

## Running and checking

- Run: `python -m http.server 8123` (the `schematica` entry in `.claude/launch.json`), open http://localhost:8123.
- Syntax check without a browser: `node --check js/<file>.js`.
- `window.schematica` exposes `{ grid, view, state, S, O, packs, setSel, moveSel, turnSel, undo, redo }` for tests.
- Check other languages with `localStorage.setItem('schematica.lang', 'en' | 'ru' | 'de')` + reload. Without that
  key the language comes from the browser (`navigator.languages`: uk / en / ru / de), otherwise English — so to
  test auto-detection remove the key; when done set it back to `uk` (the author's choice).
- After testing in the browser pane, remove test data: `schematica.autosave`, `schematica.patterns`,
  `schematica.patternRecent` (all app storage keys start with `schematica.`).

## Conventions

- **UI text is written in Ukrainian in the code.** English / Russian / German come from dictionaries: `EN` in
  `js/i18n.js` and `RU` in `js/i18n-ru.js` are keyed by the Ukrainian text; `DE_BY_EN` in `js/i18n-de.js` is keyed
  by the **English** text (missing → English). A MutationObserver translates every text node, `title` and
  `placeholder`. So every new visible string needs an entry in **all three** dictionaries; messages with variables
  need a regex in `EN_PATTERNS` / `RU_PATTERNS` / `DE_PATTERNS`. Blocks that carry their own per-language text
  (`js/info.js`, `js/toolhelp.js`: `uk`, `en`, `ru`, `de`) are skipped by the translator (`#infoBody`, `[data-notr]`).
- **Release:** bump `APP_VERSION` in `js/info.js`, add a `CHANGELOG` entry at the top with `uk`, `en`, `ru`, `de`, and
  update the version badge in README.md. Update the README feature list / controls table and the guide in
  `js/info.js` (all four languages) when behaviour changes.
- **Keys:** use `keyOf(e)` in `js/main.js` — a Latin `e.key` wins (so QWERTZ / AZERTY keep their letters), else
  the physical key (`e.code`), so B works on a Cyrillic layout too; digits always from `e.code`. Show keys as
  Latin letters.
- **Tools:** a tool is an entry in `TOOLS` (main.js: id, Ukrainian name, key), a group in `TOOL_GROUPS`, texts in
  `TOOL_HELP` and a picture in `ART` (`js/toolhelp.js`), and an icon in `js/icons.js`. The left panel shows icons
  only; the name, a picture, the description and the keys are in the rich tooltip.
- **Manipulator** (`js/gizmo.js`): modes `move` (W), `rotate` (R), `size` (T, face handles of a box selection),
  `off` (Q). main.js decides what moves (`gizmoTarget()`); a whole drag is one undo step.
- **Floating selection:** moving / turning a selection keeps what it passes over (`floatOp` in main.js); it lands
  once anything else changes the model.
- **Security:** `index.html` has a CSP (no outside hosts except `cdn.jsdelivr.net` for Three.js, checked by
  hash). The import map must stay on one line — its sha256 is in the CSP. Text from files and from the user goes
  in with `textContent` / `esc()`; block ids from files go through `safeId`; formulas allow only math.
- Line endings: the repo stores LF; Windows checkouts have CRLF (`core.autocrlf`). When editing with scripts,
  normalise first or match `\r\n`.
- Comments and code identifiers are in English.
