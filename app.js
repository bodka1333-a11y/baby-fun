(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TOLERANCE = 100; // poloměr "chytací" zóny v souřadnicích panenky (velkorysý)

  /* ---------- definice oblečení ----------
     box = [x, y, šířka, výška] v souřadnicích panenky (viewBox 200x340);
     stejná kresba slouží jako ikonka v šatníku i jako vrstva na panence. */
  const ITEMS = [
    { id: 'shirt', slot: 'top', side: 'left', box: [26, 142, 148, 96],
      svg: `<path d="M62 150 Q100 168 138 150 L172 196 L152 214 L140 196 L140 234 Q100 242 60 234 L60 196 L48 214 L28 196 Z" fill="#ffd35c" stroke="#e8b02f" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M100 190 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#fff"/>` },
    { id: 'pants', slot: 'bottom', side: 'left', box: [58, 218, 84, 88],
      svg: `<path d="M60 222 Q100 232 140 222 L142 250 L134 302 Q132 306 126 306 L108 306 Q104 306 103 300 L100 262 L97 300 Q96 306 92 306 L74 306 Q68 306 66 300 L58 250 Z" fill="#6fb6ff" stroke="#3f8fe0" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="60" y="222" width="80" height="12" rx="5" fill="#4b9dee"/>` },
    { id: 'skirt', slot: 'bottom', side: 'left', box: [40, 216, 120, 66],
      svg: `<path d="M60 222 Q100 232 140 222 L158 276 Q130 288 100 278 Q70 288 42 276 Z" fill="#ff9ec4" stroke="#e8689d" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="60" y="220" width="80" height="11" rx="5" fill="#ff7bad"/>
            <circle cx="78" cy="256" r="4" fill="#fff"/><circle cx="104" cy="262" r="4" fill="#fff"/><circle cx="127" cy="254" r="4" fill="#fff"/>` },
    { id: 'dress', slot: 'dress', side: 'left', box: [30, 144, 140, 148],
      svg: `<path d="M64 150 Q100 166 136 150 L170 192 L152 208 L142 198 L164 286 Q100 300 36 286 L58 198 L48 208 L30 192 Z" fill="#c9a6ff" stroke="#9b72e0" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M58 218 Q100 232 142 218" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
            <circle cx="100" cy="184" r="6" fill="#fff"/><circle cx="100" cy="256" r="4" fill="#fff"/><circle cx="76" cy="262" r="4" fill="#fff"/><circle cx="124" cy="262" r="4" fill="#fff"/>` },
    { id: 'hat', slot: 'hat', side: 'right', box: [44, 2, 112, 68],
      svg: `<path d="M50 68 Q48 20 100 20 Q152 20 150 68 Q100 54 50 68 Z" fill="#ff8f8f" stroke="#e45f5f" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M50 68 Q100 54 150 68 L150 74 Q100 60 50 74 Z" fill="#fff"/>
            <path d="M66 30 Q70 40 66 52 M100 22 Q104 38 100 54 M134 30 Q130 40 134 52" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>
            <circle cx="100" cy="14" r="10" fill="#fff" stroke="#e8c8c8" stroke-width="2"/>` },
    { id: 'shoes', slot: 'shoes', side: 'right', box: [56, 296, 88, 32],
      svg: `<path d="M62 308 Q62 298 78 298 L92 298 Q100 308 100 318 L100 322 Q100 326 94 326 L68 326 Q60 326 62 318 Z" fill="#ff6f7f" stroke="#d84a5c" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M138 308 Q138 298 122 298 L108 298 Q100 308 100 318 L100 322 Q100 326 106 326 L132 326 Q140 326 138 318 Z" fill="#ff6f7f" stroke="#d84a5c" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="62" y="321" width="38" height="5" rx="2.5" fill="#fff"/><rect x="100" y="321" width="38" height="5" rx="2.5" fill="#fff"/>
            <circle cx="80" cy="306" r="3.5" fill="#fff"/><circle cx="120" cy="306" r="3.5" fill="#fff"/>` },
    { id: 'pacifier', slot: 'pacifier', side: 'right', box: [80, 94, 40, 42],
      svg: `<circle cx="100" cy="127" r="7" fill="none" stroke="#38b6c9" stroke-width="4"/>
            <ellipse cx="100" cy="112" rx="16" ry="10" fill="#7fe3f0" stroke="#38b6c9" stroke-width="2.5"/>
            <circle cx="100" cy="107" r="6" fill="#ffb3c7" stroke="#e8809f" stroke-width="2"/>` },
    { id: 'toy', slot: 'toy', side: 'right', box: [4, 198, 52, 66],
      svg: `<circle cx="18" cy="212" r="7" fill="#b9814f"/><circle cx="38" cy="212" r="7" fill="#b9814f"/>
            <ellipse cx="28" cy="246" rx="15" ry="16" fill="#c99560" stroke="#a06c3d" stroke-width="2"/>
            <circle cx="28" cy="224" r="14" fill="#c99560" stroke="#a06c3d" stroke-width="2"/>
            <ellipse cx="28" cy="229" rx="7" ry="5" fill="#f1d3ae"/>
            <circle cx="23" cy="221" r="2" fill="#3a2d3f"/><circle cx="33" cy="221" r="2" fill="#3a2d3f"/><circle cx="28" cy="227" r="2" fill="#3a2d3f"/>
            <path d="M24 241 l8 0 -4 7 z" fill="#ff7bad"/>` },
  ];

  // pořadí vrstev na panence (odspodu nahoru)
  const Z_ORDER = ['pants', 'skirt', 'shirt', 'dress', 'shoes', 'hat', 'pacifier', 'toy'];

  const $ = (s) => document.querySelector(s);
  const doll = $('#doll');
  const layersG = $('#layers');
  const hint = $('#hint');
  const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const equipped = new Set();
  const cells = {};
  const layers = {};

  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  const iconSvg = (item) => {
    const [x, y, w, h] = item.box;
    return `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${item.svg}</svg>`;
  };

  /* ---------- sestavení šatníku a vrstev ---------- */
  for (const item of ITEMS) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.id = item.id;
    cell.innerHTML = iconSvg(item);
    $(item.side === 'left' ? '#wardrobe-left' : '#wardrobe-right').appendChild(cell);
    cells[item.id] = cell;
    cell.addEventListener('pointerdown', (e) => {
      if (equipped.has(item.id) || drag) return;
      startDrag(e, item, cell.querySelector('svg').getBoundingClientRect(), cell);
    });
  }
  for (const id of Z_ORDER) {
    const g = svgEl('g', { class: 'layer', 'data-id': id });
    g.innerHTML = byId[id].svg;
    layersG.appendChild(g);
    layers[id] = g;
    g.addEventListener('pointerdown', (e) => {
      if (!equipped.has(id) || drag) return;
      const rect = itemScreenRect(byId[id]);
      unequip(id);
      startDrag(e, byId[id], rect, cells[id]);
    });
  }

  /* ---------- geometrie ---------- */
  function itemScreenRect(item) {
    const m = doll.getScreenCTM();
    const [x, y, w, h] = item.box;
    return { left: m.e + m.a * x, top: m.f + m.d * y, width: m.a * w, height: m.d * h };
  }
  function toDollPoint(cx, cy) {
    const p = doll.createSVGPoint();
    p.x = cx; p.y = cy;
    return p.matrixTransform(doll.getScreenCTM().inverse());
  }
  const center = (item) => ({ x: item.box[0] + item.box[2] / 2, y: item.box[1] + item.box[3] / 2 });
  function isNear(item, cx, cy) {
    const p = toDollPoint(cx, cy);
    const c = center(item);
    return Math.hypot(p.x - c.x, p.y - c.y) <= TOLERANCE;
  }

  /* ---------- oblékání ---------- */
  const CONFLICTS = {
    top: ['dress'], bottom: ['dress'], dress: ['top', 'bottom'],
  };
  function unequip(id) {
    equipped.delete(id);
    layers[id].classList.remove('on');
    cells[id].classList.remove('used');
  }
  function equip(item) {
    const clash = new Set(CONFLICTS[item.slot] || []);
    clash.add(item.slot);
    for (const id of [...equipped]) {
      if (id !== item.id && clash.has(byId[id].slot)) unequip(id);
    }
    equipped.add(item.id);
    layers[item.id].classList.add('on');
    cells[item.id].classList.add('used');
  }

  /* ---------- přetahování (Pointer Events) ---------- */
  let drag = null;

  function startDrag(e, item, rect, cell) {
    e.preventDefault();
    const fly = document.createElement('div');
    fly.className = 'fly';
    fly.innerHTML = iconSvg(item);
    fly.style.width = rect.width + 'px';
    fly.style.height = rect.height + 'px';
    document.body.appendChild(fly);

    const c = center(item);
    hint.setAttribute('cx', c.x);
    hint.setAttribute('cy', c.y);
    hint.classList.add('show');
    cell.classList.add('dragging');

    drag = { item, fly, cell, id: e.pointerId, w: rect.width, h: rect.height, near: false };
    moveFly(e.clientX, e.clientY);
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function moveFly(x, y) {
    drag.fly.style.left = x - drag.w / 2 + 'px';
    drag.fly.style.top = y - drag.h / 2 + 'px';
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    moveFly(e.clientX, e.clientY);
    drag.near = isNear(drag.item, e.clientX, e.clientY);
    hint.classList.toggle('near', drag.near);
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    const d = drag;
    drag = null;
    hint.classList.remove('show', 'near');

    const ok = e.type === 'pointerup' && isNear(d.item, e.clientX, e.clientY);
    const target = ok ? itemScreenRect(d.item) : d.cell.querySelector('svg').getBoundingClientRect();
    d.fly.classList.add(ok ? 'snap' : 'back');
    // další snímek, ať se spustí přechod
    requestAnimationFrame(() => {
      d.fly.style.left = target.left + 'px';
      d.fly.style.top = target.top + 'px';
      d.fly.style.width = target.width + 'px';
      d.fly.style.height = target.height + 'px';
    });
    setTimeout(() => {
      if (ok) equip(d.item);
      d.cell.classList.remove('dragging');
      d.fly.remove();
    }, ok ? 250 : 290);
  }

  /* ---------- horní lišta ---------- */
  function setGender(girl) {
    $('#hair-boy').style.display = girl ? 'none' : '';
    $('#hair-girl').style.display = girl ? '' : 'none';
    $('#btn-boy').setAttribute('aria-pressed', String(!girl));
    $('#btn-girl').setAttribute('aria-pressed', String(girl));
  }
  $('#btn-boy').addEventListener('click', () => setGender(false));
  $('#btn-girl').addEventListener('click', () => setGender(true));
  $('#btn-reset').addEventListener('click', () => [...equipped].forEach(unequip));

  /* ---------- zákaz zoomu a kontextového menu ---------- */
  ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick'].forEach((t) =>
    document.addEventListener(t, (e) => e.preventDefault()));
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
})();
