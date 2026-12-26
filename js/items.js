/* ============================================================
   items.js – šatník: každý kus je generátor SVG závislý na geometrii
   postavy (BF.GEO), takže vždy sedí na ramena / pas / nohy / hlavu.
   draw(c, G, uid) -> SVG řetězec v souřadnicích postavy (200x400).
   ============================================================ */
(() => {
  'use strict';
  const BF = window.BF, S = BF.mix, curve = BF.curve;
  const f1 = (n) => Math.round(n * 10) / 10;

  /* ---------- drobné tvary ---------- */
  const HEART = 'M0 6 C-10 -2 -6 -9 0 -4 C6 -9 10 -2 0 6Z';
  const STAR = 'M0 -8 L2.4 -2.6 8 -2.2 3.8 1.6 5 7 0 4.2 -5 7 -3.8 1.6 -8 -2.2 -2.4 -2.6Z';
  const heart = (x, y, s, fill, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="${HEART}" fill="${fill}"/>`;
  const star = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="${STAR}" fill="${fill}"/>`;
  const clip = (id, d, inner) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const acc = (c) => (lum(c) > 0.62 ? '#4a3a6a' : '#ffffff');

  /* ---------- sdílené stavební kameny ---------- */
  // tělo vršku s rukávy zvlášť: o = {yN, yHem, e, flare, v, nw}
  function topBody(G, o) {
    const e = o.e || 0, nk = G.nk, yH = o.yHem, yN = o.yN, fl = o.flare || 0, nb = nk + (o.nw || 4);
    const sd = (y) => G.sx(y) + e + fl * Math.max(0, (y - 150) / (yH - 150));
    const ys = []; for (let y = 110; y < yH; y += 10) ys.push(y); ys.push(yH);
    const Lp = ys.map((y) => [100 - sd(y), y]), Rp = ys.map((y) => [100 + sd(y), y]);
    let d = `M${100 - nb} 91 L${100 - G.sw + 2} 101 ` + curve(Lp, false, 'L');
    d += ` Q100 ${yH + (o.hemCurve == null ? 3 : o.hemCurve)} ${f1(Rp[Rp.length - 1][0])} ${yH} ` + curve(Rp.slice().reverse(), false, 'L');
    d += ` L${100 + G.sw - 2} 101 L${100 + nb} 91`;
    d += o.v ? ` L100 ${yN}L${100 - nb} 91Z` : ` Q${100 + nb} ${yN} 100 ${yN} Q${100 - nb} ${yN} ${100 - nb} 91Z`;
    return d;
  }
  const neckline = (G, yN, nw, color, w, v) => {
    const nb = G.nk + nw;
    return v
      ? `<path d="M${100 - nb} 91 L100 ${yN} L${100 + nb} 91" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M${100 - nb} 91 Q${100 - nb} ${yN} 100 ${yN} Q${100 + nb} ${yN} ${100 + nb} 91" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  };
  const sleeves = (G, c, f, e = 4) => [-1, 1].map((d) => {
    const p = BF.armPt(G, d, 0);
    return `<path d="${BF.armSeg(G, d, 0, f)}" stroke="${c}" stroke-width="${G.aw + e}" fill="none"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${(G.aw + e) / 2}" fill="${c}"/>`;
  }).join('');
  const cuffs = (G, c, t0, t1, e) => [-1, 1].map((d) => `<path d="${BF.armSeg(G, d, t0, t1)}" stroke="${c}" stroke-width="${G.aw + e}" fill="none"/>`).join('');
  const sleeveShade = (G, f, e) => [-1, 1].map((d) => (d > 0 ? `<path d="${BF.armSeg(G, d, 0.05, f)}" stroke="#000" stroke-width="${(G.aw + e) * 0.4}" opacity=".09" fill="none"/>` : '')).join('');
  const shade = (G, y0, y1, e, op = 0.085) => {
    const ys = []; for (let y = y0; y < y1; y += 10) ys.push(y); ys.push(y1);
    const out = ys.map((y) => [100 + G.sx(y) + e, y]), inn = ys.map((y) => [100 + (G.sx(y) + e) * 0.42, y]).reverse();
    return `<path d="${curve(out, false, 'M')} ${curve(inn, false, 'L')}Z" fill="#000" opacity="${op}"/>`;
  };
  const stitchLine = (d, col = '#fff', w = 1.2) => `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-dasharray="3 2.4" fill="none" opacity=".75"/>`;

  // sukně / spodek šatů: yW pas, yH lem, hemW polovina šířky lemu
  function skirtShape(G, o) {
    const wl = G.sx(o.yW) + (o.e == null ? 1.6 : o.e), hip = G.sx(192) + (o.hipE == null ? 3 : o.hipE);
    const mid = hip + (o.hemW - hip) * 0.45;
    const Lp = [[100 - wl, o.yW], [100 - (G.sx(176) + 2.4), 176], [100 - hip, 192], [100 - mid, (192 + o.yH) / 2 + 2], [100 - o.hemW, o.yH]];
    const Rp = Lp.map(([x, y]) => [200 - x, y]).reverse();
    const w = o.wave == null ? 3 : o.wave;
    const hem = [[100 - o.hemW, o.yH], [100 - o.hemW * 0.5, o.yH + w], [100, o.yH], [100 + o.hemW * 0.5, o.yH + w], [100 + o.hemW, o.yH]];
    return curve(Lp, false, 'M') + ' ' + curve(hem, false, 'L') + ' ' + curve(Rp, false, 'L') + 'Z';
  }
  const pleats = (G, o, n, op = 0.11) => {
    const wl = G.sx(o.yW) + (o.e == null ? 1.6 : o.e);
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      const xt = (t) => 100 - wl + 2 * wl * t, xb = (t) => 100 - o.hemW + 2 * o.hemW * t;
      s += `<path d="M${f1(xt(a))} ${o.yW + 6} L${f1(xt(b))} ${o.yW + 6} L${f1(xb(b))} ${o.yH} L${f1(xb(a))} ${o.yH}Z" fill="${i % 2 ? '#000' : '#fff'}" opacity="${op}"/>`;
    }
    return s;
  };

  /* ---------- registr položek ---------- */
  const ITEMS = [];
  const reg = (genders, def) => {
    for (const g of genders) {
      const pal = Array.isArray(def.pal) ? def.pal : def.pal[g];
      const name = typeof def.name === 'object' ? def.name[g] : def.name;
      ITEMS.push(Object.assign({}, def, { id: `${g[0]}-${def.key}`, gender: g, pal, name }));
    }
  };

  /* ======================= VRŠKY ======================= */
  reg(['girl'], { key: 'crop', slot: 'top', name: 'Crop top', pal: ['#ff8fb8', '#ffd35c', '#8fd3ff', '#c9a6ff', '#ffffff'],
    draw: (c, G, u) => {
      const dk = S(c, -0.2), ac = acc(c);
      const d = topBody(G, { yN: 112, yHem: 150, e: 1.4, nw: 5 });
      return sleeves(G, c, 0.2, 3.5) + `<path d="${d}" fill="${c}"/>` + shade(G, 112, 150, 1.4) +
        `<path d="${BF.band(G, 144, 150, 1.4)}" fill="${dk}"/>` + neckline(G, 112, 5, dk, 2.6) +
        `<path d="M100 114 L100 144 M93 118 Q97 130 94 142 M107 118 Q103 130 106 142" stroke="${dk}" stroke-width="1.2" fill="none" opacity=".45"/>` +
        heart(100, 128, 0.85, ac, 0) + stitchLine(`M${100 - G.sx(146)} 141 L${100 + G.sx(146)} 141`, ac, 1);
    } });

  reg(['girl', 'boy'], { key: 'tee', slot: 'top', name: { girl: 'Tričko', boy: 'Tričko s potiskem' },
    pal: { girl: ['#ffffff', '#ff8fb8', '#7fd6c9', '#ffd35c', '#a9a3ff'], boy: ['#3fa0e0', '#ff7a5c', '#34495e', '#f4f4f4', '#6bcf7f'] },
    draw: (c, G, u, custom) => {
      const g = G.head === 'g', dk = S(c, -0.18), ac = acc(c);
      const yH = g ? 188 : 192, e = g ? 1.6 : 2.4;
      const d = topBody(G, { yN: 104, yHem: yH, e, nw: 4 });
      const pr = custom ? custom(G, c) : g
        ? heart(100, 150, 2.4, '#ff6fa3') + heart(100, 150, 1.6, '#ff9cc2') + star(113, 136, 0.7, '#ffd35c') + star(86, 160, 0.55, '#ffd35c')
        : `<circle cx="100" cy="150" r="17" fill="#ffd35c"/><path d="M82 156 Q91 148 100 156 Q109 164 118 156 L118 164 Q109 172 100 164 Q91 156 82 164Z" fill="#2f86d0"/><path d="M82 163 Q91 155 100 163 Q109 171 118 163" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>`;
      return sleeves(G, c, 0.36, 5) + `<path d="${d}" fill="${c}"/>` + sleeveShade(G, 0.36, 5) + shade(G, 112, yH, e) +
        cuffs(G, dk, 0.31, 0.36, 5.4) + neckline(G, 104, 4, dk, 3) + `<path d="${BF.band(G, yH - 3, yH, e)}" fill="${dk}" opacity=".5"/>` +
        pr + stitchLine(`M${100 - G.sx(yH - 6) - e + 2} ${yH - 6} Q100 ${yH - 2} ${100 + G.sx(yH - 6) + e - 2} ${yH - 6}`, ac, 1) +
        `<path d="M${100 - G.sx(128) - 2} 128 Q${100 - G.sx(160)} 160 ${100 - G.sx(188)} ${yH - 4}" stroke="#000" stroke-width="1.4" opacity=".08" fill="none"/>`;
    } });

  reg(['girl', 'boy'], { key: 'hoodie', slot: 'top', name: 'Mikina s kapucí',
    pal: { girl: ['#c9a6ff', '#ff8fb8', '#7fd6c9', '#ffd35c', '#9ab8ff'], boy: ['#5a6ee0', '#2f3a52', '#e0584f', '#7bc47f', '#9aa4b8'] },
    draw: (c, G, u) => {
      const dk = S(c, -0.2), ac = '#fff', g = G.head === 'g';
      const body = topBody(G, { yN: 108, yHem: 192, e: 3.2, flare: 1.4, nw: 6 });
      const hood = `<path d="M${100 - G.nk - 17} 102 Q${100 - G.nk - 21} 74 100 74 Q${100 + G.nk + 21} 74 ${100 + G.nk + 17} 102 Q100 128 ${100 - G.nk - 17} 102Z" fill="${dk}"/>`;
      return hood + sleeves(G, c, 0.97, 6) + sleeveShade(G, 0.97, 6) + cuffs(G, dk, 0.88, 0.97, 6.6) +
        `<path d="${body}" fill="${c}"/>` + shade(G, 112, 192, 3.2) + `<path d="${BF.band(G, 185, 193, 3.6)}" fill="${dk}"/>` +
        neckline(G, 108, 6, dk, 5.5) +
        `<path d="M${100 - 4.5} 110 Q${100 - 7} 124 ${100 - 6} 140 M${100 + 4.5} 110 Q${100 + 7} 124 ${100 + 6} 140" stroke="${ac}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${100 - 6}" cy="142" r="2.4" fill="${ac}"/><circle cx="${100 + 6}" cy="142" r="2.4" fill="${ac}"/>` +
        `<path d="M${100 - 23} 156 L${100 + 23} 156 L${100 + 27} 180 Q100 188 ${100 - 27} 180Z" fill="${S(c, -0.07)}"/>` +
        `<path d="M${100 - 23} 156 L${100 - 14} 176 M${100 + 23} 156 L${100 + 14} 176" stroke="${dk}" stroke-width="2" fill="none" stroke-linecap="round"/>` +
        stitchLine(`M${100 - 27} 180 Q100 188 ${100 + 27} 180`, ac, 1.1) +
        (g ? star(100, 130, 0.9, '#fff') : '');
    } });

  reg(['girl'], { key: 'sweater', slot: 'top', name: 'Svetr', pal: ['#ffb7c9', '#f5ecd9', '#9ad7d0', '#b9a7f0', '#ff8f7a'],
    draw: (c, G, u) => {
      const dk = S(c, -0.17), lt = S(c, 0.4), e = 2.8;
      const body = topBody(G, { yN: 106, yHem: 186, e, flare: 1, nw: 5 });
      let cab = '';
      for (let i = -3; i <= 3; i++) cab += `<path d="M${100 + i * 8} 116 q4 5 0 10 t0 10 t0 10 t0 10 t0 10 t0 10 t0 10" stroke="${dk}" stroke-width="1.7" fill="none" opacity=".5"/>`;
      return sleeves(G, c, 0.96, 4.6) + cuffs(G, dk, 0.86, 0.96, 5.2) + `<path d="${body}" fill="${c}"/>` +
        clip(`sw-${u}`, body, cab + `<path d="M58 134 H142 V144 H58Z" fill="${lt}"/>` + Array.from({ length: 9 }, (_, i) => star(58 + i * 11, 139, 0.45, S(c, -0.25))).join('')) +
        shade(G, 112, 186, e) + `<path d="${BF.band(G, 178, 186, e + 0.4)}" fill="${dk}"/>` +
        `<path d="${BF.band(G, 180, 181.5, e + 0.4)}" fill="#fff" opacity=".25"/>` + neckline(G, 106, 5, dk, 5);
    } });

  reg(['boy'], { key: 'plaid', slot: 'top', name: 'Kostkovaná košile', pal: ['#d9534f', '#3d7bd6', '#4fa86b', '#e0a53a', '#7d66c9'],
    draw: (c, G, u) => {
      const dk = S(c, -0.25), e = 2.4;
      const body = topBody(G, { yN: 114, yHem: 192, e, flare: 0.8, v: true, nw: 5 });
      let pl = '';
      for (let x = 58; x <= 142; x += 11) pl += `<path d="M${x} 92 V200" stroke="${dk}" stroke-width="4" opacity=".4"/>`;
      for (let y = 96; y <= 200; y += 11) pl += `<path d="M58 ${y} H142" stroke="${S(c, 0.5)}" stroke-width="3" opacity=".5"/>`;
      const sl = [-1, 1].map((d) => `<path d="${BF.armSeg(G, d, 0, 0.97)}" stroke="${dk}" stroke-width="${G.aw + 4.5}" fill="none" stroke-dasharray="3 8" opacity=".38"/>`).join('');
      return sleeves(G, c, 0.97, 4.5) + sl + cuffs(G, dk, 0.9, 0.97, 5.2) + `<path d="${body}" fill="${c}"/>` + clip(`pl-${u}`, body, pl) +
        shade(G, 112, 192, e) +
        `<path d="M${100 - G.nk - 3} 91 L100 120 L${100 - 14} 108 L${100 - G.nk - 12} 96Z M${100 + G.nk + 3} 91 L100 120 L${100 + 14} 108 L${100 + G.nk + 12} 96Z" fill="${S(c, 0.12)}" stroke="${dk}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<path d="M100 120 V192" stroke="${dk}" stroke-width="1.2"/>` + [128, 146, 164, 182].map((y) => `<circle cx="100" cy="${y}" r="1.8" fill="#fff" stroke="${dk}" stroke-width=".6"/>`).join('') +
        `<rect x="${100 - 24}" y="132" width="15" height="13" rx="2" fill="${c}" stroke="${dk}" stroke-width="1"/><path d="M${100 - 24} 136 H${100 - 9}" stroke="${dk}" stroke-width="1"/>`;
    } });

  reg(['boy'], { key: 'jersey', slot: 'top', name: 'Sportovní dres', pal: ['#e8494f', '#2f86d0', '#ffd35c', '#2fb67a', '#222b44'],
    draw: (c, G, u) => {
      const dk = S(c, -0.22), e = 2.2, white = '#fff';
      const body = topBody(G, { yN: 112, yHem: 196, e, flare: 0.8, v: true, nw: 5 });
      return sleeves(G, c, 0.38, 5) + `<path d="${BF.armSeg(G, -1, 0.26, 0.38)}" stroke="${white}" stroke-width="${G.aw + 5.4}" fill="none"/><path d="${BF.armSeg(G, 1, 0.26, 0.38)}" stroke="${white}" stroke-width="${G.aw + 5.4}" fill="none"/>` +
        `<path d="${body}" fill="${c}"/>` + shade(G, 112, 196, e) +
        `<path d="M${100 - G.sx(120) - e - 0.5} 118 L${100 - G.sx(188) - e - 0.5} 192 M${100 + G.sx(120) + e + 0.5} 118 L${100 + G.sx(188) + e + 0.5} 192" stroke="${white}" stroke-width="3.2" fill="none"/>` +
        `<path d="M${100 - G.nk - 4} 91 L100 112 L${100 + G.nk + 4} 91" stroke="${white}" stroke-width="3.4" fill="none" stroke-linejoin="round"/>` +
        `<path d="M86 140 H114 L102 188" stroke="${white}" stroke-width="5.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<path d="${BF.band(G, 192, 196, e)}" fill="${white}" opacity=".9"/>`;
    } });

  reg(['girl', 'boy'], { key: 'jacket', slot: 'outer', name: 'Džínová bunda',
    pal: { girl: ['#6aa0e0', '#f3e9d9', '#222a3c', '#ff9cc2', '#8fc7a8'], boy: ['#4f86c6', '#2c3a52', '#9aa4b8', '#6b8f5a', '#c98a4b'] },
    draw: (c, G, u) => {
      const g = G.head === 'g', dk = S(c, -0.24), lt = S(c, 0.22), e = 3, yH = g ? 176 : 192;
      const body = topBody(G, { yN: 112, yHem: yH, e, flare: 0.6, v: true, nw: 5 });
      const open = `<rect x="0" y="0" width="97.5" height="400"/><rect x="102.5" y="0" width="100" height="400"/>`;
      const inner = `<path d="${body}" fill="${c}"/>` + shade(G, 112, yH, e, 0.1) +
        `<path d="M97.5 100 V${yH + 6} M102.5 100 V${yH + 6}" stroke="${dk}" stroke-width="1.6"/>` +
        [-1, 1].map((d) => `<rect x="${d < 0 ? 100 - 29 : 100 + 12}" y="${g ? 138 : 144}" width="17" height="15" rx="2.4" fill="${lt}" stroke="${dk}" stroke-width="1.3"/><path d="M${d < 0 ? 71 : 112} ${g ? 143 : 149} h17" stroke="${dk}" stroke-width="1.2"/><circle cx="${d < 0 ? 79.5 : 120.5}" cy="${g ? 148 : 154}" r="1.7" fill="#ffd35c"/>`).join('') +
        [118, 134, 150, 166].filter((y) => y < yH - 4).map((y) => `<circle cx="94" cy="${y}" r="2.3" fill="#ffd35c" stroke="#b98d28" stroke-width=".6"/>`).join('') +
        stitchLine(`M${100 - G.sx(150) + 3} 124 Q${100 - G.sx(150) + 3} 150 ${100 - G.sx(yH - 3) + 3} ${yH - 4} M${100 + G.sx(150) - 3} 124 Q${100 + G.sx(150) - 3} 150 ${100 + G.sx(yH - 3) - 3} ${yH - 4}`, '#ffe08a', 1) +
        `<path d="${BF.band(G, yH - 6, yH, e)}" fill="${dk}" opacity=".35"/>`;
      return sleeves(G, c, 0.97, 5.6) + sleeveShade(G, 0.97, 5.6) + cuffs(G, dk, 0.9, 0.97, 6.2) +
        `<clipPath id="jo-${u}">${open}</clipPath><g clip-path="url(#jo-${u})">${inner}</g>` +
        `<path d="M${100 - G.nk - 3} 91 L97.5 112 L${100 - 17} 118 L${100 - G.nk - 14} 98Z M${100 + G.nk + 3} 91 L102.5 112 L${100 + 17} 118 L${100 + G.nk + 14} 98Z" fill="${lt}" stroke="${dk}" stroke-width="1.4" stroke-linejoin="round"/>`;
    } });

  /* ======================= SPODKY ======================= */
  const waistband = (G, y0, y1, e, col) => `<path d="${BF.band(G, y0, y1, e)}" fill="${col}"/>`;
  const legsFill = (G, e, y0, y1, c) => [-1, 1].map((d) => `<path d="${BF.leg(G, d, e, y0, y1)}" fill="${c}"/>`).join('');
  const legShade = (G, e, y0, y1) => `<path d="${BF.leg(G, 1, e, y0, y1)}" fill="#000" opacity=".08"/>`;

  reg(['girl'], { key: 'skirt', slot: 'bottom', name: 'Skládaná sukně', pal: ['#3a4a96', '#ff8fb8', '#2f2f3c', '#7fd6c9', '#ffd35c'],
    draw: (c, G, u) => {
      const dk = S(c, -0.22), o = { yW: 158, yH: 246, hemW: 44, e: 1.4, hipE: 3.2, wave: 2.5 };
      const d = skirtShape(G, o);
      let plaid = '';
      for (const y of [186, 206, 226]) plaid += `<path d="M54 ${y} H146" stroke="${S(c, 0.5)}" stroke-width="2.6" opacity=".7"/>`;
      return `<path d="${d}" fill="${c}"/>` + clip(`sk-${u}`, d, plaid + pleats(G, o, 10, 0.12)) +
        `<path d="${BF.band(G, 158, 166, 1.8)}" fill="${dk}"/><circle cx="100" cy="162" r="2.2" fill="#ffd35c"/>` +
        `<path d="M${100 - 44} 246 Q${100 - 22} 250 100 247 Q${100 + 22} 250 ${100 + 44} 246" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/>`;
    } });

  reg(['girl', 'boy'], { key: 'jeans', slot: 'bottom', name: 'Džíny',
    pal: { girl: ['#5b8fd0', '#2f3a55', '#f1f1f4', '#ff9cc2', '#9fc3ea'], boy: ['#4b78b8', '#262e44', '#8b95a8', '#6b8f5a', '#c4cde0'] },
    draw: (c, G, u) => {
      const g = G.head === 'g', dk = S(c, -0.25), lt = S(c, 0.25), e = g ? 1.6 : 3.4, y1 = 342;
      let s = legsFill(G, e, 198, y1, c) + `<path d="${BF.hips(G, 158, 207, e + 0.6)}" fill="${c}"/>` + legShade(G, e, 198, y1);
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, () => 0, 205, 340)}" stroke="${dk}" stroke-width="1" opacity=".18" fill="none"/>`;
        s += `<ellipse cx="${100 + d * G.lc(280)}" cy="282" rx="${G.lw(282) / 2 - 2}" ry="9" fill="${lt}" opacity=".35"/>`;
        s += `<path d="${BF.band(G, 332, 342, 0)}" fill="none"/>`;
        s += `<path d="M${100 + d * G.lc(334) - G.lw(334) / 2 - e} 334 H${100 + d * G.lc(334) + G.lw(334) / 2 + e}" stroke="${dk}" stroke-width="1.6" opacity=".6"/>`;
        s += stitchLine(`M${100 + d * G.lc(338) - G.lw(338) / 2 - e + 1} 338 H${100 + d * G.lc(338) + G.lw(338) / 2 + e - 1}`, '#f7d27a', 1.1);
        // kapsy
        const px = 100 + d * (G.sx(172) - 9);
        s += stitchLine(`M${f1(100 + d * (G.sx(166) - 1))} 166 Q${f1(px - d * 4)} 176 ${f1(100 + d * 5)} 194`, '#f7d27a', 1.2);
      }
      s += waistband(G, 158, 167, e + 0.8, dk);
      s += [-24, -9, 9, 24].map((x) => `<rect x="${100 + x * (G.sx(162) / 28) - 1.2}" y="158" width="2.4" height="9" fill="${c}"/>`).join('');
      s += `<circle cx="100" cy="162.5" r="2.8" fill="#ffd35c" stroke="#b98d28" stroke-width=".6"/>`;
      s += stitchLine('M100 167 V196', '#f7d27a', 1.2);
      return s;
    } });

  reg(['girl'], { key: 'leggings', slot: 'bottom', name: 'Legíny', pal: ['#2b2b3a', '#7a5cf0', '#ff6fa3', '#2f8f7a', '#c9c9d6'],
    draw: (c, G, u) => {
      const dk = S(c, -0.25), lt = S(c, 0.4);
      let s = legsFill(G, 0.8, 198, 348, c) + `<path d="${BF.hips(G, 158, 207, 1)}" fill="${c}"/>`;
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, (y) => -G.lw(y) / 2 + 3.5, 210, 340)}" stroke="${lt}" stroke-width="2.2" fill="none" opacity=".35" stroke-linecap="round"/>`;
        s += `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 + 0.4, 214, 346)}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75"/>`;
      }
      return s + legShade(G, 0.8, 198, 348) + waistband(G, 158, 168, 1.2, dk) + `<path d="${BF.band(G, 163, 164.4, 1.2)}" fill="#fff" opacity=".5"/>`;
    } });

  reg(['girl', 'boy'], { key: 'shorts', slot: 'bottom', name: 'Šortky',
    pal: { girl: ['#6aa0e0', '#ff9cc2', '#f3e9d9', '#7fd6c9', '#2f3a55'], boy: ['#e0584f', '#3d7bd6', '#4fa86b', '#2f3a52', '#e0a53a'] },
    draw: (c, G, u) => {
      const g = G.head === 'g', dk = S(c, -0.22), ac = acc(c), e = g ? 1.8 : 4.4, y1 = g ? 232 : 262;
      let s = legsFill(G, e, 198, y1, c) + `<path d="${BF.hips(G, 158, 207, e - 0.6)}" fill="${c}"/>` + legShade(G, e, 198, y1);
      s += waistband(G, 158, 167, e - 0.2, dk) + `<circle cx="100" cy="162.5" r="2.4" fill="#ffd35c"/>`;
      for (const d of [-1, 1]) {
        s += `<path d="M${100 + d * (G.lc(y1) + G.lw(y1) / 2 + e)} ${y1} H${100 + d * (G.lc(y1) - G.lw(y1) / 2 - e * 0.4)}" stroke="${dk}" stroke-width="2.4"/>`;
        s += stitchLine(`M${100 + d * (G.lc(y1 - 5) + G.lw(y1 - 5) / 2 + e - 1)} ${y1 - 5} H${100 + d * (G.lc(y1 - 5) - G.lw(y1 - 5) / 2 - e * 0.4)}`, ac, 1);
        s += stitchLine(`M${f1(100 + d * (G.sx(166) - 1))} 168 Q${f1(100 + d * (G.sx(176) - 13))} 176 ${f1(100 + d * 5)} 192`, ac, 1.1);
      }
      if (!g) s += `<path d="M95 166 Q100 174 105 166 M96 170 L95 182 M104 170 L105 182" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      return s + stitchLine('M100 168 V196', ac, 1);
    } });

  reg(['girl', 'boy'], { key: 'cargo', slot: 'bottom', name: 'Cargo kalhoty', pal: ['#7d8b5a', '#8a6f4a', '#4a5568', '#b9a98a', '#3a3f55'],
    draw: (c, G, u) => {
      const dk = S(c, -0.25), lt = S(c, 0.18), e = 5, y1 = 336;
      let s = legsFill(G, e, 198, y1, c) + `<path d="${BF.hips(G, 158, 207, e - 1.4)}" fill="${c}"/>` + legShade(G, e, 198, y1);
      s += waistband(G, 158, 167, e - 1, dk) + `<path d="M96 162 Q100 169 104 162 M97 166 L96 178 M103 166 L104 178" stroke="#e9ecd8" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      for (const d of [-1, 1]) {
        const cx = 100 + d * (G.lc(250) + G.lw(250) / 2 - 2);
        s += `<rect x="${f1(cx - 10 - (d > 0 ? 8 : -8) * 0)}" y="236" width="17" height="25" rx="2.6" transform="translate(${d > 0 ? -7 : -3} 0)" fill="${lt}" stroke="${dk}" stroke-width="1.4"/>`;
        s += `<path d="M${f1(cx - 10 + (d > 0 ? -7 : -3))} 244 h17" stroke="${dk}" stroke-width="1.3"/><circle cx="${f1(cx - 1.5 + (d > 0 ? -7 : -3))}" cy="249" r="1.9" fill="${dk}"/>`;
        s += `<path d="${BF.band(G, 326, 336, 0)}" fill="none"/><path d="M${100 + d * (G.lc(326) + G.lw(326) / 2 + e)} 326 H${100 + d * (G.lc(326) - G.lw(326) / 2 - e * 0.4)} V336 H${100 + d * (G.lc(336) + G.lw(336) / 2 + e)}Z" fill="${dk}"/>`;
        s += `<path d="${BF.legLine(G, d, () => 0, 205, 325)}" stroke="${dk}" stroke-width="1" opacity=".2" fill="none"/>`;
      }
      return s;
    } });

  reg(['girl', 'boy'], { key: 'sweats', slot: 'bottom', name: 'Tepláky', pal: ['#8a93a8', '#2f3a52', '#e0584f', '#4a6fd0', '#4fa86b'],
    draw: (c, G, u) => {
      const dk = S(c, -0.22), e = G.head === 'g' ? 2.6 : 3.6, y1 = 344;
      let s = legsFill(G, e, 198, y1, c) + `<path d="${BF.hips(G, 158, 207, e - 1)}" fill="${c}"/>` + legShade(G, e, 198, y1);
      s += waistband(G, 158, 168, e - 0.6, dk) + `<path d="M96 164 Q100 172 104 164 M97 168 L96 182 M103 168 L104 182" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 + e - 2, 190, 326)}" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>`;
        s += `<path d="M${100 + d * (G.lc(324) + G.lw(324) / 2 + e - 1)} 324 H${100 + d * (G.lc(324) - G.lw(324) / 2)} V344 H${100 + d * (G.lc(344) + G.lw(344) / 2 + 1)}Z" fill="${dk}"/>`;
        s += `<path d="M${100 + d * (G.lc(330) - 6)} 326 V342 M${100 + d * (G.lc(330) + 2)} 326 V342" stroke="#000" stroke-width="1" opacity=".18"/>`;
      }
      return s;
    } });


  /* ---------- další kalhoty: široké nohavice, slim, tepláky s pruhem ---------- */
  const flareLeg = (G, d, y0, y1, e0, e1) => {
    const ys = []; for (let y = y0; y < y1; y += 18) ys.push(y); ys.push(y1);
    const E = (y) => e0 + (e1 - e0) * ((y - y0) / (y1 - y0));
    const out = ys.map((y) => [100 + d * (G.lc(y) + G.lw(y) / 2 + E(y)), y]);
    const inn = ys.map((y) => [100 + d * (G.lc(y) - G.lw(y) / 2 - E(y) * 0.4), y]).reverse();
    return curve(out, false, 'M') + ' ' + curve(inn, false, 'L') + 'Z';
  };
  const flareLegs = (G, y0, y1, e0, e1, c) => [-1, 1].map((d) => `<path d="${flareLeg(G, d, y0, y1, e0, e1)}" fill="${c}"/>`).join('');

  reg(['girl'], { key: 'wide', slot: 'bottom', name: 'Široké nohavice', pal: ['#3a3f55'],
    draw: (c, G, u) => {
      const dk = S(c, -0.25), lt = S(c, 0.2), e0 = 2.4, e1 = 9.5, y1 = 348;
      let s = flareLegs(G, 198, y1, e0, e1, c) + `<path d="${BF.hips(G, 158, 207, 1.6)}" fill="${c}"/>`;
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, () => 0, 212, 344)}" stroke="${dk}" stroke-width="1.1" opacity=".28" fill="none"/>`;
        s += `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 + 2 + (y - 198) * 0.045, 214, 344)}" stroke="${lt}" stroke-width="1.6" fill="none" opacity=".45"/>`;
        s += `<path d="M${f1(100 + d * (G.sx(166) - 1))} 168 Q${f1(100 + d * (G.sx(176) - 12))} 176 ${f1(100 + d * 6)} 190" stroke="${lt}" stroke-width="1.1" fill="none" opacity=".7"/>`;
      }
      return s + waistband(G, 158, 168, 2, dk) + `<circle cx="100" cy="163" r="2.4" fill="#ffd35c" stroke="#b98d28" stroke-width=".6"/>` + `<path d="M100 169 V194" stroke="${dk}" stroke-width="1" opacity=".3"/>`;
    } });

  reg(['boy'], { key: 'slim', slot: 'bottom', name: 'Slim kalhoty', pal: ['#1d1d24'],
    draw: (c, G, u) => {
      const dk = S(c, -0.3), lt = S(c, 0.3), e = 2.6, y1 = 346;
      let s = legsFill(G, e, 198, y1, c) + `<path d="${BF.hips(G, 158, 207, e + 0.4)}" fill="${c}"/>` + legShade(G, e, 198, y1);
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, () => 0, 212, 340)}" stroke="${lt}" stroke-width="1" opacity=".35" fill="none"/>`;
        s += `<path d="M${f1(100 + d * (G.sx(166) - 1))} 168 Q${f1(100 + d * (G.sx(176) - 12))} 176 ${f1(100 + d * 6)} 192" stroke="${lt}" stroke-width="1.1" fill="none" opacity=".55"/>`;
        s += `<path d="M${100 + d * (G.lc(340) + G.lw(340) / 2 + e)} 340 H${100 + d * (G.lc(340) - G.lw(340) / 2 - e * 0.4)}" stroke="${dk}" stroke-width="1.6" opacity=".7"/>`;
      }
      s += waistband(G, 158, 167, e + 0.6, dk) + [-22, -8, 8, 22].map((x) => `<rect x="${100 + x * (G.sx(162) / 28) - 1.1}" y="158" width="2.2" height="9" fill="${c}"/>`).join('');
      return s + `<rect x="96.4" y="158.8" width="7.2" height="6.6" rx="1.6" fill="none" stroke="#c9ced9" stroke-width="1.4"/><path d="M100 167 V194" stroke="${lt}" stroke-width="1" opacity=".3"/>`;
    } });

  reg(['boy'], { key: 'track', slot: 'bottom', name: 'Tepláky s pruhem', pal: ['#2f3a52'],
    draw: (c, G, u) => {
      const dk = S(c, -0.22), e0 = 3.4, e1 = 6.4, y1 = 348, st = lum(c) > 0.6 ? '#2b2342' : '#ffffff';
      let s = flareLegs(G, 198, y1, e0, e1, c) + `<path d="${BF.hips(G, 158, 207, 2.6)}" fill="${c}"/>`;
      s += waistband(G, 158, 168, 3, dk) + `<path d="M96 164 Q100 172 104 164 M97 168 L96 182 M103 168 L104 182" stroke="${st}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      for (const d of [-1, 1]) {
        s += `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 + 3.4 + (y - 198) * 0.02, 190, 340)}" stroke="${st}" stroke-width="2.2" fill="none"/>`;
        s += `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 + 3.4 + (y - 198) * 0.02 - 3, 190, 340)}" stroke="${st}" stroke-width="1" fill="none" opacity=".8"/>`;
        s += `<path d="M${100 + d * (G.lc(340) + G.lw(340) / 2 + 6)} 342 H${100 + d * (G.lc(340) - G.lw(340) / 2 - 2.4)}" stroke="${dk}" stroke-width="2.2"/>`;
      }
      return s;
    } });

  /* ======================= ŠATY ======================= */
  reg(['girl'], { key: 'sun', slot: 'dress', name: 'Letní šaty', pal: ['#ff8fb8', '#ffd35c', '#8fd3ff', '#9fe0b8', '#c9a6ff'],
    draw: (c, G, u) => {
      const dk = S(c, -0.2), lt = S(c, 0.45), o = { yW: 160, yH: 262, hemW: 46, e: 1.6, hipE: 3, wave: 3.5 };
      const bod = BF.bodice(G, { yN: 116, yHem: 162, e: 1.6, strapW: -3 });
      const sk = skirtShape(G, o);
      let fl = '';
      [[78, 180], [112, 190], [94, 208], [126, 220], [72, 228], [104, 236], [62, 248], [118, 250], [88, 254], [134, 242]].forEach(([x, y]) => {
        fl += `<g transform="translate(${x} ${y})"><circle r="2.2" cy="-3.6" fill="${lt}"/><circle r="2.2" cy="3.6" fill="${lt}"/><circle r="2.2" cx="-3.6" fill="${lt}"/><circle r="2.2" cx="3.6" fill="${lt}"/><circle r="1.6" fill="#ffd35c"/></g>`;
      });
      return `<path d="${sk}" fill="${c}"/>` + clip(`sn-${u}`, sk, fl + pleats(G, o, 8, 0.08)) + `<path d="${bod}" fill="${c}"/>` + shade(G, 120, 160, 1.6) +
        `<path d="${BF.band(G, 156, 165, 2)}" fill="${dk}"/>` +
        `<path d="M${100 - 6} 117 Q100 122 ${100 + 6} 117" stroke="${dk}" stroke-width="1.6" fill="none"/>` +
        `<path d="M${100 - G.nk - 9} 100 L${100 - G.nk - 5} 114 M${100 + G.nk + 9} 100 L${100 + G.nk + 5} 114" stroke="${dk}" stroke-width="1.4" fill="none"/>` +
        `<path d="M${100 - 22} 164 q-6 -8 -12 -2 q4 8 12 2 M${100 - 22} 164 q-2 10 -7 13" stroke="${dk}" stroke-width="2.4" fill="${dk}" stroke-linecap="round"/>` +
        `<path d="M${100 - 46} 262 Q${100 - 23} 266 100 262.5 Q${100 + 23} 266 ${100 + 46} 262" stroke="#fff" stroke-width="2.2" fill="none" opacity=".7"/>`;
    } });

  reg(['girl'], { key: 'gown', slot: 'dress', name: 'Společenské šaty', pal: ['#b58cff', '#ff6fa3', '#4fc3d6', '#2f3a8f', '#e84a5f'],
    draw: (c, G, u) => {
      const dk = S(c, -0.22), lt = S(c, 0.4), o = { yW: 160, yH: 344, hemW: 58, e: 1.4, hipE: 2.2, wave: 5 };
      const sk = skirtShape(G, o);
      // korzet bez ramínek (srdíčkový výstřih)
      const sd = (y) => G.sx(y) + 1.4;
      const L = [], R = [];
      for (let y = 122; y <= 162; y += 8) { L.push([100 - sd(y), y]); R.push([100 + sd(y), y]); }
      const bod = `M${100 - sd(116)} 116 Q${100 - 12} 110 100 120 Q${100 + 12} 110 ${100 + sd(116)} 116 L${100 + sd(122)} 122 ` + curve(R, false, 'L') + ` L${100 - sd(162)} 162 ` + curve(L.slice().reverse(), false, 'L') + 'Z';
      let sp = '';
      [[70, 200], [118, 214], [88, 240], [132, 262], [64, 276], [102, 290], [76, 318], [126, 322], [100, 336], [146, 300]].forEach(([x, y]) => { sp += star(x, y, 0.5, lt); });
      return `<path d="${sk}" fill="${c}"/>` + clip(`gw-${u}`, sk, pleats(G, o, 9, 0.1) + sp +
        `<path d="M${100 - 6} 166 Q${100 - 30} 250 ${100 - 52} 342 M${100 + 6} 166 Q${100 + 30} 250 ${100 + 52} 342" stroke="#fff" stroke-width="3" opacity=".22" fill="none"/>`) +
        `<path d="${bod}" fill="${c}"/>` + shade(G, 124, 160, 1.4, 0.1) +
        `<path d="M${100 - sd(116)} 116 Q${100 - 12} 110 100 120 Q${100 + 12} 110 ${100 + sd(116)} 116" stroke="${lt}" stroke-width="2.2" fill="none"/>` +
        [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${100 - 18 + i * 7.2}" cy="${i % 2 ? 150 : 140}" r="1.5" fill="${lt}"/>`).join('') +
        `<path d="${BF.band(G, 160, 168, 2.2)}" fill="${dk}"/><path d="M100 164 q-14 -9 -17 1 q8 9 17 -1 q14 -9 17 1 q-8 9 -17 -1" fill="${lt}" stroke="${dk}" stroke-width="1"/><circle cx="100" cy="164" r="3" fill="${dk}"/>` +
        `<path d="M${100 - 58} 344 Q${100 - 29} 349 100 344.5 Q${100 + 29} 349 ${100 + 58} 344" stroke="${lt}" stroke-width="2.4" fill="none"/>`;
    } });

  reg(['girl'], { key: 'sport', slot: 'dress', name: 'Sportovní šaty', pal: ['#ffffff', '#ff8fb8', '#7fd6c9', '#ffd35c', '#9ab8ff'],
    draw: (c, G, u) => {
      const dk = S(c, -0.2), ac = lum(c) > 0.7 ? '#ff6fa3' : '#fff', o = { yW: 160, yH: 234, hemW: 40, e: 1.5, hipE: 3.2, wave: 2 };
      const sk = skirtShape(G, o), bod = BF.bodice(G, { yN: 112, yHem: 162, e: 1.5, strapW: 3 });
      return `<path d="${sk}" fill="${c}"/>` + pleats(G, o, 10, 0.1) + `<path d="${bod}" fill="${c}"/>` + shade(G, 120, 160, 1.5) +
        `<path d="${BF.band(G, 156, 164, 1.8)}" fill="${ac}"/>` +
        `<path d="M${100 - 40} 226 Q100 232 ${100 + 40} 226 L${100 + 40.6} 231 Q100 236 ${100 - 40.6} 231Z" fill="${ac}"/>` +
        `<path d="M${100 - G.nk - 12} 98 Q${100 - G.nk - 9} 116 ${100 - G.sx(130) - 1.5} 128 M${100 + G.nk + 12} 98 Q${100 + G.nk + 9} 116 ${100 + G.sx(130) + 1.5} 128" stroke="${ac}" stroke-width="2.4" fill="none"/>` +
        `<path d="M100 114 V162" stroke="${dk}" stroke-width="1.4"/><rect x="98.2" y="113" width="3.6" height="4" rx="1" fill="${ac}"/>` +
        star(100 - 12, 138, 0.8, ac) + `<path d="M${100 + 6} 134 h12 M${100 + 6} 140 h9" stroke="${ac}" stroke-width="2" stroke-linecap="round"/>`;
    } });

  /* ======================= BOTY ======================= */
  // pomocník: levá bota v místě chodidla, pravá = zrcadlo
  const pair = (G, fn) => {
    const cx = 100 - G.lc(350);
    return fn(cx) + `<g transform="translate(200 0) scale(-1 1)">${fn(cx)}</g>`;
  };

  reg(['girl'], { key: 'flats', slot: 'shoes', name: 'Baleríny', pal: ['#ff8fb8', '#ffffff', '#c9a6ff', '#ffd35c', '#2f2f3c'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.2);
      return `<path d="M${cx - 12} 361 Q${cx - 12.5} 351 ${cx - 6} 353.5 Q${cx} 358 ${cx + 6} 353.5 Q${cx + 12.5} 351 ${cx + 12} 361 Q${cx + 11} 370.5 ${cx} 371 Q${cx - 11} 370.5 ${cx - 12} 361Z" fill="${c}"/>` +
        `<path d="M${cx - 12} 365 Q${cx} 372.5 ${cx + 12} 365 L${cx + 11} 369 Q${cx} 373 ${cx - 11} 369Z" fill="${dk}"/>` +
        `<path d="M${cx - 6} 353.5 Q${cx} 358 ${cx + 6} 353.5" stroke="${S(c, 0.4)}" stroke-width="1.5" fill="none"/>` +
        `<path d="M${cx} 359 q-6 -4 -7 1 q4 4 7 -1 q6 -4 7 1 q-4 4 -7 -1" fill="${dk}"/><circle cx="${cx}" cy="359" r="1.5" fill="${S(c, 0.5)}"/>`;
    }) });

  reg(['girl'], { key: 'boots', slot: 'shoes', name: 'Kotníkové kozačky', pal: ['#8a5a3c', '#2f2f3c', '#f1dfc8', '#ff8fb8', '#6b3a5c'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.25), lt = S(c, 0.25);
      return `<path d="M${cx - 8.8} 322 L${cx + 8.8} 322 L${cx + 9.4} 350 Q${cx + 13.5} 352 ${cx + 12.5} 362 Q${cx + 12} 369 ${cx} 369.5 Q${cx - 12} 369 ${cx - 12.5} 362 Q${cx - 13.5} 352 ${cx - 9.4} 350Z" fill="${c}"/>` +
        `<path d="M${cx + 3} 322 L${cx + 8.8} 322 L${cx + 9.4} 350 Q${cx + 13.5} 352 ${cx + 12.5} 362 Q${cx + 12} 369 ${cx} 369.5Z" fill="#000" opacity=".1"/>` +
        `<path d="M${cx - 9.4} 322 H${cx + 9.4}" stroke="${dk}" stroke-width="3"/>` +
        `<path d="M${cx - 12.5} 366 Q${cx} 372 ${cx + 12.5} 366 L${cx + 12} 371 Q${cx} 375 ${cx - 12} 371Z" fill="${dk}"/>` +
        `<path d="M${cx - 5} 327 V348" stroke="${lt}" stroke-width="1.6"/><rect x="${cx - 6.6}" y="326" width="3.2" height="4" rx="1" fill="#ffd35c"/>` +
        stitchLine(`M${cx - 8.5} 330 V347 M${cx + 8.5} 330 V347`, lt, 1) + `<path d="M${cx - 6} 355 Q${cx} 351 ${cx + 6} 355" stroke="${dk}" stroke-width="1.3" fill="none"/>`;
    }) });

  reg(['girl'], { key: 'platform', slot: 'shoes', name: 'Tenisky na platformě', pal: ['#ffffff', '#ffb7d5', '#c9a6ff', '#9ad7ff', '#222a3c'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.2), pk = lum(c) > 0.7 ? '#ff6fa3' : '#fff';
      return `<path d="M${cx - 9.4} 336 L${cx + 9.4} 336 L${cx + 9.8} 352 Q${cx + 13.4} 354 ${cx + 12.8} 361 Q${cx + 12} 364 ${cx} 364 Q${cx - 12} 364 ${cx - 12.8} 361 Q${cx - 13.4} 354 ${cx - 9.8} 352Z" fill="${c}"/>` +
        `<path d="M${cx - 9.4} 336 H${cx + 9.4}" stroke="${pk}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M${cx - 6} 345 L${cx + 6} 351 M${cx + 6} 345 L${cx - 6} 351 M${cx - 6} 350 L${cx + 6} 356 M${cx + 6} 350 L${cx - 6} 356" stroke="${pk}" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>` +
        `<path d="M${cx - 12} 360 Q${cx} 354 ${cx + 12} 360 L${cx + 12} 364 Q${cx} 364 ${cx - 12} 364Z" fill="${S(c, -0.07)}"/>` +
        `<path d="M${cx - 13.4} 363 Q${cx - 14} 373 ${cx - 8} 374.5 L${cx + 8} 374.5 Q${cx + 14} 373 ${cx + 13.4} 363Z" fill="#fff" stroke="${dk}" stroke-width="1"/>` +
        stitchLine(`M${cx - 11} 369 Q${cx} 372 ${cx + 11} 369`, '#c7ccdc', 1.1) + `<path d="M${cx - 13} 366 H${cx + 13}" stroke="${pk}" stroke-width="1.6"/>`;
    }) });

  reg(['girl'], { key: 'sandals', slot: 'shoes', name: 'Sandálky', pal: ['#ffd35c', '#ff8fb8', '#ffffff', '#7fd6c9', '#c98a4b'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.25);
      return `<path d="M${cx - 12} 360 Q${cx - 12.5} 371 ${cx} 371.5 Q${cx + 12.5} 371 ${cx + 12} 360 Q${cx + 11} 352 ${cx} 352 Q${cx - 11} 352 ${cx - 12} 360Z" fill="${dk}" opacity=".0"/>` +
        `<path d="M${cx - 11.4} 364 Q${cx - 12.4} 372.5 ${cx} 373 Q${cx + 12.4} 372.5 ${cx + 11.4} 364 L${cx + 11} 367 Q${cx} 371 ${cx - 11} 367Z" fill="${dk}"/>` +
        `<path d="M${cx - 11.4} 364 Q${cx} 368 ${cx + 11.4} 364 L${cx + 12} 368 Q${cx} 372 ${cx - 12} 368Z" fill="${c}" opacity="0"/>` +
        `<path d="M${cx - 10.5} 358 Q${cx} 351 ${cx + 10.5} 358" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M${cx - 9} 350.6 H${cx + 9}" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx + 8}" cy="350.6" r="2" fill="#ffd35c" stroke="#b98d28" stroke-width=".5"/>` +
        `<path d="M${cx} 352 L${cx} 359" stroke="${c}" stroke-width="2.2"/>` + heart(cx, 361, 0.55, S(c, 0.45)) +
        `<path d="M${cx - 12} 364 Q${cx} 360 ${cx + 12} 364" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }) });

  reg(['boy'], { key: 'skate', slot: 'shoes', name: 'Skate boty', pal: ['#2f3a52', '#e0584f', '#f4f4f4', '#4a6fd0', '#6bcf7f'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.25), lt = S(c, 0.3);
      return `<path d="M${cx - 11} 340 L${cx + 11} 340 L${cx + 12} 351 Q${cx + 15.5} 355 ${cx + 14.5} 363 Q${cx + 14} 368 ${cx} 368 Q${cx - 14} 368 ${cx - 14.5} 363 Q${cx - 15.5} 355 ${cx - 12} 351Z" fill="${c}"/>` +
        `<path d="M${cx + 4} 340 L${cx + 11} 340 L${cx + 12} 351 Q${cx + 15.5} 355 ${cx + 14.5} 363 Q${cx + 14} 368 ${cx} 368Z" fill="#000" opacity=".1"/>` +
        `<path d="M${cx - 11} 340 H${cx + 11}" stroke="${dk}" stroke-width="3.2" stroke-linecap="round"/><rect x="${cx - 6}" y="342" width="12" height="9" rx="3" fill="${lt}"/>` +
        `<path d="M${cx - 5} 345 H${cx + 5} M${cx - 5} 348.4 H${cx + 5}" stroke="${dk}" stroke-width="1.3"/>` +
        `<path d="M${cx - 14.5} 360 Q${cx} 366 ${cx + 14.5} 360" stroke="#fff" stroke-width="2" fill="none"/>` +
        `<path d="M${cx - 15.5} 365 Q${cx - 16.5} 374 ${cx - 9} 374.6 L${cx + 9} 374.6 Q${cx + 16.5} 374 ${cx + 15.5} 365Z" fill="#f2e3c4" stroke="#d6c39a" stroke-width="1"/>` +
        stitchLine(`M${cx - 13} 369.5 H${cx + 13}`, '#b79e6c', 1);
    }) });

  reg(['boy'], { key: 'hightop', slot: 'shoes', name: 'Kotníkové tenisky', pal: ['#ffffff', '#e0584f', '#4a6fd0', '#ffd35c', '#2f3a52'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.22), ac = lum(c) > 0.7 ? '#e0584f' : '#fff';
      return `<path d="M${cx - 9.2} 324 L${cx + 9.2} 324 L${cx + 10} 350 Q${cx + 14} 353 ${cx + 13.5} 361 Q${cx + 13} 366 ${cx} 366 Q${cx - 13} 366 ${cx - 13.5} 361 Q${cx - 14} 353 ${cx - 10} 350Z" fill="${c}"/>` +
        `<path d="M${cx + 3} 324 L${cx + 9.2} 324 L${cx + 10} 350 Q${cx + 14} 353 ${cx + 13.5} 361 Q${cx + 13} 366 ${cx} 366Z" fill="#000" opacity=".09"/>` +
        `<path d="M${cx - 9.2} 324 H${cx + 9.2}" stroke="${ac}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<circle cx="${cx - 5.6}" cy="338" r="4.2" fill="${ac}"/><path d="M${cx - 5.6} 336 v4 M${cx - 7.6} 338 h4" stroke="${c}" stroke-width="1.2"/>` +
        [330, 336, 342, 348].map((y) => `<path d="M${cx - 4.6} ${y} L${cx + 4.6} ${y + 4} M${cx + 4.6} ${y} L${cx - 4.6} ${y + 4}" stroke="${dk}" stroke-width="1.3" stroke-linecap="round"/>`).join('') +
        `<path d="M${cx - 13} 356 Q${cx} 349 ${cx + 13} 356 L${cx + 13.5} 362 Q${cx} 366 ${cx - 13.5} 362Z" fill="${S(c, -0.05)}" stroke="${dk}" stroke-width=".7"/>` +
        `<path d="M${cx - 14.4} 363 Q${cx - 15.2} 373 ${cx - 8} 374.4 L${cx + 8} 374.4 Q${cx + 15.2} 373 ${cx + 14.4} 363Z" fill="#fff" stroke="#c9cfdd" stroke-width="1"/><path d="M${cx - 14.5} 368 H${cx + 14.5}" stroke="${ac}" stroke-width="1.8"/>`;
    }) });

  reg(['boy'], { key: 'runner', slot: 'shoes', name: 'Sportovní boty', pal: ['#2fb67a', '#ff7a5c', '#4a6fd0', '#ffd35c', '#9aa4b8'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.25), lt = S(c, 0.4);
      return `<path d="M${cx - 10.4} 336 L${cx + 10.4} 336 L${cx + 11.2} 352 Q${cx + 15} 355 ${cx + 14.2} 362 Q${cx + 13.5} 367 ${cx} 367 Q${cx - 13.5} 367 ${cx - 14.2} 362 Q${cx - 15} 355 ${cx - 11.2} 352Z" fill="${c}"/>` +
        `<path d="M${cx + 3} 336 L${cx + 10.4} 336 L${cx + 11.2} 352 Q${cx + 15} 355 ${cx + 14.2} 362 Q${cx + 13.5} 367 ${cx} 367Z" fill="#000" opacity=".1"/>` +
        `<path d="M${cx - 10.4} 336 H${cx + 10.4}" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${cx - 9} 358 Q${cx - 2} 344 ${cx + 11} 350" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
        [341, 346].map((y) => `<path d="M${cx - 4} ${y} H${cx + 4}" stroke="${lt}" stroke-width="1.6" stroke-linecap="round"/>`).join('') +
        `<path d="M${cx - 14.6} 363 Q${cx - 15.4} 373 ${cx - 8} 374.4 L${cx + 8} 374.4 Q${cx + 15.4} 373 ${cx + 14.6} 363Z" fill="#fff" stroke="${lt}" stroke-width="1.2"/>` +
        `<path d="M${cx - 12} 369.5 Q${cx} 372 ${cx + 12} 369.5" stroke="${c}" stroke-width="2.2" fill="none"/>` + `<circle cx="${cx - 7}" cy="345" r="1.2" fill="${lt}"/><circle cx="${cx - 7}" cy="349" r="1.2" fill="${lt}"/>`;
    }) });

  /* ======================= DOPLŇKY ======================= */
  reg(['girl', 'boy'], { key: 'shades', slot: 'glasses', name: 'Sluneční brýle',
    pal: { girl: ['#2a2a3a', '#ff6fa3', '#ffd35c', '#ffffff', '#6a5cf0'], boy: ['#1f2233', '#e0584f', '#4a6fd0', '#ffd35c', '#f4f4f4'] },
    draw: (c, G) => {
      const g = G.head === 'g', lens = '#1c1f33';
      const lensP = (cx) => `M${cx - 10.2} 51.4 H${cx + 10.2} V${g ? 60 : 59} Q${cx + 10.2} ${g ? 67.6 : 66.6} ${cx} ${g ? 67.6 : 66.6} Q${cx - 10.2} ${g ? 67.6 : 66.6} ${cx - 10.2} ${g ? 60 : 59}Z`;
      return [-1, 1].map((d) => `<path d="M${100 + d * 20.6} 54 L${100 + d * 26} 55.4" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="${lensP(100 + d * 11)}" fill="${lens}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M${100 + d * 11 - 6} 55 L${100 + d * 11 - 1} 55 M${100 + d * 11 - 6.4} 58 L${100 + d * 11 - 3.6} 58" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`).join('') +
        `<path d="M${100 - 1.4} 54 Q100 52 ${100 + 1.4} 54" stroke="${c}" stroke-width="2.4" fill="none"/>`;
    } });

  reg(['girl'], { key: 'heartshades', slot: 'glasses', name: 'Srdíčkové brýle', pal: ['#ff6fa3', '#ffffff', '#c9a6ff', '#ffd35c', '#2a2a3a'],
    draw: (c) => [-1, 1].map((d) => `<path d="M${100 + d * 20} 54 L${100 + d * 26} 55.4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<g transform="translate(${100 + d * 11} 58) scale(1.2)"><path d="${HEART}" fill="#2a1f45" opacity=".85" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></g>` +
      `<path d="M${100 + d * 11 - 5.4} 55 q2 -2 4 -1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`).join('') +
      `<path d="M98.6 55 Q100 53.2 101.4 55" stroke="${c}" stroke-width="2.2" fill="none"/>` });

  reg(['girl'], { key: 'bow', slot: 'hairacc', name: 'Mašle', pal: ['#ff6fa3', '#ffd35c', '#9ad7ff', '#c9a6ff', '#ffffff'],
    draw: (c) => {
      const dk = S(c, -0.2);
      return `<g transform="translate(118 28) rotate(-20) scale(.8)"><path d="M0 0 L-18 -11 Q-22 0 -18 11Z M0 0 L18 -11 Q22 0 18 11Z" fill="${c}" stroke="${dk}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<path d="M-14 -7 L-5 -2 M-14 7 L-5 2 M14 -7 L5 -2 M14 7 L5 2" stroke="${dk}" stroke-width="1" opacity=".5"/><circle r="5" fill="${dk}"/><circle cx="-1.2" cy="-1.2" r="1.6" fill="#fff" opacity=".6"/></g>`;
    } });

  reg(['girl'], { key: 'headband', slot: 'hat', name: 'Čelenka', pal: ['#ff6fa3', '#ffffff', '#ffd35c', '#7fd6c9', '#6a5cf0'],
    draw: (c) => {
      const dk = S(c, -0.2);
      return `<path d="M73 52 Q74 14 100 14 Q126 14 127 52" stroke="${dk}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M73 52 Q74 14 100 14 Q126 14 127 52" stroke="${c}" stroke-width="5.6" fill="none" stroke-linecap="round"/>` +
        `<path d="M80 30 Q88 20 98 18" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5" stroke-linecap="round"/>` +
        `<g transform="translate(116 19)">` + [0, 72, 144, 216, 288].map((a) => `<ellipse rx="3.4" ry="5.2" cy="-5" transform="rotate(${a})" fill="#fff" stroke="${dk}" stroke-width=".7"/>`).join('') + `<circle r="3" fill="#ffd35c"/></g>`;
    } });

  reg(['girl'], { key: 'crown', slot: 'hat', name: 'Korunka', pal: ['#ffd35c', '#e8e8f2', '#ff9cc2', '#9ad7ff', '#c9a6ff'],
    draw: (c) => {
      const dk = S(c, -0.25), lt = S(c, 0.4);
      return `<path d="M78 28 L81 6 L91 18 L100 2 L109 18 L119 6 L122 28 Q100 33 78 28Z" fill="${c}" stroke="${dk}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<path d="M80 22 Q100 27 120 22" stroke="${lt}" stroke-width="2" fill="none"/>` +
        `<circle cx="81" cy="5" r="2.6" fill="#ff6fa3"/><circle cx="100" cy="1.5" r="2.8" fill="#6a5cf0"/><circle cx="119" cy="5" r="2.6" fill="#ff6fa3"/>` +
        `<circle cx="90" cy="25" r="2.2" fill="#9ad7ff"/><circle cx="100" cy="26.4" r="2.6" fill="#ff6fa3"/><circle cx="110" cy="25" r="2.2" fill="#9ad7ff"/>` +
        `<path d="M85 14 L89 22" stroke="#fff" stroke-width="1.4" opacity=".6"/>`;
    } });

  reg(['girl', 'boy'], { key: 'phones', slot: 'hat', name: 'Sluchátka',
    pal: { girl: ['#ff9cc2', '#ffffff', '#7fd6c9', '#c9a6ff', '#2f2f3c'], boy: ['#2f2f3c', '#e0584f', '#2fd4c0', '#4a6fd0', '#f4f4f4'] },
    draw: (c) => {
      const dk = S(c, -0.25);
      return `<path d="M70 56 Q66 6 100 6 Q134 6 130 56" stroke="${S(c, -0.35)}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M70 56 Q66 6 100 6 Q134 6 130 56" stroke="${c}" stroke-width="4.6" fill="none" stroke-linecap="round"/>` +
        [-1, 1].map((d) => `<rect x="${d < 0 ? 62 : 128}" y="45" width="10" height="26" rx="5" fill="${c}" stroke="${dk}" stroke-width="1.4"/><rect x="${d < 0 ? 66 : 124}" y="49" width="6.5" height="18" rx="3" fill="${dk}" opacity=".7"/>` +
          `<path d="M${d < 0 ? 64.4 : 130.4} 50 v14" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>`).join('');
    } });

  reg(['boy'], { key: 'cap', slot: 'hat', name: 'Kšiltovka', pal: ['#e8494f', '#2f86d0', '#2f3a52', '#4fa86b', '#ffd35c'],
    draw: (c) => {
      const dk = S(c, -0.25);
      return `<path d="M71 45 Q68 8 100 6 Q132 8 129 45 Q100 36 71 45Z" fill="${c}"/>` +
        `<path d="M100 6 Q86 20 86 41 M100 6 Q114 20 114 41" stroke="${dk}" stroke-width="1.3" fill="none"/>` +
        `<path d="M118 14 Q131 24 129 45 Q116 40 110 40 Q114 24 112 12Z" fill="#000" opacity=".1"/>` +
        `<circle cx="100" cy="7" r="2.8" fill="${dk}"/>` + star(100, 24, 0.9, '#fff') +
        `<path d="M68 43 Q100 54 132 43 Q130 51 100 51 Q70 51 68 43Z" fill="${S(c, -0.1)}" stroke="${dk}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<path d="M72 44 Q100 50 128 44" stroke="#fff" stroke-width="1" opacity=".4" fill="none"/>` + stitchLine('M71 43 Q100 38 129 43', '#fff', 1);
    } });

  reg(['girl'], { key: 'necklace', slot: 'necklace', name: 'Náhrdelník', pal: ['#ffd35c', '#e8e8f2', '#ff9cc2', '#9ad7ff', '#c9a6ff'],
    draw: (c, G) => {
      const dk = S(c, -0.25), nb = G.nk + 1.8;
      return `<path d="M${100 - nb} 93 Q100 128 ${100 + nb} 93" stroke="${dk}" stroke-width="2.4" fill="none"/><path d="M${100 - nb} 93 Q100 128 ${100 + nb} 93" stroke="${c}" stroke-width="1.4" fill="none" stroke-dasharray="2 1.4"/>` +
        `<g transform="translate(100 112)"><path transform="scale(.95)" d="${HEART}" fill="${c}" stroke="${dk}" stroke-width="1"/><circle cx="-1.6" cy="-1.4" r="1.2" fill="#fff" opacity=".7"/></g>`;
    } });

  reg(['girl'], { key: 'handbag', slot: 'bag', name: 'Kabelka', pal: ['#ff8fb8', '#f2b134', '#ffffff', '#8fd3ff', '#2f2f3c'],
    draw: (c, G) => {
      const h = G.hand(-1), x = h[0] - 5, dk = S(c, -0.25), lt = S(c, 0.35);
      return `<path d="M${x - 9} 240 Q${x - 12} 196 ${x} 198 Q${x + 12} 196 ${x + 9} 240" stroke="${dk}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
        `<rect x="${x - 19}" y="226" width="38" height="28" rx="8" fill="${c}"/><path d="M${x - 19} 238 Q${x} 250 ${x + 19} 238 L${x + 19} 234 Q${x + 19} 226 ${x + 11} 226 L${x - 11} 226 Q${x - 19} 226 ${x - 19} 234Z" fill="${lt}" stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<circle cx="${x}" cy="241.5" r="3.2" fill="#ffd35c" stroke="#b98d28" stroke-width=".7"/>` + `<path d="M${x + 12} 232 Q${x + 17} 240 ${x + 18} 252 L${x + 18} 244 Q${x + 18} 234 ${x + 12} 232Z" fill="#000" opacity=".1"/>` +
        stitchLine(`M${x - 15} 250 H${x + 15}`, '#fff', 1) + heart(x - 11, 247, 0.4, '#fff');
    } });

  reg(['girl', 'boy'], { key: 'backpack', slot: 'bag', name: { girl: 'Batůžek', boy: 'Sportovní batoh' },
    pal: { girl: ['#c9a6ff', '#ff8fb8', '#7fd6c9', '#ffd35c', '#f3e9d9'], boy: ['#e0584f', '#2f3a52', '#4a6fd0', '#4fa86b', '#ffd35c'] },
    draw: (c, G) => {
      const g = G.head === 'g', dk = S(c, -0.25), lt = S(c, 0.25), big = g ? 6 : 9;
      let s = '';
      for (const d of [-1, 1]) {
        const ox = G.sw + 1;
        s += `<path d="M${100 + d * ox} 108 Q${100 + d * (ox + big)} 126 ${100 + d * (ox + big - 1)} 160 Q${100 + d * (ox + big - 2)} 178 ${100 + d * (ox - 2)} 180Z" fill="${dk}"/>`;
        s += `<path d="M${100 + d * (G.nk + 8)} 97 Q${100 + d * (G.nk + 10)} 130 ${100 + d * (G.sx(150) - 1)} 160 L${100 + d * (G.sx(150) - 8)} 160 Q${100 + d * (G.nk + 3)} 128 ${100 + d * (G.nk + 3)} 97Z" fill="${c}" stroke="${dk}" stroke-width="1.2" stroke-linejoin="round"/>`;
        s += stitchLine(`M${100 + d * (G.nk + 6)} 100 Q${100 + d * (G.nk + 8)} 128 ${100 + d * (G.sx(150) - 5)} 156`, '#fff', 1);
        s += `<rect x="${100 + d * (G.sx(150) - 5) - 3.4}" y="158" width="6.8" height="5.6" rx="1.4" fill="${lt}" stroke="${dk}" stroke-width="1"/>`;
      }
      if (!g) s += `<path d="M${100 - G.sx(130) + 3} 128 Q100 133 ${100 + G.sx(130) - 3} 128" stroke="${lt}" stroke-width="3" fill="none"/><rect x="95.6" y="125.6" width="8.8" height="6.4" rx="1.5" fill="${dk}"/>`;
      else s += heart(100 - G.nk - 7, 140, 0.55, '#fff');
      return s;
    } });

  reg(['boy'], { key: 'watch', slot: 'watch', name: 'Hodinky', pal: ['#2f3a52', '#e0584f', '#2fb67a', '#ffd35c', '#c4cde0'],
    draw: (c, G) => {
      const p = BF.armPt(G, -1, 0.93), dk = S(c, -0.3);
      return `<rect x="${p[0] - G.aw / 2 - 1.4}" y="${p[1] - 3}" width="${G.aw + 2.8}" height="6.4" rx="2" fill="${c}"/>` +
        `<rect x="${p[0] - 7}" y="${p[1] - 7}" width="14" height="13" rx="3.6" fill="#1c1f33" stroke="${dk}" stroke-width="2"/>` +
        `<path d="M${p[0]} ${p[1] - 4} V${p[1] - 0.4} L${p[0] + 3} ${p[1] + 1.6}" stroke="#7fe8ff" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M${p[0] - 5} ${p[1] - 5} h4" stroke="#fff" stroke-width="1" opacity=".5"/>`;
    } });

  const hold = (G) => G.hand(1);
  const teddy = (x, y, c) => {
    const dk = S(c, -0.3), lt = S(c, 0.45);
    return `<circle cx="${x - 8.4}" cy="${y - 4}" r="4.6" fill="${c}" stroke="${dk}" stroke-width="1"/><circle cx="${x + 8.4}" cy="${y - 4}" r="4.6" fill="${c}" stroke="${dk}" stroke-width="1"/>` +
      `<circle cx="${x - 8.4}" cy="${y - 4}" r="2" fill="${lt}"/><circle cx="${x + 8.4}" cy="${y - 4}" r="2" fill="${lt}"/>` +
      `<ellipse cx="${x}" cy="${y + 20}" rx="11.6" ry="13.4" fill="${c}" stroke="${dk}" stroke-width="1.2"/><ellipse cx="${x}" cy="${y + 22}" rx="6.8" ry="8.6" fill="${lt}"/>` +
      `<ellipse cx="${x - 12.4}" cy="${y + 15}" rx="4.4" ry="7" transform="rotate(16 ${x - 12.4} ${y + 15})" fill="${c}" stroke="${dk}" stroke-width="1"/><ellipse cx="${x + 12.4}" cy="${y + 15}" rx="4.4" ry="7" transform="rotate(-16 ${x + 12.4} ${y + 15})" fill="${c}" stroke="${dk}" stroke-width="1"/>` +
      `<ellipse cx="${x - 6.6}" cy="${y + 32}" rx="5" ry="4.4" fill="${c}" stroke="${dk}" stroke-width="1"/><ellipse cx="${x + 6.6}" cy="${y + 32}" rx="5" ry="4.4" fill="${c}" stroke="${dk}" stroke-width="1"/>` +
      `<circle cx="${x}" cy="${y + 3}" r="10.6" fill="${c}" stroke="${dk}" stroke-width="1.2"/><ellipse cx="${x}" cy="${y + 7}" rx="5.2" ry="4" fill="${lt}"/>` +
      `<circle cx="${x - 3.8}" cy="${y + 1}" r="1.4" fill="#2b1c2a"/><circle cx="${x + 3.8}" cy="${y + 1}" r="1.4" fill="#2b1c2a"/><ellipse cx="${x}" cy="${y + 5.4}" rx="1.8" ry="1.2" fill="#4a2c1a"/>` +
      `<path d="M${x - 1.8} ${y + 8} Q${x} ${y + 9.8} ${x + 1.8} ${y + 8}" stroke="#4a2c1a" stroke-width=".9" fill="none"/>` +
      `<path d="M${x} ${y + 14} l-6 -3 v6 z M${x} ${y + 14} l6 -3 v6 z" fill="#ff5c8a"/><circle cx="${x}" cy="${y + 14}" r="1.6" fill="#d83d6c"/>`;
  };
  reg(['girl', 'boy'], { key: 'plush', slot: 'hand', name: 'Plyšák', pal: ['#cd9a63', '#f1d3ae', '#ffb7c9', '#b9a7f0', '#9ad7d0'],
    draw: (c, G) => { const h = hold(G); return teddy(h[0] + 3, h[1] - 8, c); } });

  reg(['girl'], { key: 'phone', slot: 'hand', name: 'Telefon', pal: ['#ff8fb8', '#9ad7ff', '#ffd35c', '#c9a6ff', '#2f2f3c'],
    draw: (c, G) => {
      const h = hold(G), dk = S(c, -0.25);
      const skin = BF.skinNow || '#ffdcc4';
      return `<g transform="translate(${h[0] + 1} ${h[1] - 22}) rotate(-8)"><rect x="-8" y="-13" width="16" height="30" rx="4" fill="${c}" stroke="${dk}" stroke-width="1.2"/>` +
        `<rect x="-6" y="-10.6" width="12" height="22.6" rx="2.2" fill="#1c1f33"/><rect x="-6" y="-10.6" width="12" height="22.6" rx="2.2" fill="#7fe8ff" opacity=".22"/>` +
        heart(0, -1, 0.9, '#ff6fa3') + `<path d="M-4 -8 h8" stroke="#fff" stroke-width="1" opacity=".6"/><circle cx="0" cy="14.6" r="1" fill="#fff" opacity=".6"/>` +
        `<ellipse cx="-7.4" cy="8" rx="2.4" ry="4.6" fill="${skin}"/><ellipse cx="7.4" cy="8" rx="2.4" ry="4.6" fill="${skin}"/><ellipse cx="0" cy="14.5" rx="6.6" ry="3.4" fill="${skin}"/></g>`;
    } });

  reg(['boy'], { key: 'board', slot: 'hand', name: 'Skateboard', pal: ['#2fb67a', '#e0584f', '#4a6fd0', '#ffd35c', '#222b44'],
    draw: (c, G) => {
      const h = hold(G), x = h[0] + 5, y0 = h[1] - 14, dk = S(c, -0.3);
      const skin = BF.skinNow || '#ffdcc4';
      return `<rect x="${x - 7.6}" y="${y0}" width="15.2" height="88" rx="7.6" fill="${c}" stroke="${dk}" stroke-width="1.2"/>` +
        `<rect x="${x - 5.6}" y="${y0 + 3}" width="11.2" height="82" rx="5.6" fill="#2a2a36" opacity=".88"/>` +
        `<path d="M${x - 4} ${y0 + 20} l8 6 -8 6 8 6" stroke="#ffd35c" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="${x}" cy="${y0 + 62}" r="4.4" fill="${c}"/><path d="M${x - 2.4} ${y0 + 62} h4.8" stroke="#fff" stroke-width="1.4"/>` +
        [[-9.4, 16], [9.4, 16], [-9.4, 72], [9.4, 72]].map(([dx, dy]) => `<rect x="${x + dx - 2.4}" y="${y0 + dy - 5}" width="4.8" height="10" rx="2.4" fill="#f4f4f4" stroke="#c9cfdd" stroke-width=".8"/>`).join('') +
        `<ellipse cx="${x - 4}" cy="${y0 + 12}" rx="4.4" ry="3.2" fill="${skin}"/>`;
    } });

  reg(['boy'], { key: 'ball', slot: 'hand', name: 'Fotbalový míč', pal: ['#ffffff', '#ffd35c', '#ff7a5c', '#9ad7ff', '#7fe0a0'],
    draw: (c, G) => {
      const h = hold(G), x = h[0] + 5, y = h[1] + 8, dk = lum(c) > 0.7 ? '#2a2a36' : S(c, -0.5);
      const pent = (cx, cy, r) => `<path d="${[0, 1, 2, 3, 4].map((i) => `${i ? 'L' : 'M'}${f1(cx + r * Math.sin((i * 2 * Math.PI) / 5))} ${f1(cy - r * Math.cos((i * 2 * Math.PI) / 5))}`).join(' ')}Z" fill="${dk}"/>`;
      return `<circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="${dk}" stroke-width="1.4"/>` + pent(x, y, 5.6) +
        [0, 1, 2, 3, 4].map((i) => { const a = (i * 2 * Math.PI) / 5; return `<path d="M${f1(x + 5.6 * Math.sin(a))} ${f1(y - 5.6 * Math.cos(a))} L${f1(x + 10.4 * Math.sin(a))} ${f1(y - 10.4 * Math.cos(a))}" stroke="${dk}" stroke-width="1.2"/>` + pent(x + 14 * Math.sin(a), y - 14 * Math.cos(a), 3.6); }).join('') +
        `<path d="M${x - 9} ${y - 8} Q${x - 4} ${y - 12} ${x} ${y - 11}" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`;
    } });


  /* ======================= K-POP + MIKROFON ======================= */
  const findBase = (key, G) => ITEMS.find((i) => i.key === key && i.gender === (G.head === 'g' ? 'girl' : 'boy'));
  // nápis K-POP z tahů (bez fontů)
  const kpopText = (x, y, col, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" stroke="${col}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M0 0V8M0 4L5 0M0 4L5 8M7.5 4H10.5M13 8V0H16Q19 0 19 2.6T16 5.2H13M22 2V6Q22 8 24 8T26 6V2Q26 0 24 0T22 2M29 8V0H32Q35 0 35 2.6T32 5.2H29"/></g>`;
  const kpopPrint = (G, c) => {
    const ink = lum(c) > 0.6 ? '#2b2342' : '#ffffff';
    return star(100, 140, 1.9, '#ffd23f') + star(100, 140, 1.15, '#ff4fa0') +
      `<path d="M103 130 L95 142 H100 L97 152 L106 138 H101Z" fill="#fff" stroke="#2b2342" stroke-width=".7" stroke-linejoin="round"/>` +
      kpopText(100 - 17.5 * 0.9, 160, ink, 0.9) + star(78, 132, 0.45, '#ffd23f') + star(124, 150, 0.4, '#ff4fa0');
  };
  reg(['girl', 'boy'], { key: 'ktee', slot: 'top', name: 'K-Pop tričko',
    pal: { girl: ['#1d1d24'], boy: ['#1d1d24'] },
    draw: (c, G, u) => findBase('tee', G).draw(c, G, u, kpopPrint) });

  reg(['girl', 'boy'], { key: 'khoodie', slot: 'top', name: 'K-Pop mikina', pal: ['#ff7fb5'],
    draw: (c, G, u) => {
      const ink = lum(c) > 0.6 ? '#2b2342' : '#ffffff';
      let st = '';
      for (const d of [-1, 1]) {
        st += `<path d="${BF.armSeg(G, d, 0.14, 0.84)}" stroke="${ink}" stroke-width="2.4" fill="none" opacity=".9"/>`;
        st += `<path d="${BF.armSeg(G, d, 0.2, 0.8)}" stroke="#ffd23f" stroke-width="1" fill="none"/>`;
      }
      return findBase('hoodie', G).draw(c, G, u) + st +
        star(100, 129, 0.8, '#ffd23f') + kpopText(100 - 17.5 * 0.75, 137, ink, 0.75);
    } });

  reg(['girl', 'boy'], { key: 'mic', slot: 'hand', name: 'Mikrofon', pal: ['#c4c9d6'],
    draw: (c, G) => {
      const h = G.hand(1), x = h[0] + 3, y = h[1], dk = S(c, -0.38), skin = BF.skinNow || '#ffdcc4';
      return `<rect x="${x - 3.8}" y="${y - 22}" width="7.6" height="38" rx="3.8" fill="${dk}"/><rect x="${x - 3}" y="${y - 20}" width="2.4" height="32" rx="1.2" fill="#fff" opacity=".28"/>` +
        `<circle cx="${x}" cy="${y - 32}" r="10.6" fill="${c}" stroke="${dk}" stroke-width="1.5"/>` +
        `<path d="M${x - 9} ${y - 32} H${x + 9} M${x - 7} ${y - 38} H${x + 7} M${x - 7} ${y - 26} H${x + 7} M${x} ${y - 42} V${y - 22}" stroke="${dk}" stroke-width=".9" opacity=".5"/>` +
        `<circle cx="${x - 3.6}" cy="${y - 36}" r="3" fill="#fff" opacity=".75"/><circle cx="${x + 4}" cy="${y - 28}" r="1.4" fill="#fff" opacity=".6"/>` +
        `<rect x="${x - 5.4}" y="${y - 22}" width="10.8" height="4.4" rx="2.2" fill="${dk}"/>` +
        `<ellipse cx="${x}" cy="${y - 2}" rx="6.6" ry="3.4" fill="${skin}"/><ellipse cx="${x}" cy="${y + 3}" rx="6.6" ry="3.4" fill="${skin}"/><ellipse cx="${x}" cy="${y + 8}" rx="6" ry="3.2" fill="${skin}"/>`;
    } });


  /* ======================= OUTFIT RUMI ======================= */
  reg(['girl'], { key: 'rumijacket', slot: 'top', name: 'K-Pop bundička Rumi', pal: ['#ff8a1f'],
    draw: (c, G, u) => {
      const blk = '#1d1d24', dk = S(c, -0.22), e = 1.6, yH = 160;
      const body = topBody(G, { yN: 112, yHem: yH, e, flare: 1.4, nw: 4 });
      const slv = [-1, 1].map((d) => {
        const p = BF.armPt(G, d, 0);
        return `<path d="${BF.armSeg(G, d, 0, 0.3)}" stroke="${c}" stroke-width="${G.aw + 8.5}" fill="none"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${(G.aw + 8.5) / 2}" fill="${c}"/>`;
      }).join('');
      const trimS = [-1, 1].map((d) => `<path d="${BF.armSeg(G, d, 0.25, 0.3)}" stroke="${blk}" stroke-width="${G.aw + 9}" fill="none"/>`).join('');
      // bílé tílko uprostřed + světle růžové lemy nahoře a dole
      const tank = `<path d="M90 114 Q100 120 110 114 L111 ${yH - 1} L89 ${yH - 1}Z" fill="#fff"/><path d="M90 114 Q100 120 110 114 L110.4 119 Q100 125 89.6 119Z" fill="#ffc2dc"/><rect x="89" y="${yH - 7}" width="22" height="6.4" rx="1.6" fill="#ffc2dc"/>`;
      const stripes = [-1, 1].map((d) => `<path d="M${100 + d * 12} 118 V${yH - 3} M${100 + d * 15.6} 119 V${yH - 3}" stroke="${blk}" stroke-width="2" stroke-linecap="round"/><path d="M${100 + d * 19} 121 V${yH - 4}" stroke="${blk}" stroke-width="1.1" opacity=".7" stroke-linecap="round"/>`).join('');
      // nášivky: vlevo malý obdélníkový odznak, vpravo stylizovaný tmavý motiv
      const patches = `<rect x="76" y="128" width="9.4" height="7" rx="1.6" fill="#2fb6c9" stroke="#fff" stroke-width=".8"/>${star(80.7, 131.5, 0.4, '#fff')}` +
        `<circle cx="120" cy="131" r="6.2" fill="${blk}"/><path d="M116.6 133.4 Q120 126 123.4 130 Q121 133.4 118.6 131.4" stroke="#ff4fa0" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="121.6" cy="134.2" r="1" fill="#ffd23f"/>`;
      return slv + trimS + `<path d="${body}" fill="${c}"/>` + shade(G, 114, yH, e) + tank + stripes +
        neckline(G, 112, 4, blk, 3.4) + `<path d="${BF.band(G, yH - 5, yH, e + 1.2)}" fill="${blk}"/>` + patches +
        `<path d="M${100 - G.sx(150) + 2} 128 V148 M${100 + G.sx(150) - 2} 128 V148" stroke="${dk}" stroke-width="1" opacity=".35"/>`;
    } });

  reg(['girl'], { key: 'rumiskirt', slot: 'bottom', name: 'K-Pop sukně Rumi', pal: ['#2f4a8a'],
    draw: (c, G, u) => {
      const lt = S(c, 0.3), dk = S(c, -0.25), hy = 216, hip = G.sx(192) + 2.6;
      const L = [[100 - (G.sx(158) + 1.5), 158], [100 - (G.sx(176) + 2.3), 176], [100 - hip, 192], [100 - hip + 0.4, hy]];
      const R = L.map(([x, y]) => [200 - x, y]).reverse();
      const d = curve(L, false, 'M') + ` Q100 ${hy + 3} ${f1(R[0][0])} ${hy} ` + curve(R, false, 'L') + 'Z';
      return `<path d="${d}" fill="${c}"/>` + shade(G, 160, hy, 2.3, 0.1) +
        `<path d="${BF.band(G, 160.4, 171, 2)}" fill="#ff3f9a"/><path d="${BF.band(G, 158, 160.6, 1.8)}" fill="#1d1d24"/>` +
        `<path d="M${100 - G.sx(168) - 1} 168 H${100 + G.sx(168) + 1}" stroke="#ff8cc6" stroke-width=".9" opacity=".7"/>` +
        // střední stříbrný zip
        `<path d="M100 171 V${hy}" stroke="#d5dae6" stroke-width="2.6" stroke-linecap="round"/><path d="M100 173 V${hy - 2}" stroke="#8d95a8" stroke-width="1.2" stroke-dasharray="1.2 1.6"/><rect x="98" y="172" width="4" height="7" rx="1.6" fill="#f4f6fb" stroke="#8d95a8" stroke-width=".6"/>` +
        // obrysy kapes
        [-1, 1].map((k) => `<path d="M${100 + k * (G.sx(172) - 3)} 172 Q${100 + k * (G.sx(190) - 2)} 188 ${100 + k * 14} 192" stroke="${lt}" stroke-width="1.3" fill="none" stroke-dasharray="2.6 2" stroke-linecap="round"/>`).join('') +
        `<path d="M${100 - hip + 2} ${hy - 4} Q100 ${hy} ${100 + hip - 2} ${hy - 4}" stroke="${lt}" stroke-width="1.2" stroke-dasharray="2.6 2" fill="none"/>`;
    } });


  /* ======================= OUTFITY MIRA A ZOEY + DALŠÍ KOUSKY ======================= */
  const miniSkirt = (G, hy = 216) => {
    const hip = G.sx(192) + 2.6;
    const L = [[100 - (G.sx(158) + 1.5), 158], [100 - (G.sx(176) + 2.3), 176], [100 - hip, 192], [100 - hip + 0.4, hy]];
    const R = L.map(([x, y]) => [200 - x, y]).reverse();
    return { hip, d: curve(L, false, 'M') + ` Q100 ${hy + 3} ${f1(R[0][0])} ${hy} ` + curve(R, false, 'L') + 'Z' };
  };

  reg(['girl'], { key: 'mtee', slot: 'top', name: 'Tričko Mira', pal: ['#1d1d24'],
    draw: (c, G, u) => findBase('tee', G).draw(c, G, u, (g2, col) => {
      const w = G.sx(180) - 3, y0 = 174, wave = (y, col2, sw) => `<path d="M${100 - w} ${y} q${w / 4} -5 ${w / 2} 0 t${w / 2} 0 t${w / 2} 0 t${w / 2} 0" stroke="${col2}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
      return wave(y0, '#3b82f6', 2.6) + wave(y0 + 4.2, '#ffffff', 2.4) + wave(y0 + 8.2, '#a855f7', 2.6) +
        kpopText(100 - 17.5 * 0.55, 133, '#b44cff', 0.55) + `<path d="M${100 - 9} 142.4 H${100 + 9}" stroke="#ff4fa0" stroke-width="1.3" stroke-linecap="round"/>` +
        stitchLine('M89 117 Q100 126 111 117', '#8d8aa0', 1);
    }) });

  reg(['girl'], { key: 'mskirt', slot: 'bottom', name: 'Sukně Mira', pal: ['#ff7a1a'],
    draw: (c, G, u) => {
      const { hip, d } = miniSkirt(G), hy = 216, lt = S(c, 0.3), dk = S(c, -0.25);
      return `<path d="${d}" fill="${c}"/>` + shade(G, 160, hy, 2.3, 0.1) + `<path d="${BF.band(G, 158, 166, 2)}" fill="${dk}"/>` +
        `<path d="M100 167 V${hy - 1}" stroke="#1d1d24" stroke-width="1.5" stroke-dasharray="3.2 2.2"/>` +
        `<circle cx="100" cy="162" r="3.3" fill="#e9c46a" stroke="#b8902a" stroke-width=".8"/><circle cx="99" cy="161" r="1" fill="#fff" opacity=".7"/>` +
        [-1, 1].map((k) => `<path d="M${100 + k * (G.sx(172) - 3)} 172 Q${100 + k * (G.sx(190) - 2)} 188 ${100 + k * 14} 192" stroke="${lt}" stroke-width="1.2" fill="none" stroke-dasharray="2.6 2"/>`).join('') +
        // řetízek vlevo
        `<path d="M${100 - G.sx(164) - 1} 166 Q${100 - hip - 3} 186 ${100 - hip + 10} 200" stroke="#e6e9f2" stroke-width="1.7" fill="none" stroke-dasharray="1.9 1.3" stroke-linecap="round"/>` +
        // uzlíkový přívěsek vpravo
        `<path d="M${100 + hip - 10} 178 V190" stroke="#1d1d24" stroke-width="1" /><path d="M${100 + hip - 10} 178 q-5 -4 -5 1 q3 4 5 -1 q5 -4 5 1 q-3 4 -5 -1" fill="#ffd23f" stroke="#b8902a" stroke-width=".6"/><path d="M${100 + hip - 12.5} 190 l2.5 8 l2.5 -8Z" fill="#e8383d"/><path d="M${100 + hip - 12.5} 189 h5" stroke="#ffd23f" stroke-width="1.6"/>`;
    } });

  reg(['girl'], { key: 'ztop', slot: 'top', name: 'Top Zoey', pal: ['#19b5c9'],
    draw: (c, G, u) => {
      const dk = S(c, -0.28), yH = 160, e = 1.6, blk = '#1d1d24';
      const body = topBody(G, { yN: 112, yHem: 170, e, flare: 0.6, nw: 4 });
      // vestička / korzet: boky kopírují trup, nahoře zaoblený srdíčkový střih
      const ys = []; for (let y = 128; y < yH; y += 8) ys.push(y); ys.push(yH);
      const W = (y) => G.sx(y) + e + 0.6;
      const top = 124.5, sp = 12.5, wt = W(128);
      const vestP = (() => { // jednoduše: levý bok dolů, spodek, pravý bok nahoru
        const l = ys.map((y) => `${f1(100 - W(y))} ${y}`), r = ys.map((y) => `${f1(100 + W(y))} ${y}`);
        return `M${f1(100 - wt)} 128 Q${f1(100 - wt + 1.5)} ${top - 2} ${100 - sp} ${top - 3} Q${100 - sp / 2} ${top + 4.5} 100 ${top + 1.5} Q${100 + sp / 2} ${top + 4.5} ${100 + sp} ${top - 3} Q${f1(100 + wt - 1.5)} ${top - 2} ${f1(100 + wt)} 128 L${r.join(' L')} Q100 ${yH + 3} ${f1(100 - W(yH))} ${yH} L${l.slice().reverse().join(' L')}Z`;
      })();
      // tenké šikmé popruhy: od švu ramene k okraji vestičky
      const straps = [-1, 1].map((d) => `<path d="M${100 + d * (G.sw - 7.5)} 98.5 Q${100 + d * 17} 110 ${100 + d * sp} ${top - 2.5}" stroke="${blk}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('');
      return sleeves(G, '#ffffff', 0.25, 3.5) + `<path d="${body}" fill="#ffffff"/>` + shade(G, 112, 170, e) + neckline(G, 114, 4.5, '#d9dce8', 1.8) +
        `<path d="${vestP}" fill="${c}" stroke="${dk}" stroke-width=".8" stroke-linejoin="round"/>` +
        `<path d="M${f1(100 - wt + 2)} 134 Q${f1(100 - W(145) + 3)} 146 ${f1(100 - W(152) + 2)} 154 M${f1(100 + wt - 2)} 134 Q${f1(100 + W(145) - 3)} 146 ${f1(100 + W(152) - 2)} 154" stroke="${dk}" stroke-width="1" fill="none" opacity=".35"/>` +
        straps +
        `<path d="M100 ${top + 3} V${yH + 1}" stroke="#d5dae6" stroke-width="2"/><path d="M100 ${top + 5} V${yH - 1}" stroke="#7c849a" stroke-width=".9" stroke-dasharray="1.1 1.3"/><rect x="98.5" y="${top + 4}" width="3" height="5.4" rx="1.3" fill="#f4f6fb" stroke="#7c849a" stroke-width=".5"/>` +
        `<g transform="translate(87 136)"><circle r="4.6" fill="#d12c3a"/><path d="M-3.1 -.7 Q0 -4.2 3.1 -.7 Q2.2 3.3 -.2 2.9 Q-2.4 2.4 -1.4 0" stroke="#7c1020" stroke-width=".9" fill="none" stroke-linecap="round"/><circle cx="-1.5" cy="-1.8" r="1.2" fill="#ff7c88" opacity=".8"/><path d="M4.6 2 q3.6 1.8 2.8 4.5 q-3.6 -1 -2.8 -4.5Z" fill="#3aa86a"/></g>`;
    } });

  reg(['girl'], { key: 'zskirt', slot: 'bottom', name: 'Sukně Zoey', pal: ['#1f3a8a'],
    draw: (c, G, u) => {
      const { hip, d } = miniSkirt(G), hy = 216;
      const side = (k) => {
        const x = 100 + k * (hip - 9);
        const zig = (off, col, w) => { let p = `M${x + off} 166`; for (let y = 172, i = 0; y <= hy + 2; y += 6, i++) p += ` L${x + off + (i % 2 ? -3.4 : 3.4) * k} ${y}`; return `<path d="${p}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linejoin="miter"/>`; };
        return `<rect x="${x - 7}" y="160" width="14" height="60" fill="#1d1d24" opacity=".92"/><rect x="${x - 7}" y="160" width="2.6" height="60" fill="#ff9a1f"/><rect x="${x + 4.4}" y="160" width="2.6" height="60" fill="#ffc933"/>` +
          zig(0, '#ff9a1f', 2.2) + zig(0, '#ffc933', 0.9);
      };
      return `<path d="${d}" fill="${c}"/>` + clip(u + 'c', d, side(-1) + side(1)) + shade(G, 160, hy, 2.3, 0.1) +
        `<path d="${BF.band(G, 158, 165, 2)}" fill="#1d1d24"/><path d="M${100 - G.sx(166) - 1} 165.4 H${100 + G.sx(166) + 1}" stroke="#ffc933" stroke-width="1.1"/>`;
    } });

  reg(['girl'], { key: 'kzip', slot: 'outer', name: 'K-Pop bunda na zip', pal: ['#8e5cf0'],
    draw: (c, G, u) => {
      const dk = S(c, -0.25), st = lum(c) > 0.6 ? '#1d1d24' : '#ffffff', e = 2, yH = 158;
      const body = topBody(G, { yN: 104, yHem: yH, e, flare: 0.8, nw: 4, v: true });
      const stripes = [-1, 1].map((d) => `<path d="${BF.armSeg(G, d, 0.06, 0.95)}" stroke="${st}" stroke-width="2.2" fill="none" stroke-linecap="round" transform="translate(${d * 2.4} 0)"/><path d="${BF.armSeg(G, d, 0.06, 0.95)}" stroke="#ffd23f" stroke-width="1" fill="none" transform="translate(${-d * 1.2} 0)"/>`).join('');
      return sleeves(G, c, 1, 4) + stripes + `<path d="${body}" fill="${c}"/>` + shade(G, 112, yH, e) + cuffs(G, dk, 0.86, 1, 4.2) +
        neckline(G, 104, 4, dk, 3.2, true) + `<path d="${BF.band(G, yH - 6, yH, e + 1.2)}" fill="${dk}"/>` +
        `<path d="M100 106 V${yH - 1}" stroke="${st}" stroke-width="1.6"/><path d="M100 108 V${yH - 3}" stroke="#7c849a" stroke-width="1" stroke-dasharray="1.2 1.3"/>` +
        [-1, 1].map((d) => `<path d="M${100 + d * 12} 112 V${yH - 5}" stroke="${st}" stroke-width="2.2"/><path d="M${100 + d * 15.4} 112 V${yH - 5}" stroke="#ffd23f" stroke-width="1"/>`).join('') +
        star(88, 126, 0.55, '#ffd23f');
    } });

  reg(['girl'], { key: 'sportcargo', slot: 'bottom', name: 'Cargo s páskem', pal: ['#4a4d58'],
    draw: (c, G, u) => findBase('cargo', G).draw(c, G, u) +
      `<path d="${BF.band(G, 157, 164, 2.4)}" fill="#1d1d24"/>` +
      [-1, 1].map((d) => `<rect x="${100 + d * 15 - 1.6}" y="157" width="3.2" height="7.4" rx="1" fill="#2d2d38"/>`).join('') +
      `<rect x="95.6" y="156.6" width="8.8" height="8" rx="2" fill="#d5dae6" stroke="#7c849a" stroke-width=".8"/><rect x="97.8" y="158.6" width="4.4" height="4" rx="1" fill="#1d1d24"/>` +
      [-1, 1].map((d) => `<path d="${BF.legLine(G, d, (y) => G.lw(y) / 2 - 0.6, 214, 330)}" stroke="#ffffff" stroke-width="1.5" fill="none" opacity=".8" stroke-linecap="round"/>`).join('') });

  reg(['girl'], { key: 'laceboots', slot: 'shoes', name: 'Vysoké šněrovací boty', pal: ['#1d1d24'],
    draw: (c, G) => pair(G, (cx) => {
      const dk = S(c, -0.3), lt = lum(c) > 0.6 ? '#4a3a6a' : '#ffffff';
      return `<path d="M${cx - 9 } 298 L${cx + 9} 298 L${cx + 9.6} 346 Q${cx + 13.6} 348 ${cx + 12.8} 358 Q${cx + 12} 364 ${cx} 364.5 Q${cx - 12} 364 ${cx - 12.8} 358 Q${cx - 13.6} 348 ${cx - 9.6} 346Z" fill="${c}"/>` +
        `<path d="M${cx + 3} 298 L${cx + 9} 298 L${cx + 9.6} 346 Q${cx + 13.6} 348 ${cx + 12.8} 358 Q${cx + 12} 364 ${cx} 364.5Z" fill="#000" opacity=".12"/>` +
        `<path d="M${cx - 9.4} 298 H${cx + 9.4}" stroke="${dk}" stroke-width="3"/>` +
        `<path d="M${cx - 5} 302 V344" stroke="${dk}" stroke-width="3.4" stroke-linecap="round"/>` +
        [304, 311, 318, 325, 332, 339].map((y, i) => `<path d="M${cx - 6.4} ${y} L${cx - 3.6} ${y + 3.4} M${cx - 3.6} ${y} L${cx - 6.4} ${y + 3.4}" stroke="${lt}" stroke-width="1.1" stroke-linecap="round"/>`).join('') +
        `<path d="M${cx - 12.4} 358 Q${cx} 366 ${cx + 12.4} 358 L${cx + 13.4} 364 Q${cx} 370 ${cx - 13.4} 364Z" fill="#fff"/>` +
        `<path d="M${cx - 14} 366 Q${cx - 14.6} 376 ${cx - 8} 377 L${cx + 8} 377 Q${cx + 14.6} 376 ${cx + 14} 366Z" fill="#f2f2f6" stroke="${dk}" stroke-width="1"/><path d="M${cx - 13.4} 369 H${cx + 13.4}" stroke="#c7ccdc" stroke-width="1"/>`;
    }) });

  /* ======================= ŠRÁMY (kombinovatelné, oříznuté siluetou kůže) ======================= */
  const glowPath = (d, c, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.8}" opacity=".2" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const sm = (pts) => curve(pts, false, 'M');
  // větev: z bodu P ve směru (dx,dy) – plynulý oblouk
  const branch = (P, dx, dy, bend = 0.35) => `M${f1(P[0])} ${f1(P[1])} Q${f1(P[0] + dx * 0.5 - dy * bend)} ${f1(P[1] + dy * 0.5 + dx * bend)} ${f1(P[0] + dx)} ${f1(P[1] + dy)}`;
  const masked = (u, G, inner) => `<mask id="sk-${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="400">${BF.skinShapes(G)}</mask><g mask="url(#sk-${u})">${inner}</g>`;
  const unitN = (a, b) => { const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l, -ty / l, tx / l]; };

  const armVein = (G, d, c) => {
    const pts = [], n = 8;
    for (let i = 0; i <= n; i++) {
      const t = 0.03 + 0.94 * (i / n), p = BF.armPt(G, d, t), q = BF.armPt(G, d, Math.min(1, t + 0.03)), r = BF.armPt(G, d, Math.max(0, t - 0.03));
      const [tx, ty, nx, ny] = unitN(r, q), off = Math.sin(i * 1.25 + (d > 0 ? 0 : 1.6)) * G.aw * 0.26;
      pts.push([p[0] + nx * off, p[1] + ny * off, tx, ty, nx, ny]);
    }
    let o = glowPath(sm(pts), c, 1.5), br = '';
    [2, 4, 6].forEach((i, k) => { const p = pts[i], sd = (k % 2 ? -1 : 1); br += branch(p, p[4] * sd * 6 + p[2] * 5, p[5] * sd * 6 + p[3] * 5) + ' '; });
    o += glowPath(br, c, 1);
    // obtáčející oblouky kolem paže
    [0.3, 0.62, 0.9].forEach((t) => { const p = BF.armPt(G, d, t), q = BF.armPt(G, d, Math.min(1, t + 0.03)), r = BF.armPt(G, d, t - 0.03), [tx, ty, nx, ny] = unitN(r, q), h = G.aw * 0.5; o += glowPath(`M${f1(p[0] - nx * h)} ${f1(p[1] - ny * h)} Q${f1(p[0] + tx * 3)} ${f1(p[1] + ty * 3)} ${f1(p[0] + nx * h)} ${f1(p[1] + ny * h)}`, c, 0.8); });
    return o;
  };
  const legVein = (G, d, c) => {
    const pts = []; let o = '', br = '';
    for (let y = 216, i = 0; y <= 346; y += 16, i++) pts.push([100 + d * G.lc(y) + Math.sin(i * 1.2 + (d > 0 ? 0 : 1.5)) * G.lw(y) * 0.2, y, G.lw(y)]);
    o += glowPath(sm(pts), c, 1.5);
    [1, 3, 5].forEach((i, k) => { const p = pts[i], sd = k % 2 ? -1 : 1; br += branch(p, sd * 6.5, 6, 0.3) + ' '; });
    o += glowPath(br, c, 1);
    [250, 300, 340].forEach((y) => { const x = 100 + d * G.lc(y), h = G.lw(y) * 0.46; o += glowPath(`M${f1(x - h)} ${y} Q${f1(x)} ${y + 3.4} ${f1(x + h)} ${y}`, c, 0.8); });
    return o;
  };
  const bArms = (c, G, u) => masked(u, G, armVein(G, -1, c) + armVein(G, 1, c));
  const bLegs = (c, G, u) => masked(u, G, legVein(G, -1, c) + legVein(G, 1, c));
  const bShoulder = (c, G, u) => masked(u, G, [-1, 1].map((d) => {
    const sx = G.sw - 4, a = BF.armPt(G, d, 0.06), b = BF.armPt(G, d, 0.24);
    return glowPath(sm([[100 + d * 9, 97], [100 + d * (sx * 0.55), 99.5], [100 + d * sx, 103], [a[0], a[1] + 2], [b[0] - d * 0.5, b[1]]]), c, 1.4) +
      glowPath(branch([100 + d * (sx * 0.55), 99.5], d * 5, 8, 0.4) + ' ' + branch([100 + d * sx, 103], d * 1, 9, -0.5) + ' ' + branch([100 + d * 18, 98.6], d * 6, -4.5, 0.4) + ' ' + branch([100 + d * 14, 100], d * 3, 9, 0.35), c, 0.95);
  }).join(''));
  const bNeck = (c, G, u) => masked(u, G, glowPath(sm([[100, 88], [98.8, 93], [101.2, 98.5], [100, 105]]), c, 1.4) +
    [-1, 1].map((d) => glowPath(sm([[100 + d * 1.6, 99], [100 + d * 8, 101.2], [100 + d * 16, 100.4], [100 + d * 23, 103.4]]), c, 1.2) +
      glowPath(branch([100 + d * 8, 101.2], d * 3, 7, 0.3) + ' ' + branch([100 + d * 16, 100.4], d * 2, -7, -0.3) + ' ' + branch([100 + d * 5, 96], d * 6, -5, 0.4), c, 0.85)).join(''));
  // obličej (souřadnice hlavy): jen vnější strana tváře a spánek – mimo oči i pusu
  const fFace = (c, G, u) => {
    const rx = (G.head === 'g' ? 26.6 : 27.4) - 0.8;
    return `<mask id="fk-${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="120"><ellipse cx="100" cy="54.5" rx="${rx}" ry="29.7" fill="#fff"/></mask><g mask="url(#fk-${u})">` +
      glowPath('M124.5 40 Q120.5 47 122.6 54 Q124.2 61 120.6 67 Q118.2 72.5 113.4 77.5', c, 1.25) +
      glowPath('M122.6 54 Q126 57 126.5 62 M120.6 67 Q125 69 126 74 M119.6 69.8 Q116 69.6 113 72.6 M123 45 Q119.4 43.6 117.5 40', c, 0.85) +
      glowPath('M107 69 Q112.4 72.2 118.2 68.4', c, 0.8) + `<circle cx="123.8" cy="49" r="0.9" fill="${c}"/><circle cx="117" cy="75.6" r="0.8" fill="${c}"/></g>`;
  };
  const SCARS = [['sarms', 'Paže', bArms], ['sshoulder', 'Ramena', bShoulder], ['sneck', 'Krk a klíční kost', bNeck], ['sface', 'Obličej', null, fFace], ['slegs', 'Nohy', bLegs]];
  const SCAR_PAL = ['#b84dff', '#ff3fa4', '#2f4fd6', '#1d1d24', '#ffc933', '#33e0ff', '#ffffff', '#7cff6b', '#e8383d', '#8e5cf0', '#ff9a3c', '#4a4d58'];
  SCARS.forEach(([key, name, body, face]) => reg(['girl', 'boy'], {
    key, slot: 'scar-' + key, name, head: !!face && !body, pal: SCAR_PAL,
    body: (c, G, u) => (body ? body(c, G, u) : ''),
    face: face ? (c, G, u) => face(c, G, u) : null,
    draw: (c, G, u) => (body ? body(c, G, u + 'i') : '') + (face ? face(c, G, u + 'j') : ''),
    // jen pro ikonku v šuplíku: jemný tělový podklad, ať je šrám čitelný (ořízne ho okraj ikonky)
    icon: (c, G, u) => {
      const skin = BF.skinNow || '#ffdcc4';
      const back = (body ? BF.skinShapes(G).replace(/#fff/g, skin) : '') +
        (face ? `<ellipse cx="100" cy="54.5" rx="26.6" ry="30.5" fill="${skin}"/><ellipse cx="89" cy="59" rx="5.2" ry="5.8" fill="#2a2038"/><ellipse cx="111" cy="59" rx="5.2" ry="5.8" fill="#2a2038"/>` : '');
      return back + (body ? body(c, G, u + 'i') : '') + (face ? face(c, G, u + 'j') : '');
    } }));

  /* ---------- široká paleta barev pro každý kus (12 barev) ---------- */
  BF.ALL_COLORS = ['#1d1d24', '#4a4d58', '#ffffff', '#e8383d', '#7a1f3d', '#1f3a8a', '#8fd0ff', '#8e5cf0', '#ff7fb5', '#ffd23f', '#8fe3c8', '#ff9a3c'];
  ITEMS.forEach((it) => {
    if (it.slot.startsWith('scar-')) return;
    const def = it.pal[0];
    it.pal = [def].concat(BF.ALL_COLORS.filter((c) => c.toLowerCase() !== def.toLowerCase())).slice(0, 12);
  });

  /* ---------- rozdělení do záložek ---------- */
  BF.ITEMS = ITEMS;
  BF.SLOT_Z = { dress: 0, top: 1, outer: 2, bottom: 0, shoes: 0, necklace: 0, bag: 1, watch: 2, hand: 3, glasses: 4, hairacc: 5, hat: 6 };
  BF.TABS = [
    { id: 'tops', name: 'Vršky', slots: ['top', 'outer'] },
    { id: 'bottoms', name: 'Spodky', slots: ['bottom'] },
    { id: 'dresses', name: 'Šaty', slots: ['dress'], only: 'girl' },
    { id: 'shoes', name: 'Boty', slots: ['shoes'] },
    { id: 'acc', name: 'Doplňky', slots: ['necklace', 'bag', 'watch', 'hand', 'glasses', 'hat', 'hairacc'] },
    { id: 'scars', name: 'Šrámy', slots: SCARS.map((x) => 'scar-' + x[0]) },
    { id: 'look', name: 'Vzhled' },
    { id: 'bg', name: 'Pozadí' },
  ];
})();
