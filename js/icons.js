// Line icons (24×24, stroke = currentColor). Any element with data-icon="name" gets the icon prepended.
const P = {
  // app
  logo: '<path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/><path d="m7.75 4.75 8.5 4.5M16.25 4.75l-8.5 4.5" opacity=".45"/>',
  panelLeft: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  panelRight: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  newFile: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/>',
  open: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1"/><path d="M3 7v11a2 2 0 0 0 2 2h12.5a2 2 0 0 0 1.9-1.4L21.5 12a1 1 0 0 0-1-1.3H7.3a2 2 0 0 0-1.9 1.4L3 19"/>',
  save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>', chevronUp: '<path d="m6 15 6-6 6 6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  viewIso: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  viewTop: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 8v8M8 12h8" opacity=".6"/>',
  viewFront: '<rect x="5" y="6" width="14" height="14" rx="1"/><path d="M5 6l3-3h14l-3 3" opacity=".5"/>',
  viewSide: '<rect x="3" y="6" width="12" height="14" rx="1"/><path d="M15 6l4-3v14l-4 3" opacity=".5"/>',
  frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2.5-6 2.5 2v4M7 12l2-4 4-1 3 4 3 1"/><path d="m11.5 15-1-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  warning: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17v.01"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  // tabs
  shape3d: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  sketch: '<path d="M3 21h18"/><path d="M5 17c0-6 3-10 7-10s7 4 7 10"/><circle cx="12" cy="7" r="1.5" fill="currentColor"/>',
  curve: '<path d="M3 17c3 0 3-10 6-10s3 10 6 10 3-10 6-10"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17.5 9 5 9-5" opacity=".5"/>',
  // tools
  place: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  erase: '<path d="m16 4 5 5-10 10H6l-3-3z"/><path d="m10 10 5 5M14 19h7"/>',
  paint: '<path d="M18 3 9 12"/><path d="M9.5 11.5 12.5 14.5"/><path d="M8 13c-2 0-3.5 1.5-3.5 3.5 0 1.2-.7 2.2-1.5 2.5 1 .7 2.3 1 3.5 1 2.5 0 4.5-2 4.5-4.5z"/>',
  pick: '<path d="m14 7 3 3"/><path d="M19.5 4.5a2.1 2.1 0 0 0-3 0L14 7l3 3 2.5-2.5a2.1 2.1 0 0 0 0-3z"/><path d="m15.5 8.5-9 9L4 20l2.5-2.5"/>',
  select: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M11 4h2M11 20h2M4 11v2M20 11v2"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  fill: '<path d="m5 11 7-7 7 7-7 7z"/><path d="M5 11h14"/><path d="M20 15s1.5 2 1.5 3a1.5 1.5 0 0 1-3 0c0-1 1.5-3 1.5-3z"/>',
  line: '<path d="M6 18 18 6"/><circle cx="5" cy="19" r="1.8"/><circle cx="19" cy="5" r="1.8"/>',
  hex: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/>',
  oct: '<path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z"/>',
  cross: '<path d="M5 5l14 14M19 5L5 19"/>',
  arrow: '<path d="M4 20L18 6"/><path d="M10 5h9v9"/>',
  rect: '<rect x="4" y="4" width="16" height="16" rx="1"/><circle cx="4" cy="4" r="1.6" fill="currentColor"/><circle cx="20" cy="20" r="1.6" fill="currentColor"/>',
  circle: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  presets: '<path d="M4 20V10l8-6 8 6v10z"/><path d="M10 20v-6h4v6"/>',
  point: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  // actions
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  checkBox: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="m8 12 3 3 5-6"/>',
  fit: '<path d="M8 3v5H3M21 8h-5V3M3 16h5v5M16 21v-5h5"/>',
  selectAll: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  replace: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5"/><path d="M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
  walls: '<path d="M3 20V8l9-5 9 5v12"/><path d="M3 20h18M8 20v-6h8v6" opacity=".6"/>',
  edges: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><circle cx="12" cy="3" r="1" fill="currentColor"/><circle cx="4" cy="7.5" r="1" fill="currentColor"/><circle cx="20" cy="7.5" r="1" fill="currentColor"/><circle cx="12" cy="21" r="1" fill="currentColor"/>',
  box: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1" opacity=".5"/>',
  hollow: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1" stroke-dasharray="2 2"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  cut: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.1 16 18 4M15.9 16 6 4"/>',
  paste: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/>',
  mirror: '<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7 3 17h6zM15 7l6 10h-6z"/>',
  scale: '<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/>',
  linear: '<rect x="3" y="8" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="8" rx="1"/><rect x="17" y="8" width="4" height="8" rx="1"/>',
  circular: '<circle cx="12" cy="12" r="8" stroke-dasharray="2 3"/><circle cx="12" cy="4" r="1.6" fill="currentColor"/><circle cx="19" cy="15" r="1.6" fill="currentColor"/><circle cx="5" cy="15" r="1.6" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  pack: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  inventory: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
};

export function icon(name, cls = 'ic') {
  const p = P[name]; if (!p) return '';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

/** prepend icons to every [data-icon] element inside root (once) */
export function decorateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(e => {
    if (e.dataset.iconDone) return;
    e.dataset.iconDone = '1';
    e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon));
    if (!e.textContent.trim()) e.classList.add('icon-only');
  });
}

/** custom stepper for every number input (the native spinner looks different in every browser) */
export function enhanceNumbers(root = document) {
  const wrap = inp => {
    if (inp.dataset.num || inp.closest('#fpInv')) return;
    inp.dataset.num = '1';
    const box = document.createElement('span'); box.className = 'num';
    inp.replaceWith(box); box.append(inp);
    const spin = document.createElement('span'); spin.className = 'spin';
    for (const [dir, ic] of [[1, 'chevronUp'], [-1, 'chevronDown']]) {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.innerHTML = icon(ic);
      let t1, t2;
      const stop = () => { clearTimeout(t1); clearInterval(t2); };
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); const k = e.shiftKey ? 5 : 1;
        stepBy(inp, dir * k); t1 = setTimeout(() => { t2 = setInterval(() => stepBy(inp, dir * k), 60); }, 400);
      });
      b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop);
      spin.append(b);
    }
    box.append(spin);
  };
  root.querySelectorAll?.('input[type=number]').forEach(wrap);
  if (root.matches?.('input[type=number]')) wrap(root);
}
function stepBy(inp, n) {
  const st = parseFloat(inp.step); const step = isFinite(st) && st > 0 ? st : 1;
  const v = parseFloat(inp.value) || 0;
  let nv = +(v + n * step).toFixed(6);
  if (inp.min !== '' && nv < +inp.min) nv = +inp.min;
  if (inp.max !== '' && nv > +inp.max) nv = +inp.max;
  inp.value = nv;
  inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
}
/** apply to everything rendered later as well */
export function watchNumbers() {
  enhanceNumbers(document);
  new MutationObserver(list => { for (const m of list) m.addedNodes.forEach(n => n.nodeType === 1 && enhanceNumbers(n)); })
    .observe(document.body, { childList: true, subtree: true });
}
