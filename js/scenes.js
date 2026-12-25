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
      svg: `<defs>${lg('rw', [[0, '#ffe4ef'], [1, '#ffd0e4']])}${lg('rf', [[0, '#e9bf94'], [1, '#d59f6f']])}${lg('rm', [[0, '#e6f7ff'], [1, '#b8dff5']])}</defs>
        <rect width="400" height="800" fill="url(#rw)"/>
        ${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 44 + 8}" y="0" width="14" height="560" fill="#fff" opacity=".35"/>`).join('')}
        <rect y="545" width="400" height="255" fill="url(#rf)"/>${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${575 + i * 42} H400" stroke="#b9855a" stroke-width="1.5" opacity=".4"/>`).join('')}
        <rect y="535" width="400" height="14" fill="#fff" opacity=".85"/>
        <g><rect x="22" y="150" width="104" height="370" rx="52" fill="#f2c96b"/><rect x="31" y="159" width="86" height="352" rx="43" fill="url(#rm)"/><path d="M52 190 L96 330 M44 260 L92 400" stroke="#fff" stroke-width="10" opacity=".35"/></g>
        <g><rect x="270" y="140" width="110" height="130" rx="8" fill="#fff"/><rect x="278" y="148" width="94" height="114" fill="#bfe6ff"/><path d="M325 148 V262 M278 205 H372" stroke="#fff" stroke-width="5"/>
          <path d="M262 132 Q290 150 292 280 L262 280Z M388 132 Q360 150 358 280 L388 280Z" fill="#ff9cc2"/></g>
        <path d="M0 70 Q100 110 200 70 T400 70" stroke="#a97a50" stroke-width="2" fill="none"/>
        ${[20, 70, 120, 170, 220, 270, 320, 370].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 98 : 82}" r="6" fill="${['#ffd35c', '#ff7aa8', '#8fd3ff', '#9fe0b8'][i % 4]}"/><circle cx="${x}" cy="${i % 2 ? 98 : 82}" r="13" fill="${['#ffd35c', '#ff7aa8', '#8fd3ff', '#9fe0b8'][i % 4]}" opacity=".25"/>`).join('')}
        <rect x="290" y="330" width="90" height="10" rx="3" fill="#fff"/><rect x="305" y="300" width="22" height="30" rx="4" fill="#ff9cc2"/><circle cx="350" cy="316" r="14" fill="#7fd6a0"/><path d="M350 330 V310 M344 312 l6 -10 6 10" stroke="#3fae6a" stroke-width="3" fill="none"/>
        <ellipse cx="200" cy="610" rx="180" ry="44" fill="#ffb7d5"/><ellipse cx="200" cy="610" rx="150" ry="34" fill="#ffd0e4"/>` },

    { id: 'street', name: 'Město',
      svg: `<defs>${lg('ts', [[0, '#5b4aa8'], [0.45, '#e86f9a'], [0.72, '#ffb36b'], [1, '#ffd89a']])}${lg('tr', [[0, '#585074'], [1, '#403a58']])}</defs>
        <rect width="400" height="600" fill="url(#ts)"/><circle cx="130" cy="420" r="62" fill="#ffe08a" opacity=".9"/><rect y="440" width="400" height="30" fill="#ffd89a" opacity=".0"/>
        ${sparkles([[60, 70, 0.7], [310, 110, 0.9], [220, 40, 0.6], [350, 220, 0.6]], '#fff')}
        ${[[0, 330, 70, 240], [66, 270, 60, 300], [122, 360, 80, 210], [210, 300, 56, 270], [262, 240, 70, 330], [330, 340, 76, 230]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i % 2 ? '#3d3266' : '#4a3d78'}"/>` + Array.from({ length: Math.floor(h / 34) }, (_, r) => Array.from({ length: Math.floor(w / 22) }, (_, cc) => ((r * 7 + cc * 3 + i) % 3 ? `<rect x="${x + 7 + cc * 22}" y="${y + 10 + r * 34}" width="11" height="15" fill="#ffd35c" opacity=".85"/>` : '')).join('')).join('')).join('')}
        <rect y="565" width="400" height="235" fill="url(#tr)"/><rect y="560" width="400" height="14" fill="#8a82a8"/>
        ${[30, 120, 210, 300].map((x) => `<rect x="${x}" y="700" width="50" height="8" rx="4" fill="#fff" opacity=".55"/>`).join('')}
        <g><rect x="352" y="380" width="6" height="190" fill="#2a2342"/><path d="M355 384 q-26 0 -26 10" stroke="#2a2342" stroke-width="5" fill="none"/><circle cx="329" cy="398" r="10" fill="#ffd35c"/><circle cx="329" cy="398" r="26" fill="#ffd35c" opacity=".25"/></g>` },

    { id: 'meadow', name: 'Louka',
      svg: `<defs>${lg('ms', [[0, '#9fdcff'], [1, '#effaff']])}${lg('mg', [[0, '#9be59a'], [1, '#5fbf68']])}${rg('mgl', [[0, '#fff6b0', 0.9], [1, '#fff6b0', 0]])}</defs>
        <rect width="400" height="600" fill="url(#ms)"/><circle cx="80" cy="130" r="85" fill="url(#mgl)"/><circle cx="80" cy="130" r="34" fill="#ffe36a"/>
        ${cloud(250, 120, 1.3)}${cloud(330, 230, 0.9, 0.85)}${cloud(150, 300, 0.8, 0.8)}
        <path d="M0 470 Q90 400 200 450 T400 430 V800 H0Z" fill="#8fdb8a"/><path d="M0 520 Q120 470 240 510 T400 500 V800 H0Z" fill="url(#mg)"/>
        ${[[40, 600, '#ff7aa8'], [90, 690, '#ffd35c'], [150, 640, '#fff'], [330, 610, '#ff7aa8'], [370, 700, '#c9a6ff'], [290, 670, '#ffd35c'], [60, 740, '#fff'], [220, 720, '#ff9cc2'], [340, 560, '#fff'], [120, 560, '#ffd35c']].map(([x, y, c]) => `<path d="M${x} ${y} V${y + 22}" stroke="#3fae6a" stroke-width="2.5"/><g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle r="4.6" cy="-6" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="3.4" fill="#ffb02e"/></g>`).join('')}
        <g transform="translate(300 380)"><ellipse rx="8" ry="5" transform="rotate(-30)" fill="#ff9cc2"/><ellipse cx="9" rx="8" ry="5" transform="rotate(30 9 0)" fill="#c9a6ff"/></g>` },

    { id: 'runway', name: 'Módní molo',
      svg: `<defs>${lg('rb', [[0, '#1d1240'], [1, '#43257a']])}${lg('rfl', [[0, '#5a3a9a'], [1, '#2b1a55']])}${lg('rb1', [[0, '#fff', 0.5], [1, '#fff', 0]])}</defs>
        <rect width="400" height="800" fill="url(#rb)"/>
        ${[70, 200, 330].map((x) => `<path d="M${x} 20 L${x - 70} 600 L${x + 70} 600Z" fill="url(#rb1)" opacity=".22"/>`).join('')}
        ${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + i * 33}" cy="26" r="6" fill="${i % 2 ? '#ff7aa8' : '#ffd35c'}"/><circle cx="${20 + i * 33}" cy="26" r="14" fill="${i % 2 ? '#ff7aa8' : '#ffd35c'}" opacity=".25"/>`).join('')}
        ${sparkles([[60, 130, 1.1], [340, 170, 1.2], [120, 300, 0.7], [300, 380, 0.9]], '#ffd1ea')}
        <path d="M0 560 H400 V800 H0Z" fill="url(#rfl)"/><path d="M130 560 H270 L400 800 H0Z" fill="#fff" opacity=".12"/>
        ${[0, 1, 2, 3, 4].map((i) => `<path d="M${200 - 70 - i * 54} ${560 + i * 50} H${200 + 70 + i * 54}" stroke="#ff7aa8" stroke-width="3" opacity=".7"/>`).join('')}
        <path d="M0 558 H400" stroke="#ff7aa8" stroke-width="5"/><path d="M0 558 H400" stroke="#fff" stroke-width="1.5" opacity=".7"/>
        <ellipse cx="200" cy="585" rx="120" ry="14" fill="#fff" opacity=".22"/>` },
  ];
  BF.SCENES = SCENES;
})();
