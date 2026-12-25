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
  const flat = (id, a, b, floor) => `<defs>${lg(id, [[0, a], [1, b]])}${rg(id + 'g', [[0, '#fff', 0.7], [1, '#fff', 0]])}</defs>${rect(`url(#${id})`)}
    <ellipse cx="200" cy="585" rx="190" ry="40" fill="${floor}" opacity=".55"/><ellipse cx="200" cy="330" rx="260" ry="260" fill="url(#${id}g)"/>`;

  const cloud = (x, y, s, o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-18" cy="-9" rx="18" ry="14"/><ellipse cx="10" cy="-14" rx="22" ry="17"/></g>`;
  const sparkles = (pts, col = '#fff') => pts.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8 Q1 -1 8 0 Q1 1 0 8 Q-1 1 -8 0 Q-1 -1 0 -8Z" fill="${col}" opacity=".85"/>`).join('');

  const SCENES = [
    { id: 'pink', name: 'Růžová', svg: flat('sp', '#ffe3f0', '#ffc2dc', '#fff') },
    { id: 'mint', name: 'Mátová', svg: flat('sm', '#e0fff4', '#b6ecd8', '#fff') },
    { id: 'lilac', name: 'Levandule', svg: flat('sl', '#f1e6ff', '#d3c2ff', '#fff') },

    { id: 'grad1', name: 'Úsvit', svg: `<defs>${lg('g1', [[0, '#ffd0e4'], [0.5, '#ffe9b8'], [1, '#bfe6ff']], 0.5, 1)}</defs>${rect('url(#g1)')}${sparkles([[60, 120, 1], [330, 200, 1.3], [90, 380, 0.8], [350, 460, 1]])}<ellipse cx="200" cy="590" rx="170" ry="30" fill="#fff" opacity=".4"/>` },
    { id: 'grad2', name: 'Galaxie', svg: `<defs>${lg('g2', [[0, '#b7e8ff'], [0.55, '#9ea8ff'], [1, '#d6a4ff']], 0.4, 1)}</defs>${rect('url(#g2)')}${sparkles([[50, 90, 1.2], [320, 150, 0.9], [150, 260, 0.7], [360, 400, 1.2], [60, 470, 0.9], [270, 60, 0.7]])}<ellipse cx="200" cy="590" rx="170" ry="30" fill="#fff" opacity=".35"/>` },

    { id: 'beach', name: 'Pláž',
      svg: `<defs>${lg('bs', [[0, '#7fd4ff'], [1, '#e8f8ff']])}${lg('bw', [[0, '#35b8e6'], [1, '#8fe6f0']])}${lg('bd', [[0, '#ffe9b8'], [1, '#f6cf8c']])}${rg('bg', [[0, '#fff6b0', 0.9], [1, '#fff6b0', 0]])}</defs>
        <rect width="400" height="420" fill="url(#bs)"/><circle cx="310" cy="140" r="90" fill="url(#bg)"/><circle cx="310" cy="140" r="38" fill="#ffe36a"/>
        ${cloud(90, 110, 1.2)}${cloud(220, 210, 0.9, 0.8)}${cloud(350, 300, 0.7, 0.7)}
        <rect y="410" width="400" height="130" fill="url(#bw)"/>
        <path d="M0 430 Q50 420 100 430 T200 430 T300 430 T400 430" stroke="#fff" stroke-width="2.5" fill="none" opacity=".6"/><path d="M0 462 Q50 452 100 462 T200 462 T300 462 T400 462" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>
        <path d="M290 410 L300 405 L312 410Z" fill="#fff" opacity=".7"/>
        <path d="M0 520 Q100 505 200 520 T400 515 V800 H0Z" fill="url(#bd)"/>
        <path d="M0 520 Q100 505 200 520 T400 515" stroke="#fff" stroke-width="6" fill="none" opacity=".75"/>
        <g transform="translate(40 600)"><path d="M0 0 L6 -50 L12 0Z" fill="#a9754a"/><path d="M6 -50 Q-30 -62 -44 -40 M6 -50 Q-10 -80 -34 -70 M6 -50 Q30 -82 52 -64 M6 -50 Q40 -52 54 -32" stroke="#3fae6a" stroke-width="9" fill="none" stroke-linecap="round"/></g>
        <g transform="translate(340 640)"><path d="M0 -70 V10" stroke="#8a6a4a" stroke-width="4"/><path d="M-50 -66 Q0 -110 50 -66Z" fill="#ff7a8a"/><path d="M-50 -66 Q-25 -90 0 -68 Q25 -90 50 -66" fill="#fff" opacity=".6"/></g>
        <ellipse cx="120" cy="700" rx="14" ry="8" fill="#ffd0e0"/><path d="M110 700 q10 -10 20 0" stroke="#ff9cc2" stroke-width="2" fill="none"/>` },

    { id: 'room', name: 'Pokojíček',
      svg: `<defs>${lg('rw', [[0, '#ffe9f2'], [1, '#ffd3e6']])}${lg('rf', [[0, '#f0c9a2'], [1, '#e2ac80']])}${lg('rm', [[0, '#eaf8ff'], [1, '#c4e6f8']])}${lg('rfade', [[0, '#fff', 0], [1, '#fff', 0.9]])}${rg('rrug', [[0, '#ffd0e4', 1], [1, '#ffb7d5', 1]])}<filter id="rblur"><feGaussianBlur stdDeviation="5"/></filter></defs>
        <rect width="400" height="800" fill="url(#rw)"/>
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 62 - 10}" y="-20" width="30" height="590" rx="15" fill="#fff" opacity=".28"/>`).join('')}
        <rect y="540" width="400" height="260" fill="url(#rf)"/>${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${580 + i * 46} Q200 ${572 + i * 46} 400 ${580 + i * 46}" stroke="#c28f63" stroke-width="2" fill="none" opacity=".25" stroke-linecap="round"/>`).join('')}
        <rect y="512" width="400" height="34" fill="url(#rfade)"/>
        <g><rect x="22" y="150" width="108" height="372" rx="54" fill="#f6d27c"/><rect x="31" y="159" width="90" height="354" rx="45" fill="url(#rm)"/><path d="M54 192 Q76 260 98 336" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".4"/><path d="M44 270 Q66 330 88 404" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".3"/></g>
        <g><rect x="268" y="138" width="114" height="136" rx="20" fill="#fff"/><rect x="277" y="147" width="96" height="118" rx="14" fill="#cdebff"/><path d="M325 150 V262 M280 205 H370" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
          <path d="M258 128 Q296 152 292 284 Q276 290 258 284Z M392 128 Q354 152 358 284 Q374 290 392 284Z" fill="#ffa8cc"/><rect x="268" y="272" width="114" height="12" rx="6" fill="#fff"/></g>
        <path d="M0 66 Q100 112 200 70 T400 66" stroke="#b9895e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${[20, 70, 120, 170, 220, 270, 320, 370].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 100 : 84}" r="6" fill="${['#ffd35c', '#ff7aa8', '#8fd3ff', '#9fe0b8'][i % 4]}"/><circle cx="${x}" cy="${i % 2 ? 100 : 84}" r="15" fill="${['#ffd35c', '#ff7aa8', '#8fd3ff', '#9fe0b8'][i % 4]}" opacity=".22"/>`).join('')}
        <rect x="288" y="338" width="96" height="12" rx="6" fill="#fff"/><rect x="304" y="304" width="24" height="34" rx="9" fill="#ffa8cc"/><circle cx="352" cy="320" r="16" fill="#8ad8a8"/><path d="M352 336 V314 M345 316 q7 -11 14 0" stroke="#49b077" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="200" cy="578" rx="190" ry="42" fill="#ffb7d5" opacity=".9"/><ellipse cx="200" cy="578" rx="154" ry="31" fill="url(#rrug)"/>` },

    { id: 'street', name: 'Město',
      svg: `<defs>${lg('ts', [[0, '#6a58b8'], [0.42, '#f08aac'], [0.72, '#ffc08a'], [1, '#ffe2ad']])}${lg('tr', [[0, '#6a6288'], [1, '#4a4468']])}${lg('tb1', [[0, '#5a4a92'], [1, '#3f3470']])}${lg('tb2', [[0, '#6c5aa6'], [1, '#4a3c80']])}${lg('thz', [[0, '#ffe2ad', 0], [1, '#ffd0a0', 0.8]])}${rg('tsun', [[0, '#fff0b8', 1], [0.55, '#ffd98a', 0.9], [1, '#ffd98a', 0]])}${rg('tlamp', [[0, '#ffe9a0', 0.9], [1, '#ffe9a0', 0]])}<filter id="tb"><feGaussianBlur stdDeviation="3"/></filter></defs>
        <rect width="400" height="600" fill="url(#ts)"/>
        <circle cx="132" cy="430" r="120" fill="url(#tsun)"/><circle cx="132" cy="430" r="52" fill="#fff0b8" opacity=".95"/>
        <g filter="url(#tb)" opacity=".7">${cloud(300, 150, 1.4, 0.35)}${cloud(80, 220, 1.1, 0.3)}</g>
        ${sparkles([[60, 70, 0.7], [310, 96, 0.9], [220, 40, 0.6], [350, 210, 0.6]], '#fff')}
        ${[[-14, 330, 90, 260, 0], [70, 268, 70, 330, 1], [128, 360, 92, 240, 0], [216, 300, 64, 300, 1], [270, 238, 80, 360, 0], [340, 342, 90, 260, 1]].map(([x, y, w, h, k], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="url(#tb${k + 1})"/>` + Array.from({ length: Math.floor((h - 24) / 38) }, (_, r) => Array.from({ length: Math.floor((w - 12) / 24) }, (_, cc) => ((r * 7 + cc * 3 + i) % 3 ? `<rect x="${x + 11 + cc * 24}" y="${y + 18 + r * 38}" width="13" height="18" rx="6" fill="#ffdc8a" opacity=".62"/>` : `<rect x="${x + 11 + cc * 24}" y="${y + 18 + r * 38}" width="13" height="18" rx="6" fill="#fff" opacity=".1"/>`)).join('')).join('')).join('')}
        <rect y="470" width="400" height="110" fill="url(#thz)"/>
        <rect y="556" width="400" height="244" fill="url(#tr)"/><rect y="548" width="400" height="22" rx="11" fill="#9a92b8"/><rect y="548" width="400" height="8" rx="4" fill="#fff" opacity=".25"/>
        ${[30, 130, 230, 330].map((x) => `<rect x="${x - 6}" y="700" width="62" height="10" rx="5" fill="#fff" opacity=".45"/>`).join('')}
        <ellipse cx="200" cy="590" rx="170" ry="22" fill="#fff" opacity=".12"/>
        <g><circle cx="346" cy="384" r="42" fill="url(#tlamp)"/><rect x="342" y="396" width="8" height="160" rx="4" fill="#3a2f62"/><path d="M346 400 Q346 380 326 384" stroke="#3a2f62" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="326" cy="388" r="11" fill="#ffe08a"/></g>` },

    { id: 'meadow', name: 'Louka',
      svg: `<defs>${lg('ms', [[0, '#9fdcff'], [1, '#effaff']])}${lg('mg', [[0, '#9be59a'], [1, '#5fbf68']])}${rg('mgl', [[0, '#fff6b0', 0.9], [1, '#fff6b0', 0]])}</defs>
        <rect width="400" height="600" fill="url(#ms)"/><circle cx="80" cy="130" r="85" fill="url(#mgl)"/><circle cx="80" cy="130" r="34" fill="#ffe36a"/>
        ${cloud(250, 120, 1.3)}${cloud(330, 230, 0.9, 0.85)}${cloud(150, 300, 0.8, 0.8)}
        <path d="M0 470 Q90 400 200 450 T400 430 V800 H0Z" fill="#8fdb8a"/><path d="M0 520 Q120 470 240 510 T400 500 V800 H0Z" fill="url(#mg)"/>
        ${[[40, 600, '#ff7aa8'], [90, 690, '#ffd35c'], [150, 640, '#fff'], [330, 610, '#ff7aa8'], [370, 700, '#c9a6ff'], [290, 670, '#ffd35c'], [60, 740, '#fff'], [220, 720, '#ff9cc2'], [340, 560, '#fff'], [120, 560, '#ffd35c']].map(([x, y, c]) => `<path d="M${x} ${y} V${y + 22}" stroke="#3fae6a" stroke-width="2.5"/><g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle r="4.6" cy="-6" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="3.4" fill="#ffb02e"/></g>`).join('')}
        <g transform="translate(300 380)"><ellipse rx="8" ry="5" transform="rotate(-30)" fill="#ff9cc2"/><ellipse cx="9" rx="8" ry="5" transform="rotate(30 9 0)" fill="#c9a6ff"/></g>` },

    { id: 'runway', name: 'Módní molo',
      svg: `<defs>${lg('rb', [[0, '#241552'], [1, '#4a2a82']])}${lg('rcone', [[0, '#fff', 0.55], [1, '#fff', 0]])}${rg('rstage', [[0, '#8a62d8', 1], [1, '#4a2a82', 1]])}${rg('rglow', [[0, '#ff9ccd', 0.55], [1, '#ff9ccd', 0]])}<filter id="rbl"><feGaussianBlur stdDeviation="7"/></filter></defs>
        <rect width="400" height="800" fill="url(#rb)"/>
        <g filter="url(#rbl)">${[70, 200, 330].map((x) => `<path d="M${x - 8} 30 Q${x - 70} 300 ${x - 78} 600 L${x + 78} 600 Q${x + 70} 300 ${x + 8} 30Z" fill="url(#rcone)" opacity=".4"/>`).join('')}</g>
        ${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + i * 33}" cy="26" r="6" fill="${i % 2 ? '#ff8ab4' : '#ffd96a'}"/><circle cx="${20 + i * 33}" cy="26" r="15" fill="${i % 2 ? '#ff8ab4' : '#ffd96a'}" opacity=".22"/>`).join('')}
        ${sparkles([[60, 130, 1.1], [340, 170, 1.2], [120, 300, 0.7], [300, 380, 0.9]], '#ffd1ea')}
        <ellipse cx="200" cy="610" rx="260" ry="120" fill="url(#rglow)"/>
        <ellipse cx="200" cy="590" rx="190" ry="40" fill="url(#rstage)"/><ellipse cx="200" cy="584" rx="190" ry="40" fill="#b690ff" opacity=".55"/><ellipse cx="200" cy="580" rx="150" ry="28" fill="#fff" opacity=".18"/>
        <ellipse cx="200" cy="584" rx="190" ry="40" fill="none" stroke="#ff9ccd" stroke-width="4" opacity=".8"/>
        <ellipse cx="200" cy="700" rx="230" ry="60" fill="#fff" opacity=".06"/>` },

    { id: 'xmas', name: 'Vánoce',
      svg: (() => {
        const tier = (y0, w, h) => `<path d="M300 ${y0} Q${300 + w * 0.5} ${y0 + h * 0.5} ${300 + w} ${y0 + h} Q300 ${y0 + h + 16} ${300 - w} ${y0 + h} Q${300 - w * 0.5} ${y0 + h * 0.5} 300 ${y0}Z" fill="url(#xt)"/><path d="M${300 - w * 0.86} ${y0 + h * 0.92} Q300 ${y0 + h + 8} ${300 + w * 0.86} ${y0 + h * 0.92}" stroke="#58b57e" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
        const bauble = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".6"/><rect x="${x - 2}" y="${y - r - 3}" width="4" height="4" rx="2" fill="#ffd35c"/>`;
        const light = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="url(#xg)"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fff6c0"/>`;
        const books = (x0, y, w, seed) => { let o = '', x = x0, i = seed; const cols = ['#e8585f', '#4f86c6', '#ffd35c', '#6bbf8a', '#b58cff', '#ff9a6a', '#f4ece0']; while (x < x0 + w - 8) { const bw = 9 + (i * 5) % 7, bh = 38 + (i * 11) % 22; o += `<rect x="${x}" y="${y - bh}" width="${bw}" height="${bh}" rx="3" fill="${cols[i % cols.length]}"/><rect x="${x + 2}" y="${y - bh + 8}" width="${bw - 4}" height="3" rx="1.5" fill="#fff" opacity=".45"/>`; x += bw + 2; i++; } return o; };
        return `<defs>${lg('xw', [[0, '#fff4de'], [1, '#ffe4be']])}${lg('xf', [[0, '#f3d7ac'], [1, '#e4bc88']])}${lg('xa', [[0, '#f6d9a8'], [1, '#ffeccc']])}${lg('xt', [[0, '#37a066'], [1, '#1f6b44']])}${lg('xsh', [[0, '#ecca94'], [1, '#d9ac70']])}${rg('xg', [[0, '#fff1a8', 0.95], [1, '#fff1a8', 0]])}${rg('xwarm', [[0, '#ffd88a', 0.55], [1, '#ffd88a', 0]])}${rg('xstar', [[0, '#ff8a8a', 0.8], [1, '#ff8a8a', 0]])}</defs>
          <rect width="400" height="800" fill="url(#xw)"/><ellipse cx="290" cy="360" rx="210" ry="280" fill="url(#xwarm)"/>
          <path d="M-30 560 V232 Q-30 124 64 124 Q158 124 158 232 V560Z" fill="#fff9ec"/><path d="M-16 560 V236 Q-16 140 64 140 Q144 140 144 236 V560Z" fill="url(#xa)"/><path d="M-4 560 V240 Q-4 156 64 156 Q132 156 132 240 V560Z" fill="#fff" opacity=".18"/>
          <rect y="548" width="400" height="252" fill="url(#xf)"/>${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${584 + i * 48} Q200 ${576 + i * 48} 400 ${584 + i * 48}" stroke="#c99a68" stroke-width="2" fill="none" opacity=".28" stroke-linecap="round"/>`).join('')}
          <rect y="530" width="400" height="26" rx="13" fill="#fff" opacity=".75"/>
          <g><rect x="236" y="176" width="160" height="372" rx="16" fill="url(#xsh)"/><rect x="246" y="188" width="140" height="350" rx="10" fill="#cf9f62"/>
            ${[268, 354, 440].map((y) => `<rect x="246" y="${y}" width="140" height="9" rx="4.5" fill="#e6c08a"/>`).join('')}
            ${books(250, 268, 130, 1)}${books(250, 354, 130, 4)}${books(250, 440, 130, 7)}${books(250, 534, 130, 3)}
            <circle cx="360" cy="228" r="13" fill="#7fcf9f"/><rect x="352" y="238" width="16" height="22" rx="6" fill="#ff9a6a"/>
            <rect x="262" y="224" width="30" height="38" rx="6" fill="#fff"/><rect x="267" y="229" width="20" height="28" rx="4" fill="#ffc9dc"/>
            <rect x="320" y="318" width="12" height="30" rx="5" fill="#fff4e0"/><circle cx="326" cy="310" r="5" fill="#ffb347"/><circle cx="326" cy="310" r="12" fill="url(#xg)"/></g>
          <ellipse cx="300" cy="558" rx="130" ry="18" fill="#7a4a20" opacity=".16"/>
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
