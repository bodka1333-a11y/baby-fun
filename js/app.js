/* ============================================================
   app.js – stav hry, vykreslení postavičky, šuplík se záložkami,
   přetahování (Pointer Events), ťuknutí, zvuk, třpytky, foto.
   ============================================================ */
(() => {
  'use strict';
  const BF = window.BF;
  const $ = (s, r = document) => r.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';

  const SKINS = ['#ffe3d0', '#f6c9a6', '#d9a077', '#9a6a46'];
  const EYES = ['#6a4fc4', '#3f8fd6', '#3f9a5a', '#8a5a2f'];
  const HAIR_COLORS = ['#5b3a22', '#7a4a2a', '#a85a2b', '#c98a4b', '#e8c26a', '#1f1b24', '#c4162f', '#ff7fb5', '#8e4fd8', '#2f4fd6', '#d9722b', '#8a8f9c'];
  const HAIRC = { girl: HAIR_COLORS, boy: HAIR_COLORS };
  const byId = Object.fromEntries(BF.ITEMS.map((i) => [i.id, i]));

  const state = {
    gender: 'girl', skin: SKINS[0], eye: EYES[0],
    hair: { girl: { style: 'long', color: HAIRC.girl[0] }, boy: { style: 'quiff', color: HAIRC.boy[0] } },
    eq: { girl: {}, boy: {} },
    col: {},            // id -> index barvy
    tab: 'tops', sel: null, scene: 'pink', sound: true,
  };

  const doll = $('#doll'), hint = $('#hint'), gBack = $('#L-back'), gBody = $('#L-body'), gTat = $('#L-tat'), gShoes = $('#L-shoes'),
    gBottom = $('#L-bottom'), gTop = $('#L-top'), gHead = $('#L-head'), gAcc = $('#L-acc'), gAccH = $('#L-acch');

  /* ---------- chibi proporce: hlava větší, tělo svisle stlačené ---------- */
  const HS = 1.55, HP = [100, 84], K = 0.72, BP = 88;
  $('#G-hback').setAttribute('transform', `translate(${HP[0] * (1 - HS)} ${HP[1] * (1 - HS)}) scale(${HS})`);
  $('#G-head').setAttribute('transform', $('#G-hback').getAttribute('transform'));
  $('#G-ahead').setAttribute('transform', $('#G-hback').getAttribute('transform'));
  $('#G-body').setAttribute('transform', `translate(0 ${BP * (1 - K)}) scale(1 ${K})`);
  $('#G-abody').setAttribute('transform', $('#G-body').getAttribute('transform'));
  const HEAD_SLOTS = ['glasses', 'hat', 'hairacc'];
  const isHeadItem = (it) => HEAD_SLOTS.includes(it.slot) || !!it.head;
  const mapPt = (it, x, y) => (isHeadItem(it) ? [HP[0] + (x - HP[0]) * HS, HP[1] + (y - HP[1]) * HS] : [x, BP + (y - BP) * K]);
  const svgBox = (it) => { // obdélník kusu v souřadnicích SVG (po chibi transformaci)
    const b = boxCache[it.id + state.skin], p0 = mapPt(it, b[0], b[1]), p1 = mapPt(it, b[0] + b[2], b[1] + b[3]);
    return [p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]];
  };

  /* ---------- zvuk (Web Audio, žádné soubory) ---------- */
  let ac = null;
  function beep(freqs, vol = 0.1) {
    if (!state.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime;
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), s = t + i * 0.07;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.17);
        o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + 0.2);
      });
    } catch (e) { /* zvuk není kritický */ }
  }

  /* ---------- barvy a ikonky ---------- */
  const colorOf = (it) => it.pal[state.col[it.id] || 0];
  const G = () => BF.GEO[state.gender];

  // přesný obdélník kresby (bbox) každého kusu pro aktuální pohlaví – ikonky i cíl zacvaknutí
  const boxCache = {};
  function ensureBoxes() {
    const g = state.gender;
    BF.skinNow = state.skin;
    const probe = document.createElementNS(NS, 'svg');
    probe.setAttribute('width', '10'); probe.setAttribute('height', '10'); probe.setAttribute('viewBox', '0 0 200 400');
    probe.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';
    document.body.appendChild(probe);
    for (const it of BF.ITEMS) {
      if (it.gender !== g || boxCache[it.id + state.skin]) continue;
      probe.innerHTML = `<g>${it.draw(it.pal[0], BF.GEO[g], 'probe')}</g>`;
      const b = probe.firstChild.getBBox();
      const pad = 3;
      boxCache[it.id + state.skin] = [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2];
    }
    probe.remove();
  }
  const boxOf = (it) => boxCache[it.id + state.skin];
  const iconSvg = (it, c = colorOf(it), plain = false) => {
    const b = boxOf(it);
    return `<svg viewBox="${b.map((n) => Math.round(n * 10) / 10).join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${(!plain && it.icon ? it.icon : it.draw)(c, BF.GEO[it.gender], 'ic-' + it.id)}</svg>`;
  };

  /* ---------- vykreslení postavičky (pevné pořadí vrstev) ---------- */
  function render(popId) {
    const g = state.gender, geo = G(), eq = state.eq[g], hs = state.hair[g];
    BF.skinNow = state.skin;
    const style = BF.HAIR[g].find((h) => h.id === hs.style) || BF.HAIR[g][0];
    const dressOn = !!eq.dress;
    const layer = (ids) => ids.map((id) => byId[id]).filter(Boolean)
      .sort((a, b) => BF.SLOT_Z[a.slot] - BF.SLOT_Z[b.slot])
      .map((it) => `<g class="lyr" data-id="${it.id}">${it.draw(colorOf(it), geo, 'ly-' + it.id)}</g>`).join('');
    const pick = (slots) => slots.map((s) => eq[s]).filter(Boolean);
    gBack.innerHTML = style.back(hs.color);                                   // vlasy vzadu
    gBody.innerHTML = BF.body(g, state.skin);                                 // 1) tělo + sportovní set
    const scars = Object.keys(eq).filter((k) => k.startsWith('scar-')).map((k) => byId[eq[k]]).filter(Boolean);
    gTat.innerHTML = scars.map((t) => `<g class="lyr" data-id="${t.id}">${t.body(colorOf(t), geo, 'tb-' + t.id)}</g>`).join('');  // 1b) šrámy (na kůži, pod oblečením)
    gShoes.innerHTML = layer(pick(['shoes']));                                // 2) boty
    gBottom.innerHTML = dressOn ? '' : layer(pick(['bottom']));               // 3) spodní díl
    gTop.innerHTML = layer(pick(dressOn ? ['dress', 'outer'] : ['top', 'outer'])); // 4) vršek / šaty
    gHead.innerHTML = BF.head(g, state.skin, state.eye, hs.color) + scars.filter((t) => t.face).map((t) => `<g class="lyr" data-id="${t.id}">${t.face(colorOf(t), geo, 'tf-' + t.id)}</g>`).join('') + style.front(hs.color); // 5) hlava + vlasy
    gAcc.innerHTML = layer(pick(['necklace', 'bag', 'watch', 'hand']));       // 6) doplňky (tělo)
    gAccH.innerHTML = layer(pick(['glasses', 'hairacc', 'hat']));               //    doplňky (hlava)
    if (popId) {
      const n = doll.querySelector(`.lyr[data-id="${popId}"]`);
      if (n) n.classList.add('pop');
    }
  }

  /* ---------- oblékání ---------- */
  const isEq = (it) => state.eq[it.gender][it.slot] === it.id;
  function equip(it, pop = true) {
    const eq = state.eq[it.gender];
    if (it.slot === 'top' || it.slot === 'bottom') delete eq.dress;
    eq[it.slot] = it.id;
    state.sel = it.id;
    render(pop ? it.id : null);
    if (pop) { bounce(); sparkle(); beep([660, 880]); }
  }
  function unequip(it, sound = true) {
    delete state.eq[it.gender][it.slot];
    render();
    if (sound) beep([520, 390]);
  }

  function bounce() {
    doll.classList.remove('bounce'); void doll.getBoundingClientRect(); doll.classList.add('bounce');
  }
  function sparkle() {
    const fx = $('#fx'), r = doll.getBoundingClientRect(), s = fx.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('i');
      el.className = 'sp';
      const a = Math.random() * Math.PI * 2, rad = 0.25 + Math.random() * 0.35;
      el.style.left = (r.left - s.left + r.width / 2 + Math.cos(a) * r.width * rad * 1.1) + 'px';
      el.style.top = (r.top - s.top + r.height / 2 + Math.sin(a) * r.height * rad * 0.9) + 'px';
      el.style.setProperty('--s', (0.6 + Math.random() * 0.9).toFixed(2));
      el.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
      el.style.color = ['#ffd35c', '#ff8fb8', '#9ad7ff', '#fff', '#c9a6ff'][i % 5];
      fx.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  }

  /* ---------- geometrie obrazovka <-> postavička ---------- */
  const rectOf = (it) => {
    const m = doll.getScreenCTM(), b = svgBox(it);
    return { left: m.e + m.a * b[0], top: m.f + m.d * b[1], width: m.a * b[2], height: m.d * b[3] };
  };
  const toSvg = (x, y) => { const p = doll.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(doll.getScreenCTM().inverse()); };
  // velkorysá tolerance v souřadnicích SVG: uvnitř obdélníku kusu (+okraj) nebo blízko středu
  function isNear(it, x, y) {
    const p = toSvg(x, y), b = svgBox(it), cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, m = 24;
    return (p.x > b[0] - m && p.x < b[0] + b[2] + m && p.y > b[1] - m && p.y < b[1] + b[3] + m) || Math.hypot(p.x - cx, p.y - cy) <= 70;
  }
  // skutečný obdélník obsahu ikonky v buňce (meet) – aby létající kus nepodskočil
  function cellRect(cell) {
    const sv = cell.querySelector('svg'), r = sv.getBoundingClientRect(), vb = sv.viewBox.baseVal;
    const sc = Math.min(r.width / vb.width, r.height / vb.height), w = vb.width * sc, h = vb.height * sc;
    return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
  }

  /* ---------- přetahování + ťuknutí (Pointer Events) ---------- */
  let drag = null, track = null;

  function beginTrack(e, it, source, cell) {
    if (drag || track) return;
    track = { it, source, cell, id: e.pointerId, x0: e.clientX, y0: e.clientY, type: e.pointerType };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }
  function endTrack() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    track = null;
  }
  function startDrag(e) {
    const { it, source, cell } = track;
    let rect;
    if (source === 'doll') { rect = rectOf(it); unequip(it, false); }
    else { rect = cellRect(cell); cell.classList.add('dragging'); }
    const fly = document.createElement('div');
    fly.className = 'fly';
    fly.innerHTML = iconSvg(it, colorOf(it), true).replace('preserveAspectRatio="xMidYMid meet"', 'preserveAspectRatio="none"');
    fly.style.width = rect.width + 'px'; fly.style.height = rect.height + 'px';
    document.body.appendChild(fly);
    const b = svgBox(it);
    hint.setAttribute('cx', b[0] + b[2] / 2); hint.setAttribute('cy', b[1] + b[3] / 2);
    hint.classList.add('show');
    drag = { it, source, cell, fly, w: rect.width, h: rect.height };
    state.sel = it.id;
    moveFly(e.clientX, e.clientY);
  }
  function moveFly(x, y) { drag.fly.style.left = x - drag.w / 2 + 'px'; drag.fly.style.top = y - drag.h / 2 + 'px'; }
  function onMove(e) {
    if (!track || e.pointerId !== track.id) return;
    if (!drag) {
      const dx = e.clientX - track.x0, dy = e.clientY - track.y0;
      if (Math.hypot(dx, dy) < 8) return;
      // dotyk: vodorovné tažení po šuplíku = posun seznamu, ne přetažení
      if (track.type === 'touch' && track.source === 'drawer' && Math.abs(dx) > Math.abs(dy) * 1.1) { endTrack(); return; }
      startDrag(e);
    }
    e.preventDefault();
    moveFly(e.clientX, e.clientY);
    hint.classList.toggle('near', isNear(drag.it, e.clientX, e.clientY));
  }
  function onCancel(e) {
    if (!track || e.pointerId !== track.id) return;
    if (drag) finishDrop(false, e); else endTrack();
  }
  function onUp(e) {
    if (!track || e.pointerId !== track.id) return;
    if (drag) { finishDrop(isNear(drag.it, e.clientX, e.clientY), e); return; }
    // ťuknutí = obléknout / svléknout
    const { it, source } = track; endTrack();
    if (source === 'doll') { selectFromDoll(it); return; }   // ťuknutí na postavičce kus jen vybere v šatníku
    if (isEq(it)) unequip(it); else equip(it);
    refreshDrawer(false);
  }
  function finishDrop(ok, e) {
    const d = drag; drag = null; endTrack();
    hint.classList.remove('show', 'near');
    const target = ok ? rectOf(d.it) : (() => {
      const c = $(`.cell[data-id="${d.it.id}"]`);
      return c ? cellRect(c) : { left: e.clientX - 4, top: e.clientY + 40, width: 8, height: 8 };
    })();
    d.fly.classList.add(ok ? 'snap' : 'back');
    if (!ok && !$(`.cell[data-id="${d.it.id}"]`)) d.fly.style.opacity = '0';
    requestAnimationFrame(() => {
      d.fly.style.left = target.left + 'px'; d.fly.style.top = target.top + 'px';
      d.fly.style.width = target.width + 'px'; d.fly.style.height = target.height + 'px';
    });
    setTimeout(() => {
      if (ok) equip(d.it); else if (d.source === 'drawer') beep([440]);
      d.fly.remove();
      refreshDrawer(false);
    }, ok ? 250 : 290);
  }

  doll.addEventListener('pointerdown', (e) => {
    const l = e.target.closest('.lyr');
    if (!l || e.button > 0) return;
    e.preventDefault();
    beginTrack(e, byId[l.dataset.id], 'doll', null);
  });

  /* ---------- šuplík: záložky, ikonky, barvy, vzhled, pozadí ---------- */
  const tabsEl = $('#tabs'), panel = $('#panel'), swEl = $('#swatches');

  /* ---------- hláška (toast) ---------- */
  let toastTimer = null;
  function toast(msg, ms = 2600) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }
  // ťuknutí na kus přímo na postavičce: otevře jeho záložku a vybere ho (nesvlékne)
  let tapHintShown = false;
  function selectFromDoll(it) {
    const t = BF.TABS.find((x) => x.slots && x.slots.includes(it.slot));
    state.sel = it.id; if (t) state.tab = t.id;
    buildTabs(); refreshDrawer(true);
    const tab = $(`.tab[data-tab="${state.tab}"]`); tab && tab.scrollIntoView({ inline: 'center', block: 'nearest' });
    const cell = $(`.cell[data-id="${it.id}"]`);
    if (cell) panel.scrollLeft += cell.getBoundingClientRect().left - panel.getBoundingClientRect().left - (panel.clientWidth - cell.offsetWidth) / 2;
    beep([600]); fadeAll();
    if (!tapHintShown) { tapHintShown = true; toast('Svléknout: přetáhni kus pryč z postavičky, nebo klepni na ✕ u barev.', 3800); }
  }

  /* ---------- jemný náznak posunu (fade na okrajích přetékajících řádků) ---------- */
  const FADE_SEL = '.tabs, .panel, .swlist, .lopts:not(.fixed)';
  function fadeUpdate(el) {
    if (!el || !el.matches || !el.matches(FADE_SEL)) return;
    const w = el.parentElement; if (!w || !w.classList.contains('fw')) return;
    w.classList.toggle('fade-r', el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    w.classList.toggle('fade-l', el.scrollLeft > 2);
  }
  const fadeAll = () => requestAnimationFrame(() => document.querySelectorAll(FADE_SEL).forEach(fadeUpdate));
  document.addEventListener('scroll', (e) => fadeUpdate(e.target), true);
  window.addEventListener('resize', fadeAll);


  function visibleTabs() { return BF.TABS.filter((t) => !t.only || t.only === state.gender); }

  function buildTabs() {
    const tabs = visibleTabs();
    if (!tabs.some((t) => t.id === state.tab)) state.tab = tabs[0].id;
    tabsEl.innerHTML = tabs.map((t) => `<button class="tab" data-tab="${t.id}" aria-pressed="${t.id === state.tab}">${t.name}</button>`).join('');
    fadeAll();
  }
  tabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (!b) return;
    state.tab = b.dataset.tab; beep([600]);
    buildTabs(); refreshDrawer(true);
    b.scrollIntoView && $(`.tab[data-tab="${state.tab}"]`).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  });

  const tabItems = () => {
    const t = BF.TABS.find((x) => x.id === state.tab);
    return t && t.slots ? BF.ITEMS.filter((i) => i.gender === state.gender && t.slots.includes(i.slot)) : [];
  };

  function refreshDrawer(resetScroll) {
    const t = BF.TABS.find((x) => x.id === state.tab);
    const keep = panel.scrollLeft;
    swEl.innerHTML = '';
    swEl.hidden = false;
    if (t.id === 'look') { buildLook(); swEl.hidden = true; }
    else if (t.id === 'bg') { buildBg(); swEl.hidden = true; }
    else { buildGrid(); buildSwatches(); }
    panel.scrollLeft = resetScroll ? 0 : keep;
    fadeAll();
  }

  function buildGrid() {
    const items = tabItems();
    panel.className = 'panel grid';
    let quick = '';
    if (state.tab === 'scars') {
      const n = items.filter(isEq).length;
      quick = `<div class="cell act${n === items.length ? ' used on' : ''}" data-act="all" role="button" aria-pressed="${n === items.length}">Vše</div>` +
        `<div class="cell act${n === 0 ? ' dis' : ''}" data-act="none" role="button" aria-pressed="false" aria-disabled="${n === 0}">Sundat<br>vše</div>`;
    }
    const hiddenUnder = (it) => !!state.eq[it.gender].dress && (it.slot === 'top' || it.slot === 'bottom');
    panel.innerHTML = quick + items.map((it) =>
      `<div class="cell${isEq(it) && !hiddenUnder(it) ? ' used' : ''}${isEq(it) && hiddenUnder(it) ? ' under' : ''}${state.sel === it.id ? ' sel' : ''}" data-id="${it.id}" role="button" aria-pressed="${isEq(it)}" aria-label="${it.name}${isEq(it) && hiddenUnder(it) ? ' (schováno pod šaty)' : ''}" title="${it.name}">${iconSvg(it)}</div>`).join('');
  }
  panel.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.cell'); if (!c || !panel.classList.contains('grid') || c.dataset.act) return;
    beginTrack(e, byId[c.dataset.id], 'drawer', c);
  });

  function buildSwatches() {
    const items = tabItems();
    let it = byId[state.sel];
    if (!it || !items.includes(it)) it = items.find(isEq) || items[0];
    if (!it) return;
    swEl.dataset.id = it.id;
    swEl.innerHTML = `<span class="swname" title="${it.name}">${it.name}</span><div class="fw" style="flex:1;min-width:0"><div class="swlist">` + it.pal.map((c, i) =>
      `<button class="swatch${(state.col[it.id] || 0) === i ? ' on' : ''}" data-i="${i}" style="--c:${c}" aria-label="Barva ${i + 1}"></button>`).join('') + '</div><i class="edge l"></i><i class="edge r"></i></div>' +
      (isEq(it) ? `<button class="swoff" aria-label="Svléknout: ${it.name}" title="Svléknout">✕</button>` : '');
  }
  swEl.addEventListener('click', (e) => {
    const off = e.target.closest('.swoff');
    if (off) { const x = byId[swEl.dataset.id]; if (x && isEq(x)) { unequip(x); refreshDrawer(false); } return; }
    const b = e.target.closest('.swatch'); if (!b) return;
    const it = byId[swEl.dataset.id];
    state.col[it.id] = +b.dataset.i;
    if (state.tab === 'scars') tabItems().filter(isEq).forEach((x) => { state.col[x.id] = +b.dataset.i; });   // šrámy: přebarví všechny zapnuté
    state.sel = it.id;
    if (!isEq(it)) { equip(it); } else { render(); beep([740]); sparkle(); }
    refreshDrawer(false);
  });

  const swRow = (title, key, list, cur) => `<div class="lrow"><span class="ltitle">${title}</span><div class="fw"><div class="lopts">${list.map((c, i) =>
    `<button class="dot${c === cur ? ' on' : ''}" data-k="${key}" data-v="${c}" style="--c:${c}" aria-label="${title} ${i + 1}"></button>`).join('')}</div><i class="edge l"></i><i class="edge r"></i></div></div>`;
  function buildLook() {
    const g = state.gender, hs = state.hair[g];
    panel.className = 'panel look';
    const grp = (title, key, list, cur) => `<span class="ltitle">${title}</span><div class="lopts fixed">${list.map((c, i) =>
      `<button class="dot${c === cur ? ' on' : ''}" data-k="${key}" data-v="${c}" style="--c:${c}" aria-label="${title} ${i + 1}"></button>`).join('')}</div>`;
    panel.innerHTML = `<div class="lrow dual">${grp('Pleť', 'skin', SKINS, state.skin)}${grp('Oči', 'eye', EYES, state.eye)}</div>` +
      `<div class="lrow"><span class="ltitle">Účes</span><div class="fw"><div class="lopts">${BF.HAIR[g].map((h) => `<button class="chip${h.id === hs.style ? ' on' : ''}" data-k="style" data-v="${h.id}">${h.name}</button>`).join('')}</div><i class="edge l"></i><i class="edge r"></i></div></div>` +
      swRow('Vlasy', 'hcolor', HAIRC[g], hs.color);
  }
  panel.addEventListener('click', (e) => {
    const act = e.target.closest('.cell.act');
    if (act) {
      const eq = state.eq[state.gender];
      tabItems().forEach((it) => { if (act.dataset.act === 'all') eq[it.slot] = it.id; else delete eq[it.slot]; });
      render(); beep(act.dataset.act === 'all' ? [660, 880] : [420]); if (act.dataset.act === 'all') sparkle();
      refreshDrawer(false); return;
    }
    const b = e.target.closest('[data-k]');
    if (b && panel.classList.contains('look')) {
      const k = b.dataset.k, v = b.dataset.v, hs = state.hair[state.gender];
      if (k === 'skin') { state.skin = v; ensureBoxes(); }
      else if (k === 'eye') state.eye = v;
      else if (k === 'style') {
        hs.style = v; hs.hinted = hs.hinted || {};
        const st = BF.HAIR[state.gender].find((h) => h.id === v);
        if (st && st.hint && !hs.userColor && !hs.hinted[v]) hs.color = st.hint;   // návrh barvy jen poprvé a jen když si barvu uživatel sám nevybral
        hs.hinted[v] = true;
      }
      else if (k === 'hcolor') { hs.color = v; hs.userColor = true; }
      render(); beep([700]);
      // jen přepnout aktivní stav – seznam se nepřekresluje, takže se nevrací scroll na začátek
      const hsN = state.hair[state.gender];
      const cur = { skin: state.skin, eye: state.eye, style: hsN.style, hcolor: hsN.color };
      panel.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', cur[x.dataset.k] === x.dataset.v));
      return;
    }
    const s = e.target.closest('.scene');
    if (s) { setScene(s.dataset.id); beep([600, 760]); buildBg(); }
  });

  function buildBg() {
    panel.className = 'panel scenes';
    panel.innerHTML = BF.SCENES.map((s) =>
      `<button class="scene${s.id === state.scene ? ' on' : ''}" data-id="${s.id}" aria-label="${s.name}"><svg viewBox="0 120 400 520" preserveAspectRatio="xMidYMid slice">${s.svg}</svg><span>${s.name}</span></button>`).join('');
  }
  function setScene(id) {
    state.scene = id;
    const s = BF.SCENES.find((x) => x.id === id);
    $('#bg').innerHTML = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">${s.svg}</svg>`;
  }

  /* ---------- horní lišta ---------- */
  function setGender(g) {
    if (drag) return;
    state.gender = g; state.sel = null;
    $('#seg').dataset.gender = g;
    $('#btn-boy').setAttribute('aria-pressed', String(g === 'boy'));
    $('#btn-girl').setAttribute('aria-pressed', String(g === 'girl'));
    ensureBoxes(); render(); buildTabs(); refreshDrawer(true); beep([g === 'girl' ? 784 : 587, 988]);
  }
  $('#btn-boy').addEventListener('click', () => state.gender !== 'boy' && setGender('boy'));
  $('#btn-girl').addEventListener('click', () => state.gender !== 'girl' && setGender('girl'));
  let resetArmed = null;
  $('#btn-reset').addEventListener('click', () => {
    const b = $('#btn-reset');
    if (!resetArmed) {          // 1. ťuknutí jen zbarví tlačítko a zeptá se
      b.classList.add('armed'); toast('Svléknout všechno? Klepni na ↻ ještě jednou.', 3000); beep([440]);
      resetArmed = setTimeout(() => { resetArmed = null; b.classList.remove('armed'); }, 3000);
      return;
    }
    clearTimeout(resetArmed); resetArmed = null; b.classList.remove('armed');
    state.eq[state.gender] = {}; render(); refreshDrawer(false); beep([500, 420, 340]); toast('Hotovo, postavička je svlečená.', 1800);
  });
  $('#btn-sound').addEventListener('click', () => {
    state.sound = !state.sound;
    $('#btn-sound').setAttribute('aria-pressed', String(state.sound));
    $('#btn-sound').classList.toggle('off', !state.sound);
    if (state.sound) beep([660, 880]);
  });

  /* ---------- foto: postavička + pozadí do PNG ---------- */
  function svgToImage(svg) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }));
      const img = new Image();
      img.onload = () => { res(img); URL.revokeObjectURL(url); };
      img.onerror = rej;
      img.src = url;
    });
  }
  async function photo() {
    const k = 2, st = $('#stage').getBoundingClientRect(), dr = doll.getBoundingClientRect();
    const cv = document.createElement('canvas');
    cv.width = Math.round(st.width * k); cv.height = Math.round(st.height * k);
    const ctx = cv.getContext('2d');
    const bg = $('#bg svg').cloneNode(true);
    const bgr = $('#bg').getBoundingClientRect(); bg.setAttribute('width', bgr.width * k); bg.setAttribute('height', bgr.height * k);
    ctx.drawImage(await svgToImage(bg), (bgr.left - st.left) * k, (bgr.top - st.top) * k);
    const d = doll.cloneNode(true);
    d.querySelector('#hint') && d.querySelector('#hint').remove();
    // stín pod postavou (CSS drop-shadow se do samostatného SVG nepřenese) – obalíme obsah SVG filtrem
    const wrap = document.createElementNS(NS, 'g'); wrap.setAttribute('filter', 'url(#photo-shadow)');
    while (d.firstChild) wrap.appendChild(d.firstChild);
    d.insertAdjacentHTML('beforeend', '<defs><filter id="photo-shadow" filterUnits="userSpaceOnUse" x="-60" y="-120" width="320" height="520"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#3c1e6e" flood-opacity=".16"/></filter></defs>');
    d.appendChild(wrap);
    d.removeAttribute('class');
    d.setAttribute('width', dr.width * k); d.setAttribute('height', dr.height * k);
    d.setAttribute('xmlns', NS);
    ctx.drawImage(await svgToImage(d), (dr.left - st.left) * k, (dr.top - st.top) * k);
    cv.toBlob((blob) => {
      if (!blob) { toast('Foto se nepodařilo uložit 😕 Zkus to prosím ještě jednou.', 3500); return; }
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'baby-fun-outfit.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
    const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    beep([880, 1175, 1568]);
  }
  $('#btn-photo').addEventListener('click', () => photo().catch(() => toast('Foto se nepodařilo uložit 😕 Zkus to prosím ještě jednou.', 3500)));

  /* ---------- výška aplikace = skutečná viditelná plocha (iOS Safari: skrývání/zobrazení lišty) ---------- */
  // position: fixed + inset: 0 na kořeni drží na iOS po změně lišty staré hit-boxy (kreslí se níž, než kam se dá ťuknout)
  function fitViewport() {
    const vv = window.visualViewport, h = Math.round(vv ? vv.height : window.innerHeight);
    document.documentElement.style.setProperty('--app-h', h + 'px');
    if (window.scrollX || window.scrollY || (vv && (vv.offsetTop || vv.offsetLeft))) window.scrollTo(0, 0);
    fadeAll();
  }
  fitViewport();
  ['resize', 'orientationchange', 'pageshow', 'focus'].forEach((t) => window.addEventListener(t, fitViewport));
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitViewport); visualViewport.addEventListener('scroll', fitViewport); }
  window.addEventListener('scroll', () => { if (window.scrollY || window.scrollX) window.scrollTo(0, 0); }, { passive: true });
  [150, 600, 1500].forEach((ms) => setTimeout(fitViewport, ms));   // lišta Safari se animuje i po načtení

  /* ---------- zákaz zoomu a kontextového menu ---------- */
  ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault()));
  document.addEventListener('touchmove', (e) => { if (!e.target.closest('#panel, #tabs, #swatches')) e.preventDefault(); }, { passive: false });

  /* ---------- start ---------- */
  setScene(state.scene);
  ensureBoxes(); render(); buildTabs(); refreshDrawer(true);
  window.__BF = { state, svgBox, iconSvg, equip, render, setGender, byId, boxOf, refreshDrawer }; // pro ladění
})();
