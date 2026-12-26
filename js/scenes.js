/* ============================================================
   scenes.js – pozadí za postavičkou (SVG, viewBox 0 0 400 800)
   Podlaha / země je zhruba na y≈570, kde stojí postavička.
   ============================================================ */
(() => {
  'use strict';
  const BF = window.BF;
  const lg = (id, stops, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const rect = (fill) => `<rect width="400" height="800" fill="${fill}"/>`;
  // nenápadné eliptické pódium pod nohama postavičky
  const podium = (rim = '#d9a6e8', tone = '#fff') => `<ellipse cx="200" cy="610" rx="156" ry="30" fill="#4a2f7a" opacity=".10"/><ellipse cx="200" cy="601" rx="148" ry="28" fill="${rim}" opacity=".75"/><ellipse cx="200" cy="592" rx="148" ry="28" fill="${tone}" opacity=".88"/><ellipse cx="200" cy="592" rx="118" ry="21" fill="none" stroke="${rim}" stroke-width="2" opacity=".45"/><ellipse cx="200" cy="588" rx="92" ry="14" fill="#fff" opacity=".55"/>`;
  const flat = (id, a, b, rim) => `<defs>${lg(id, [[0, a], [1, b]])}${rg(id + 'g', [[0, '#fff', 0.7], [1, '#fff', 0]])}</defs>${rect(`url(#${id})`)}<ellipse cx="200" cy="330" rx="260" ry="260" fill="url(#${id}g)"/>${podium(rim)}`;
  const f1 = (n) => Math.round(n * 10) / 10;
  const P = (pts) => pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
  const poly = (pts, fill, extra = '') => `<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;
  const lerp = (a, b, t) => a + (b - a) * t;
  const inter = (a, b, c, d) => {
    const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
    const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  };
  // roh místnosti: dvě stěny sbíhající se v rohu x=cx (výšky: fT/fB v rohu, nTL/nBL na levém okraji, nTR/nBR na pravém)
  const room = (o) => {
    const { cx, fT, fB, nTL, nBL, nTR, nBR } = o;
    const L = (u, v) => { const t = lerp(nTL, fT, u), b = lerp(nBL, fB, u); return [u * cx, t + (b - t) * v]; };
    const R = (u, v) => { const t = lerp(fT, nTR, u), b = lerp(fB, nBR, u); return [cx + u * (400 - cx), t + (b - t) * v]; };
    const qL = (u0, u1, v0, v1) => [L(u0, v0), L(u1, v0), L(u1, v1), L(u0, v1)];
    const qR = (u0, u1, v0, v1) => [R(u0, v0), R(u1, v0), R(u1, v1), R(u0, v1)];
    const vpA = inter([0, nBL], [cx, fB], [0, nTL], [cx, fT]);
    const floor = [[0, nBL], [cx, fB], [400, nBR], [400, 800], [0, 800]];
    const planks = (color, op, n = 18, w = 1.6) => {
      const [vx, vy] = vpA, st = [];
      for (let i = 0; i <= n; i++) st.push(R(i / n, 1));
      for (let y = nBR + 20; y < 900; y += 24) st.push([400, y]);
      let d = '';
      st.forEach(([x, y]) => { const k = (900 - vy) / (y - vy); d += `M${f1(x)} ${f1(y)} L${f1(vx + (x - vx) * k)} ${f1(vy + (y - vy) * k)} `; });
      return `<path d="${d}" stroke="${color}" stroke-width="${w}" opacity="${op}" fill="none"/>`;
    };
    return { L, R, qL, qR, vpA, floor, planks, cx, nBL, nBR, fB };
  };



  const cloud = (x, y, s, o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-18" cy="-9" rx="18" ry="14"/><ellipse cx="10" cy="-14" rx="22" ry="17"/></g>`;
  const sparkles = (pts, col = '#fff') => pts.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8 Q1 -1 8 0 Q1 1 0 8 Q-1 1 -8 0 Q-1 -1 0 -8Z" fill="${col}" opacity=".85"/>`).join('');

  const SCENES = [
    { id: 'pink', name: 'Růžová', svg: flat('sp', '#ffe3f0', '#ffc2dc', '#ff9cc8') },
    { id: 'mint', name: 'Mátová', svg: flat('sm', '#e0fff4', '#b6ecd8', '#7fd4b4') },
    { id: 'lilac', name: 'Levandule', svg: flat('sl', '#f1e6ff', '#d3c2ff', '#b39cf0') },

    { id: 'grad1', name: 'Úsvit', svg: `<defs>${lg('g1', [[0, '#ffd0e4'], [0.5, '#ffe9b8'], [1, '#bfe6ff']], 0.5, 1)}</defs>${rect('url(#g1)')}${sparkles([[60, 120, 1], [330, 200, 1.3], [90, 380, 0.8], [350, 460, 1]])}${podium('#ffb7d0')}` },
    { id: 'grad2', name: 'Galaxie', svg: `<defs>${lg('g2', [[0, '#b7e8ff'], [0.55, '#9ea8ff'], [1, '#d6a4ff']], 0.4, 1)}</defs>${rect('url(#g2)')}${sparkles([[50, 90, 1.2], [320, 150, 0.9], [150, 260, 0.7], [360, 400, 1.2], [60, 470, 0.9], [270, 60, 0.7]])}${podium('#8f8cf0', '#e9e4ff')}` },

    /* ---------- PLÁŽ: popředí (písek, palma, slunečník) / střed (vlny) / dálka (ostrov, obzor) ---------- */
    { id: 'beach',
      name: 'Pláž',
      svg: `<defs>${lg('bs', [[0, '#62c8fb'], [0.62, '#b9ecff'], [1, '#fff1d6']])}${lg('bw1', [[0, '#bff0f4'], [1, '#6fd3ea']])}${lg('bw2', [[0, '#4fc4e6'], [1, '#2aa6d6']])}${lg('bw3', [[0, '#2f9fd0'], [1, '#6fd8e4']])}${lg('bwet', [[0, '#e8c68e'], [1, '#f3d9a6']])}${lg('bd', [[0, '#ffeab9'], [1, '#f2c487']])}${rg('bg', [[0, '#fff3b0', 0.95], [1, '#fff3b0', 0]])}${rg('bhz', [[0, '#fff6d8', 0.9], [1, '#fff6d8', 0]])}<filter id="bblur"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
        <rect width="400" height="800" fill="url(#bs)"/>
        <circle cx="300" cy="170" r="110" fill="url(#bg)"/><circle cx="300" cy="170" r="36" fill="#ffe36a"/>
        ${cloud(80, 120, 1.3)}${cloud(215, 220, 0.9, 0.8)}${cloud(360, 330, 0.7, 0.7)}
        <ellipse cx="200" cy="398" rx="300" ry="46" fill="url(#bhz)"/>
        <g filter="url(#bblur)" opacity=".55"><path d="M40 402 Q100 372 170 400Z" fill="#9fc8d8"/><path d="M250 402 Q300 384 360 402Z" fill="#a9cfdc"/></g>
        <rect y="398" width="400" height="60" fill="url(#bw1)"/>
        <path d="M0 458 Q60 450 120 458 T240 458 T360 458 T480 458 V500 H0Z" fill="url(#bw2)"/>
        <path d="M0 458 Q60 450 120 458 T240 458 T360 458 T480 458" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/>
        <path d="M0 500 Q70 488 140 500 T280 500 T420 500 V540 H0Z" fill="url(#bw3)"/>
        <path d="M0 500 Q70 488 140 500 T280 500 T420 500" stroke="#fff" stroke-width="3.4" fill="none" opacity=".7"/>
        <path d="M270 410 H330 M285 418 H318 M276 428 H326" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>
        <path d="M0 536 Q100 516 200 534 T400 526 V570 H0Z" fill="url(#bwet)"/>
        <path d="M0 536 Q100 516 200 534 T400 526" stroke="#fff" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>
        <path d="M0 560 Q100 540 200 556 T400 548 V800 H0Z" fill="url(#bd)"/>
        <path d="M0 700 Q110 660 220 690 T400 672 V800 H0Z" fill="#e9b777" opacity=".4"/>
        <ellipse cx="200" cy="604" rx="150" ry="22" fill="#b98a4e" opacity=".16"/>
        <g transform="translate(44 690) scale(1.5)"><path d="M0 0 Q4 -34 9 -72 L16 -72 Q10 -34 8 0Z" fill="#a9754a"/><path d="M12 -72 Q-26 -84 -42 -58 M12 -72 Q-6 -108 -34 -98 M12 -72 Q36 -104 62 -84 M12 -72 Q50 -76 64 -48 M12 -72 Q12 -108 30 -112" stroke="#3fae6a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M12 -72 Q-26 -84 -42 -58 M12 -72 Q36 -104 62 -84" stroke="#58c987" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g>
        <ellipse cx="62" cy="694" rx="44" ry="8" fill="#8a5a30" opacity=".18"/>
        <g transform="translate(336 700)"><ellipse cx="0" cy="6" rx="52" ry="8" fill="#8a5a30" opacity=".16"/><path d="M0 -92 V8" stroke="#8a6a4a" stroke-width="5"/><path d="M-62 -84 Q0 -138 62 -84Z" fill="#ff7a8a"/><path d="M-62 -84 Q-30 -112 0 -86 Q30 -112 62 -84" fill="#fff" opacity=".65"/><path d="M-62 -84 Q-31 -100 0 -86" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>
        <g transform="translate(150 752)"><ellipse rx="14" ry="8" fill="#ffd0e0"/><path d="M-10 0 q10 -10 20 0" stroke="#ff9cc2" stroke-width="2" fill="none"/></g>
        <g transform="translate(276 770) rotate(-20)"><path d="M0 -10 L3 -3 11 -3 5 2 7 10 0 5 -7 10 -5 2 -11 -3 -3 -3Z" fill="#ff9a6a"/></g>` },

    /* ---------- POKOJÍČEK: roh místnosti, dvě stěny, podlaha v perspektivě, světlo z okna a lampičky ---------- */
    { id: 'room', name: 'Pokojíček',
      svg: (() => {
        const r = room({ cx: 236, fT: 46, fB: 548, nTL: -30, nBL: 650, nTR: 14, nBR: 600 }), { L, R, qL, qR } = r;
        const stripesL = Array.from({ length: 8 }, (_, i) => poly(qL(i / 8 + 0.03, i / 8 + 0.075, 0, 1), '#fff', 'opacity=".22"')).join('');
        const stripesR = Array.from({ length: 4 }, (_, i) => poly(qR(i / 4 + 0.04, i / 4 + 0.11, 0, 1), '#fff', 'opacity=".22"')).join('');
        const bunting = (side) => { const f = side === 'L' ? L : R; const us = side === 'L' ? [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92] : [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]; const cols = ['#ffd35c', '#ff7aa8', '#8fd3ff', '#9fe0b8']; return us.map((u, i) => { const a = f(u, 0.075), b = f(u + 0.07, 0.075); return poly([a, b, [(a[0] + b[0]) / 2, a[1] + 22]], cols[i % 4], 'opacity=".9"'); }).join(''); };
        const book = (u0, u1, v, h, col) => poly(qR(u0, u1, v - h, v), col);
        return `<defs>${lg('rwl', [[0, '#ffc9de'], [1, '#ffdcea']], 1, 0)}${lg('rwr', [[0, '#ffe3ee'], [1, '#ffd3e5']], 1, 0)}${lg('rfl', [[0, '#e7b98e'], [1, '#f4d2a8']])}${lg('rm', [[0, '#eaf8ff'], [1, '#bfe3f7']])}${lg('rcs', [[0, '#000', 0], [1, '#7a3a5a', 0.16]], 1, 0)}${lg('rcs2', [[0, '#7a3a5a', 0.16], [1, '#000', 0]], 1, 0)}${rg('rrug', [[0, '#ffd0e4', 1], [1, '#ffb7d5', 1]])}${rg('rlamp', [[0, '#fff0b0', 0.95], [1, '#fff0b0', 0]])}${rg('rwin', [[0, '#fffbe0', 0.7], [1, '#fffbe0', 0]])}<filter id="rblur"><feGaussianBlur stdDeviation="6"/></filter><clipPath id="rfc"><polygon points="${P(r.floor)}"/></clipPath></defs>
          <rect width="400" height="800" fill="#fff3f8"/>
          ${poly(qL(0, 1, 0, 1), 'url(#rwl)')}${poly(qR(0, 1, 0, 1), 'url(#rwr)')}${stripesL}${stripesR}
          ${poly(qL(0, 1, 0, 0.035), '#fff', 'opacity=".75"')}${poly(qR(0, 1, 0, 0.035), '#fff', 'opacity=".75"')}
          ${poly(qL(0.93, 1, 0, 1), 'url(#rcs)')}${poly(qR(0, 0.08, 0, 1), 'url(#rcs2)')}
          ${bunting('L')}${bunting('R')}
          <g><!-- okno na levé stěně -->
            ${poly(qL(0.12, 0.64, 0.17, 0.66), '#fff')}${poly(qL(0.15, 0.61, 0.21, 0.62), 'url(#rm)')}
            ${poly(qL(0.37, 0.39, 0.21, 0.62), '#fff')}${poly(qL(0.15, 0.61, 0.405, 0.425), '#fff')}
            ${poly(qL(0.1, 0.2, 0.15, 0.72), '#ffa8cc', 'opacity=".95"')}${poly(qL(0.56, 0.66, 0.15, 0.72), '#ffa8cc', 'opacity=".95"')}
            ${poly(qL(0.1, 0.66, 0.66, 0.7), '#fff')}
          </g>
          <ellipse cx="${L(0.38, 0.42)[0]}" cy="${L(0.38, 0.42)[1]}" rx="120" ry="140" fill="url(#rwin)"/>
          <g><!-- obrázky a polička na pravé stěně -->
            ${poly(qR(0.14, 0.36, 0.14, 0.4), '#fff')}${poly(qR(0.17, 0.33, 0.18, 0.36), '#ffc2dc')}<path d="M${R(0.2, 0.34)[0]} ${R(0.2, 0.34)[1]} L${R(0.25, 0.26)[0]} ${R(0.25, 0.26)[1]} L${R(0.3, 0.32)[0]} ${R(0.3, 0.32)[1]}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
            ${poly(qR(0.46, 0.7, 0.2, 0.36), '#fff')}${poly(qR(0.48, 0.68, 0.23, 0.335), '#cdebff')}
            ${poly(qR(0.1, 0.9, 0.5, 0.525), '#fff')}${poly(qR(0.1, 0.9, 0.525, 0.55), '#e6b98e', 'opacity=".55"')}
            ${book(0.14, 0.18, 0.5, 0.11, '#ff7aa8')}${book(0.185, 0.225, 0.5, 0.14, '#8fd3ff')}${book(0.23, 0.265, 0.5, 0.1, '#ffd35c')}
            <circle cx="${R(0.6, 0.4)[0]}" cy="${R(0.6, 0.4)[1]}" r="15" fill="#8ad8a8"/><path d="M${R(0.6, 0.5)[0]} ${R(0.6, 0.5)[1]} V${R(0.6, 0.4)[1]}" stroke="#49b077" stroke-width="3"/>${poly(qR(0.57, 0.65, 0.44, 0.5), '#ffa8cc')}
          </g>
          <g><!-- nočník s lampičkou -->
            <ellipse cx="${R(0.84, 1)[0]}" cy="${R(0.84, 1)[1] + 6}" rx="46" ry="9" fill="#7a3a5a" opacity=".18"/>
            ${poly(qR(0.74, 0.96, 0.78, 1), '#ffeaf2')}${poly(qR(0.74, 0.96, 0.78, 0.805), '#fff')}${poly(qR(0.78, 0.92, 0.84, 0.94), '#ffd0e4', 'opacity=".9"')}
            <rect x="${R(0.85, 0.7)[0] - 3}" y="${R(0.85, 0.7)[1] - 34}" width="6" height="34" rx="3" fill="#e6b98e"/><path d="M${R(0.85, 0.7)[0] - 18} ${R(0.85, 0.7)[1] - 30} L${R(0.85, 0.7)[0] + 18} ${R(0.85, 0.7)[1] - 30} L${R(0.85, 0.7)[0] + 11} ${R(0.85, 0.7)[1] - 60} L${R(0.85, 0.7)[0] - 11} ${R(0.85, 0.7)[1] - 60}Z" fill="#fff0b8"/>
            <circle cx="${R(0.85, 0.7)[0]}" cy="${R(0.85, 0.7)[1] - 42}" r="70" fill="url(#rlamp)"/>
          </g>
          ${poly(r.floor, 'url(#rfl)')}
          <g clip-path="url(#rfc)">${r.planks('#b98558', 0.32, 18, 1.8)}
            <path d="M40 668 L150 612 L320 706 L190 790Z" fill="#fff" opacity=".2" filter="url(#rblur)"/></g>
          ${poly(qL(0, 1, 0.955, 1.0), '#fff')}${poly(qR(0, 1, 0.955, 1.0), '#fff')}
          <path d="M${L(0, 1)[0]} ${L(0, 1)[1]} L${r.cx} ${r.fB} L400 ${r.nBR}" stroke="#d9b08a" stroke-width="2" fill="none" opacity=".6"/>
          <ellipse cx="200" cy="604" rx="196" ry="46" fill="#7a3a5a" opacity=".1"/><ellipse cx="200" cy="598" rx="190" ry="42" fill="#ffb7d5" opacity=".95"/><ellipse cx="200" cy="596" rx="156" ry="32" fill="url(#rrug)"/><ellipse cx="200" cy="594" rx="118" ry="22" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>`;
      })() },

    /* ---------- MĚSTO: ulice v perspektivě, domy po stranách, zjemněné budovy v dálce ---------- */
    { id: 'street', name: 'Město',
      svg: (() => {
        const vp = [200, 468];
        const side = (s) => { // s = -1 levá, +1 pravá strana ulice
          const X = (x) => (s < 0 ? x : 400 - x);
          const top0 = [X(-40), s < 0 ? 110 : 150], base0 = [X(-40), s < 0 ? 690 : 700], farX = 150;
          const lineY = (p, x) => vp[1] + (p[1] - vp[1]) * ((x - vp[0]) / (p[0] - vp[0]));
          const xs = (u) => lerp(-40, farX, u), px = (u) => X(xs(u));
          const topAt = (u) => lineY([-40, top0[1]], xs(u)), baseAt = (u) => lineY([-40, base0[1]], xs(u));
          const pt = (u, v) => [px(u), topAt(u) + (baseAt(u) - topAt(u)) * v];
          let o = poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], s < 0 ? 'url(#tb1)' : 'url(#tb2)');
          const bk = Array.from({ length: 10 }, (_, k) => 1 - Math.pow(0.8, k));
          for (let k = 0; k < bk.length - 1; k++) {
            for (let row = 0; row < 7; row++) {
              const v0 = 0.08 + row * 0.115, lit = ((k * 7 + row * 3 + (s < 0 ? 1 : 4)) % 5) < 2;
              o += poly([pt(bk[k] + 0.012, v0), pt(bk[k + 1] - 0.012, v0), pt(bk[k + 1] - 0.012, v0 + 0.075), pt(bk[k] + 0.012, v0 + 0.075)], lit ? '#ffdf94' : '#3a2f6a', lit ? 'opacity=".95"' : 'opacity=".7"');
            }
          }
          o += poly([pt(0, 0.94), pt(1, 0.94), pt(1, 1), pt(0, 1)], '#2f2656', 'opacity=".5"');
          return o;
        };
        const curveL = (y) => 200 + (60 - 200) * ((y - 468) / 332), curveR = (y) => 200 + (340 - 200) * ((y - 468) / 332);
        const zebra = Array.from({ length: 9 }, (_, i) => { const f0 = 0.06 + i * 0.105, f1_ = f0 + 0.06, y0 = 660, y1 = 724; const x = (y, f) => curveL(y) + f * (curveR(y) - curveL(y)); return poly([[x(y0, f0), y0], [x(y0, f1_), y0], [x(y1, f1_), y1], [x(y1, f0), y1]], '#fff', 'opacity=".55"'); }).join('');
        const dash = [[0.1, 0.17], [0.27, 0.38], [0.5, 0.65], [0.8, 1.02]].map(([t0, t1]) => { const y0 = 468 + 332 * t0, y1 = 468 + 332 * t1; return poly([[200 - 1 - 7 * t0, y0], [200 + 1 + 7 * t0, y0], [200 + 1 + 7 * t1, y1], [200 - 1 - 7 * t1, y1]], '#ffe9a8', 'opacity=".7"'); }).join('');
        const lamp = (s, t) => { const y = 468 + 332 * t, x = 200 + s * (-(200 - 60) * -1 * 0 + 0) ; const bx = 200 + s * (140 + 70) * t * 0.85 + 0; const h = 230 * t; return `<g><circle cx="${bx}" cy="${y - h}" r="${46 * t + 8}" fill="url(#tlamp)"/><rect x="${bx - 3 * t - 1}" y="${y - h}" width="${6 * t + 2}" height="${h}" rx="2" fill="#3a2f62"/><circle cx="${bx - s * 9 * t}" cy="${y - h}" r="${8 * t + 2}" fill="#ffe08a"/></g>`; };
        return `<defs>${lg('ts', [[0, '#6a58b8'], [0.42, '#f08aac'], [0.72, '#ffc08a'], [1, '#ffe2ad']])}${lg('tr', [[0, '#7a7298'], [1, '#4a4468']])}${lg('tsw', [[0, '#9a92b8'], [1, '#7a7098']])}${lg('tb1', [[0, '#5a4a92'], [1, '#3f3470']], 1, 0)}${lg('tb2', [[0, '#6c5aa6'], [1, '#4a3c80']], 0, 0)}${lg('thz', [[0, '#ffe2ad', 0], [1, '#ffd0a0', 0.85]])}${rg('tsun', [[0, '#fff0b8', 1], [0.55, '#ffd08a', 0.45], [1, '#ffb98a', 0]])}${rg('tlamp', [[0, '#ffe9a0', 0.8], [1, '#ffe9a0', 0]])}<filter id="tfar"><feGaussianBlur stdDeviation="3"/></filter><filter id="tb"><feGaussianBlur stdDeviation="6"/></filter></defs>
          <rect width="400" height="620" fill="url(#ts)"/>
          <circle cx="200" cy="452" r="130" fill="url(#tsun)"/><circle cx="200" cy="448" r="44" fill="#fff0b8" opacity=".95"/>
          <g filter="url(#tb)" opacity=".7">${cloud(300, 150, 1.4, 0.35)}${cloud(80, 220, 1.1, 0.3)}</g>
          ${sparkles([[60, 70, 0.7], [310, 96, 0.9], [220, 40, 0.6], [350, 210, 0.6]], '#fff')}
          <g filter="url(#tfar)" opacity=".55">${[[128, 392, 34, 90], [156, 372, 26, 110], [176, 400, 30, 82], [214, 380, 36, 100], [244, 398, 26, 84], [264, 366, 28, 114]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#8f7cc0"/>`).join('')}</g>
          <rect y="440" width="400" height="60" fill="url(#thz)"/>
          ${poly([[vp[0], vp[1]], [-40, 690], [-40, 800], [60, 800]], 'url(#tsw)')}${poly([[vp[0], vp[1]], [440, 700], [440, 800], [340, 800]], 'url(#tsw)')}
          ${poly([vp, [60, 800], [340, 800]], 'url(#tr)')}
          ${poly([vp, [60, 800], [74, 800]], '#fff', 'opacity=".25"')}${poly([vp, [326, 800], [340, 800]], '#fff', 'opacity=".25"')}
          ${side(-1)}${side(1)}${zebra}${dash}
          <rect y="468" width="400" height="90" fill="url(#thz)" opacity=".7"/>
          ${lamp(-1, 0.42)}${lamp(1, 0.42)}${lamp(-1, 0.86)}
          <ellipse cx="200" cy="606" rx="120" ry="20" fill="#ffcf9a" opacity=".2"/>`;
      })() },

    /* ---------- LOUKA: vrstvené kopce, mlha v dálce, cesta a květiny rostoucí směrem do popředí ---------- */
    { id: 'meadow', name: 'Louka',
      svg: (() => {
        const flower = (x, y, c) => { const s = 0.55 + ((y - 520) / 280) * 1.1; return `<g transform="translate(${x} ${y}) scale(${f1(s)})"><path d="M0 0 V24" stroke="#3fae6a" stroke-width="2.6"/><path d="M0 14 q8 -6 12 -2" stroke="#3fae6a" stroke-width="2" fill="none"/><g fill="${c}"><circle cy="-5" r="4.6"/><circle cy="5" r="4.6"/><circle cx="-5" r="4.6"/><circle cx="5" r="4.6"/></g><circle r="3.4" fill="#ffd35c"/></g>`; };
        const tuft = (x, y) => { const s = 0.6 + ((y - 520) / 280); return `<path transform="translate(${x} ${y}) scale(${f1(s)})" d="M-8 0 Q-6 -14 -3 -18 Q-2 -8 0 0 Q2 -12 7 -20 Q7 -8 8 0Z" fill="#3fae6a" opacity=".8"/>`; };
        return `<defs>${lg('ms', [[0, '#80d0ff'], [0.65, '#d9f2ff'], [1, '#fff4d8']])}${lg('mh1', [[0, '#c4e6dc'], [1, '#e0f3e8']])}${lg('mh2', [[0, '#a7dcb8'], [1, '#c4ecc8']])}${lg('mh3', [[0, '#8fdb8a'], [1, '#6fcf7c']])}${lg('mg', [[0, '#7fd77b'], [1, '#4fb865']])}${lg('mp', [[0, '#f6ead0'], [1, '#e8d3a2']])}${rg('mgl', [[0, '#fff6b0', 0.95], [1, '#fff6b0', 0]])}</defs>
          <rect width="400" height="600" fill="url(#ms)"/><circle cx="80" cy="140" r="95" fill="url(#mgl)"/><circle cx="80" cy="140" r="34" fill="#ffe36a"/>
          ${cloud(260, 120, 1.3)}${cloud(340, 240, 0.9, 0.85)}${cloud(160, 310, 0.8, 0.8)}
          <path d="M0 440 Q80 400 170 436 T340 420 T480 440 V560 H0Z" fill="url(#mh1)"/>
          <path d="M0 470 Q100 428 210 466 T400 450 V600 H0Z" fill="url(#mh2)"/>
          <g transform="translate(300 438)"><rect x="-3" y="0" width="6" height="22" fill="#8a6a4a"/><circle cy="-6" r="20" fill="#5fbf78"/><circle cx="-10" cy="2" r="13" fill="#6fcf88"/></g><g transform="translate(96 450) scale(.8)"><rect x="-3" y="0" width="6" height="22" fill="#8a6a4a"/><circle cy="-6" r="20" fill="#5fbf78"/><circle cx="10" cy="2" r="13" fill="#6fcf88"/></g>
          <path d="M0 506 Q110 468 230 502 T400 492 V800 H0Z" fill="url(#mh3)"/>
          <path d="M0 540 Q120 506 250 536 T400 526 V800 H0Z" fill="url(#mg)"/>
          <path d="M206 522 Q198 560 180 600 Q140 700 60 800 H340 Q290 700 236 600 Q214 558 210 522Z" fill="url(#mp)" opacity=".65"/>
          <ellipse cx="200" cy="604" rx="140" ry="22" fill="#2f7a48" opacity=".16"/>
          ${[[40, 600, '#ff7aa8'], [118, 566, '#fff'], [300, 570, '#ff9cc2'], [350, 612, '#ffd35c'], [70, 690, '#ffd35c'], [330, 700, '#c9a6ff'], [24, 760, '#fff'], [372, 770, '#ff7aa8'], [150, 740, '#ff9cc2'], [260, 750, '#fff'], [90, 640, '#c9a6ff'], [280, 640, '#fff']].map(([x, y, c]) => flower(x, y, c)).join('')}
          ${[[20, 580], [150, 600], [330, 590], [250, 540], [60, 720], [300, 730], [190, 780]].map(([x, y]) => tuft(x, y)).join('')}
          <g transform="translate(300 400)"><ellipse rx="8" ry="5" transform="rotate(-30)" fill="#ff9cc2"/><ellipse cx="9" rx="8" ry="5" transform="rotate(30 9 0)" fill="#c9a6ff"/></g>`;
      })() },

    /* ---------- MÓDNÍ MOLO: perspektivní podlaha, kužely světla, lesk pod nohama ---------- */
    { id: 'runway', name: 'Módní molo',
      svg: (() => {
        const vp = [200, 470];
        const at = (f, y) => { const xl = 200 + (-30 - 200) * ((y - 470) / 330), xr = 200 + (430 - 200) * ((y - 470) / 330); return [xl + f * (xr - xl), y]; };
        const edgeL = [vp, [-30, 800]], edgeR = [vp, [430, 800]];
        const lines = [0.2, 0.4, 0.6, 0.8].map((f) => `<path d="M${vp[0]} ${vp[1]} L${f1(at(f, 800)[0])} 800" stroke="#c8a6ff" stroke-width="1.4" opacity=".35"/>`).join('');
        const cross = Array.from({ length: 9 }, (_, k) => { const y = 470 + 330 * Math.pow((k + 1) / 9, 1.8); return `<path d="M${f1(at(0, y)[0])} ${f1(y)} H${f1(at(1, y)[0])}" stroke="#c8a6ff" stroke-width="${f1(0.6 + (y - 470) / 160)}" opacity=".3"/>`; }).join('');
        return `<defs>${lg('rb', [[0, '#1f1248'], [0.6, '#3a2270'], [1, '#6a3aa8']])}${lg('rcone', [[0, '#fff', 0.6], [1, '#fff', 0]])}${lg('rfloor', [[0, '#6a46b0'], [1, '#c8a6ff']])}${lg('rside', [[0, '#2a1858'], [1, '#150a38']])}${lg('rpanel', [[0, '#ff9ccd', 0.9], [1, '#7a5cf0', 0.5]])}${rg('rglow', [[0, '#ff9ccd', 0.6], [1, '#ff9ccd', 0]])}${rg('rpool', [[0, '#fff', 0.55], [1, '#fff', 0]])}${lg('rrefl', [[0, '#fff', 0.35], [1, '#fff', 0]])}<filter id="rbl"><feGaussianBlur stdDeviation="7"/></filter><filter id="rbl2"><feGaussianBlur stdDeviation="3"/></filter></defs>
          <rect width="400" height="800" fill="url(#rb)"/>
          <g>${Array.from({ length: 9 }, (_, i) => `<rect x="${12 + i * 44}" y="120" width="30" height="340" rx="6" fill="url(#rpanel)" opacity="${i % 2 ? 0.5 : 0.8}"/>`).join('')}</g>
          <rect y="440" width="400" height="40" fill="#ff9ccd" opacity=".3" filter="url(#rbl)"/>
          <g filter="url(#rbl)">${[70, 200, 330].map((x, i) => `<path d="M${x - 8} 20 L${x - 70 + i * 6} 600 L${x + 70 + i * 6} 600 L${x + 8} 20Z" fill="url(#rcone)" opacity=".42"/>`).join('')}</g>
          ${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + i * 33}" cy="24" r="6" fill="${i % 2 ? '#ff8ab4' : '#ffd96a'}"/><circle cx="${20 + i * 33}" cy="24" r="15" fill="${i % 2 ? '#ff8ab4' : '#ffd96a'}" opacity=".22"/>`).join('')}
          ${poly([vp, [-30, 800], [-200, 800], [-200, 470]], 'url(#rside)')}${poly([vp, [430, 800], [600, 800], [600, 470]], 'url(#rside)')}
          ${poly([vp, [-30, 800], [430, 800]], 'url(#rfloor)')}${lines}${cross}
          <path d="M${vp[0]} ${vp[1]} L-30 800" stroke="#ff9ccd" stroke-width="3.5" opacity=".95"/><path d="M${vp[0]} ${vp[1]} L430 800" stroke="#ff9ccd" stroke-width="3.5" opacity=".95"/>
          <path d="M${vp[0]} ${vp[1]} L-30 800 M${vp[0]} ${vp[1]} L430 800" stroke="#ff9ccd" stroke-width="9" opacity=".25" filter="url(#rbl2)"/>
          <g filter="url(#rbl2)">${[[200, 640, 150, 26], [110, 560, 80, 14], [300, 540, 80, 14]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rpool)"/>`).join('')}</g>
          <ellipse cx="200" cy="614" rx="260" ry="90" fill="url(#rglow)"/>
          <ellipse cx="200" cy="606" rx="130" ry="22" fill="#2a1250" opacity=".28"/>
          <ellipse cx="200" cy="600" rx="112" ry="17" fill="#fff" opacity=".2"/><rect x="170" y="604" width="60" height="150" fill="url(#rrefl)" opacity=".5" filter="url(#rbl2)"/>
          ${sparkles([[60, 130, 1.1], [340, 170, 1.2], [120, 300, 0.7], [300, 380, 0.9]], '#ffd1ea')}
          <g opacity=".55" filter="url(#rbl2)" fill="#12082e">${[[-10, 760], [40, 790], [380, 760], [420, 790], [350, 800]].map(([x, y]) => `<circle cx="${x}" cy="${y - 36}" r="17"/><rect x="${x - 26}" y="${y - 20}" width="52" height="70" rx="22"/>`).join('')}</g>`;
      })() },

    /* ---------- VÁNOCE: obývací pokoj v rohu, oblouk dveří vlevo, knihovna za stromkem ---------- */
    { id: 'xmas', name: 'Vánoce',
      svg: (() => {
        const r = room({ cx: 186, fT: 34, fB: 552, nTL: -40, nBL: 642, nTR: 2, nBR: 612 }), { L, R, qL, qR } = r;
        const tier = (y0, w, h) => `<path d="M300 ${y0} Q${300 + w * 0.5} ${y0 + h * 0.5} ${300 + w} ${y0 + h} Q300 ${y0 + h + 16} ${300 - w} ${y0 + h} Q${300 - w * 0.5} ${y0 + h * 0.5} 300 ${y0}Z" fill="url(#xt)"/><path d="M${300 - w * 0.86} ${y0 + h * 0.92} Q300 ${y0 + h + 8} ${300 + w * 0.86} ${y0 + h * 0.92}" stroke="#58b57e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
        const bauble = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".6"/><rect x="${x - 2}" y="${y - r - 3}" width="4" height="4" rx="2" fill="#ffd35c"/>`;
        const light = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="url(#xg)"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fff6c0"/>`;
        const bookRow = (u0, u1, vShelf, seed) => { const cols = ['#e8585f', '#4f86c6', '#ffd35c', '#6bbf8a', '#b58cff', '#ff9a6a', '#f4ece0']; let o = '', u = u0, i = seed; while (u < u1 - 0.04) { const w = 0.026 + ((i * 7) % 4) * 0.007, h = 0.1 + ((i * 11) % 5) * 0.012; o += poly(qR(u, u + w, vShelf - h, vShelf), cols[i % cols.length]) + poly(qR(u + w * 0.15, u + w * 0.85, vShelf - h + 0.02, vShelf - h + 0.032), '#fff', 'opacity=".45"'); u += w + 0.004; i++; } return o; };
        const arch = (pad) => { const pts = [L(0.2 - pad, 1), L(0.2 - pad, 0.34), L(0.26, 0.2 - pad), L(0.45, 0.14 - pad), L(0.64, 0.2 - pad), L(0.7 + pad, 0.34), L(0.7 + pad, 1)]; return `M${f1(pts[0][0])} ${f1(pts[0][1])} L${f1(pts[1][0])} ${f1(pts[1][1])} ${BF.curve(pts.slice(1, 6), false, 'L')} L${f1(pts[6][0])} ${f1(pts[6][1])}Z`; };
        const shelves = [0.27, 0.45, 0.63, 0.81, 0.985];
        return `<defs>${lg('xwl', [[0, '#ffe6c4'], [1, '#fff1da']], 1, 0)}${lg('xwr', [[0, '#fff4df'], [1, '#ffe3bb']], 1, 0)}${lg('xf', [[0, '#e6c08a'], [1, '#f6dcae']])}${lg('xt', [[0, '#37a066'], [1, '#1f6b44']])}${lg('xsh', [[0, '#ecca94'], [1, '#d9ac70']])}${lg('xhall', [[0, '#f1cf9e'], [1, '#ffe9c8']])}${lg('xcs', [[0, '#000', 0], [1, '#8a5a20', 0.18]], 1, 0)}${lg('xcs2', [[0, '#8a5a20', 0.18], [1, '#000', 0]], 1, 0)}${rg('xg', [[0, '#fff1a8', 0.95], [1, '#fff1a8', 0]])}${rg('xwarm', [[0, '#ffd88a', 0.6], [1, '#ffd88a', 0]])}${rg('xstar', [[0, '#ff8a8a', 0.8], [1, '#ff8a8a', 0]])}${rg('xhl', [[0, '#fff2b8', 0.9], [1, '#fff2b8', 0]])}<filter id="xblur"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="xfc"><polygon points="${P(r.floor)}"/></clipPath></defs>
          <rect width="400" height="800" fill="#fff6e6"/>
          ${poly(qL(0, 1, 0, 1), 'url(#xwl)')}${poly(qR(0, 1, 0, 1), 'url(#xwr)')}
          ${poly(qL(0.93, 1, 0, 1), 'url(#xcs)')}${poly(qR(0, 0.08, 0, 1), 'url(#xcs2)')}
          ${poly(qL(0, 1, 0, 0.035), '#fff', 'opacity=".8"')}${poly(qR(0, 1, 0, 0.035), '#fff', 'opacity=".8"')}
          <ellipse cx="290" cy="360" rx="230" ry="300" fill="url(#xwarm)"/>
          <path d="${arch(0.03)}" fill="#fff9ec"/><path d="${arch(0)}" fill="url(#xhall)"/>
          <ellipse cx="${L(0.45, 0.62)[0]}" cy="${L(0.45, 0.62)[1]}" rx="40" ry="70" fill="url(#xhl)"/>
          <path d="M${L(0.2, 1)[0] + 4} ${L(0.2, 1)[1]} V${L(0.2, 0.4)[1]}" stroke="#fff" stroke-width="3" opacity=".25"/>
          <path d="M${L(0.02, 0.06)[0]} ${L(0.02, 0.06)[1]} Q${L(0.25, 0.14)[0]} ${L(0.25, 0.14)[1] + 18} ${L(0.5, 0.1)[0]} ${L(0.5, 0.1)[1] + 6} T${L(0.97, 0.1)[0]} ${L(0.97, 0.1)[1]}" stroke="#3a9a62" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
          ${[[0.1, 0.1], [0.3, 0.16], [0.5, 0.115], [0.75, 0.115], [0.93, 0.105]].map(([u, v], i) => `<circle cx="${L(u, v)[0]}" cy="${L(u, v)[1] + 4}" r="9" fill="url(#xg)"/><circle cx="${L(u, v)[0]}" cy="${L(u, v)[1] + 4}" r="3" fill="#fff6c0"/>`).join('')}
          <!-- knihovna na pravé stěně (v perspektivě) -->
          ${poly(qR(0.06, 0.84, 0.05, 1), 'url(#xsh)')}${poly(qR(0.085, 0.815, 0.075, 0.985), '#cf9f62')}
          ${shelves.map((v, i) => poly(qR(0.085, 0.815, v, v + 0.022), '#e6c08a') + bookRow(0.1, 0.8, v, i * 3 + 1)).join('')}
          ${poly(qR(0.1, 0.18, 0.04, 0.1), '#fff')}
          <circle cx="${R(0.7, 0.215)[0]}" cy="${R(0.7, 0.215)[1]}" r="10" fill="#7fcf9f"/>${poly(qR(0.68, 0.72, 0.225, 0.27), '#ff9a6a')}
          ${poly(qR(0.12, 0.2, 0.18, 0.27), '#fff')}${poly(qR(0.13, 0.19, 0.19, 0.26), '#ffc9dc')}
          <ellipse cx="318" cy="352" rx="120" ry="205" fill="#5a3410" opacity=".2" filter="url(#xblur)"/>
          ${poly(r.floor, 'url(#xf)')}
          <g clip-path="url(#xfc)">${r.planks('#b9895a', 0.38, 20, 1.8)}<path d="M20 700 L130 640 L230 760 L100 800Z" fill="#fff" opacity=".18" filter="url(#xblur)"/></g>
          ${poly(qL(0, 1, 0.955, 1), '#fff')}${poly(qR(0, 1, 0.955, 1), '#fff')}
          <path d="M${L(0, 1)[0]} ${L(0, 1)[1]} L${r.cx} ${r.fB} L400 ${r.nBR}" stroke="#d9b88a" stroke-width="2" fill="none" opacity=".6"/>
          <ellipse cx="300" cy="566" rx="140" ry="22" fill="#5a3410" opacity=".22" filter="url(#xblur)"/><ellipse cx="300" cy="560" rx="104" ry="14" fill="#7a4a20" opacity=".22"/>

          ${tier(150, 52, 96)}${tier(214, 76, 108)}${tier(290, 98, 118)}${tier(374, 118, 130)}
          <rect x="274" y="520" width="52" height="40" rx="12" fill="#d9434d"/><rect x="274" y="520" width="52" height="10" rx="5" fill="#ef6a72"/>
          <path d="M262 214 Q300 236 340 212 M236 296 Q300 326 366 292 M206 388 Q300 424 396 384" stroke="#ffd35c" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
          ${bauble(284, 196, 8, '#e8383d')}${bauble(322, 256, 8.5, '#ffd35c')}${bauble(262, 300, 9, '#e8383d')}${bauble(344, 330, 9, '#ffd35c')}${bauble(290, 360, 9, '#ffd35c')}${bauble(238, 408, 10, '#e8383d')}${bauble(316, 420, 10, '#e8383d')}${bauble(372, 424, 10, '#ffd35c')}${bauble(270, 470, 10, '#ffd35c')}${bauble(342, 478, 10, '#e8383d')}
          ${[[290, 176], [316, 222], [272, 252], [338, 288], [252, 330], [306, 346], [364, 380], [226, 436], [292, 452], [352, 450], [260, 492], [320, 500]].map(([x, y]) => light(x, y)).join('')}
          <circle cx="300" cy="120" r="42" fill="url(#xstar)"/><path transform="translate(300 126) scale(2.9)" d="M0 -8 L2.4 -2.6 8 -2.2 3.8 1.6 5 7 0 4.2 -5 7 -3.8 1.6 -8 -2.2 -2.4 -2.6Z" fill="#e8383d" stroke="#ff8a8a" stroke-width=".8" stroke-linejoin="round"/>
          <rect x="344" y="524" width="48" height="36" rx="8" fill="#e8383d"/><rect x="364" y="524" width="8" height="36" fill="#ffd35c"/><path d="M368 524 q-12 -14 -18 -4 q6 8 18 4 q12 -14 18 -4 q-6 8 -18 4" fill="#ffd35c"/>
          <rect x="226" y="534" width="38" height="28" rx="7" fill="#4f86c6"/><rect x="242" y="534" width="7" height="28" fill="#fff"/>`;
      })() },
  ];
  BF.SCENES = SCENES;
})();
