(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TOLERANCE = 90; // poloměr "chytací" zóny v souřadnicích postavičky (velkorysý)

  /* ---------- generované vzory ---------- */
  // skládaná sukně (pleaty + kostka)
  const skirtSvg = (() => {
    const waistL = 74, waistW = 52, hemL = 58, hemW = 84, top = 202, bot = 284;
    const n = 9;
    let pleats = '';
    for (let i = 0; i < n; i++) {
      const x0 = waistL + (waistW / n) * i, x1 = waistL + (waistW / n) * (i + 1);
      const y0 = hemL + (hemW / n) * i, y1 = hemL + (hemW / n) * (i + 1);
      pleats += `<path d="M${x0} ${top} L${x1} ${top} L${y1} ${bot} L${y0} ${bot} Z" fill="${i % 2 ? '#000' : '#fff'}" opacity="${i % 2 ? .13 : .12}"/>`;
    }
    let plaid = '';
    for (const y of [224, 246, 268]) {
      const k = (y - top) / (bot - top);
      const xl = waistL + (hemL - waistL) * k, xr = waistL + waistW + (hemL + hemW - waistL - waistW) * k;
      plaid += `<path d="M${xl} ${y} L${xr} ${y}" stroke="#ff6f95" stroke-width="2.4" opacity=".85"/>`;
    }
    for (let i = 1; i < n; i += 2) {
      const x0 = waistL + (waistW / n) * i, y0 = hemL + (hemW / n) * i;
      plaid += `<path d="M${x0} ${top} L${y0} ${bot}" stroke="#ff6f95" stroke-width="2" opacity=".7"/>`;
    }
    return `<path d="M${waistL} ${top} L${waistL + waistW} ${top} L${hemL + hemW} ${bot} Q100 294 ${hemL} ${bot} Z" fill="#33407f" stroke="#222c63" stroke-width="2" stroke-linejoin="round"/>${plaid}${pleats}
      <path d="M${hemL} ${bot} Q100 294 ${hemL + hemW} ${bot}" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>
      <rect x="73" y="199" width="54" height="9" rx="4" fill="#222c63"/><circle cx="100" cy="203.5" r="2.4" fill="#ffd35c"/>`;
  })();

  // letní šaty – drobné kytičky
  const dressFlowers = [[84, 200], [112, 214], [96, 236], [122, 246], [76, 252], [104, 268], [64, 270]]
    .map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="1.8" cy="-3" fill="#fff"/><circle r="1.8" cy="3" fill="#fff"/><circle r="1.8" cx="-3" fill="#fff"/><circle r="1.8" cx="3" fill="#fff"/><circle r="1.3" fill="#ffd35c"/></g>`).join('');

  /* ---------- definice oblečení ----------
     box = [x, y, šířka, výška] v souřadnicích postavičky (viewBox 200x380);
     stejná kresba slouží jako ikonka v šatníku i jako vrstva na postavičce,
     takže po zacvaknutí přesně sedí na krk, ramena, nohy i hlavu.
     clears = sloty, které se při nasazení svlečou. */
  const ITEMS = [
    /* ---- levý sloupec ---- */
    { id: 'hoodie', slot: 'top', clears: ['dress', 'outer'], side: 'left', box: [38, 94, 124, 130],
      svg: `<path d="M78 114 Q88 124 100 126 Q112 124 122 114 L134 120 Q142 126 146 150 L154 206 L138 212 L134 160 L132 212 Q100 220 68 212 L66 160 L62 212 L46 206 L54 150 Q58 126 66 120 Z" fill="#8f7cf0" stroke="#6a58cc" stroke-width="2" stroke-linejoin="round"/>
        <path d="M100 126 Q100 170 100 214" stroke="#000" stroke-opacity="0" />
        <path d="M122 118 Q142 126 146 150 L154 206 L138 212 L134 160 L132 212 Q118 216 112 216 L112 130 Z" fill="#000" opacity=".1"/>
        <path d="M45 202 L62 206 L61 215 L45 211 Z M155 202 L138 206 L139 215 L155 211 Z" fill="#6a58cc"/>
        <path d="M68 205 Q100 213 132 205 L132 214 Q100 222 68 214 Z" fill="#6a58cc"/>
        <path d="M76 172 L124 172 L130 202 Q100 208 70 202 Z" fill="#7d69e6" stroke="#6a58cc" stroke-width="2" stroke-linejoin="round"/>
        <path d="M76 172 L88 188 M124 172 L112 188" stroke="#5846b8" stroke-width="2" stroke-linecap="round"/>
        <path d="M70 202 Q100 208 130 202" stroke="#c6bbff" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/>
        <path d="M76 112 Q74 94 92 98 Q100 106 108 98 Q126 94 124 112 Q112 128 100 128 Q88 128 76 112 Z M88 111 Q100 122 112 111 Q100 102 88 111 Z" fill="#6a58cc" fill-rule="evenodd" stroke="#5846b8" stroke-width="1.5"/>
        <path d="M93 124 L92 158 M107 124 L108 158" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="92" cy="160" r="2.4" fill="#ffd35c"/><circle cx="108" cy="160" r="2.4" fill="#ffd35c"/>
        <path d="M96 152 l3 -5 3 5 -3 3 z" fill="#fff" opacity="0"/>
        <path d="M60 140 Q58 170 62 196 M140 140 Q142 170 138 196" stroke="#fff" stroke-width="2" opacity=".18" fill="none"/>` },

    { id: 'tee', slot: 'top', clears: ['dress'], side: 'left', box: [46, 108, 108, 100],
      svg: `<path d="M80 112 Q100 128 120 112 L138 118 L152 150 L136 158 L128 142 L128 202 Q100 208 72 202 L72 142 L64 158 L48 150 L62 118 Z" fill="#3fc1c9" stroke="#2a9ba3" stroke-width="2" stroke-linejoin="round"/>
        <path d="M120 114 L138 118 L152 150 L136 158 L128 142 L128 202 Q112 205 104 205 L104 128 Z" fill="#000" opacity=".1"/>
        <path d="M80 112 Q100 128 120 112" stroke="#1f7f87" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M49 150 L64 158 M151 150 L136 158" stroke="#fff" stroke-width="2" opacity=".5"/>
        <circle cx="100" cy="162" r="19" fill="#ffe66b" stroke="#fff" stroke-width="2.5"/>
        <path d="M100 148 l4.4 9 9.8 1.4 -7.1 6.9 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.1 -6.9 9.8 -1.4z" fill="#ff6b8b"/>
        <path d="M82 190 Q100 195 118 190" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".6" fill="none"/>
        <path d="M76 176 Q80 190 76 200 M88 170 Q90 186 86 200" stroke="#000" stroke-width="1.5" opacity=".1" fill="none"/>` },

    { id: 'jacket', slot: 'outer', clears: ['hoodie'], side: 'left', box: [40, 108, 120, 114],
      svg: `<polyline points="66,124 56,172 52,214" fill="none" stroke="#35649f" stroke-width="17.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="66,124 56,172 52,214" fill="none" stroke="#4f86c6" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="134,124 144,172 148,214" fill="none" stroke="#35649f" stroke-width="17.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="134,124 144,172 148,214" fill="none" stroke="#4f86c6" stroke-width="15.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M43 208 L61 212 M139 212 L157 208" stroke="#35649f" stroke-width="5" stroke-linecap="round"/>
        <path d="M68 116 Q84 110 97 124 L96 206 L72 206 Q72 170 68 140 Z" fill="#4f86c6" stroke="#35649f" stroke-width="2" stroke-linejoin="round"/>
        <path d="M132 116 Q116 110 103 124 L104 206 L128 206 Q128 170 132 140 Z" fill="#4f86c6" stroke="#35649f" stroke-width="2" stroke-linejoin="round"/>
        <path d="M118 112 Q103 124 104 206 L128 206 Q128 170 132 140 Z" fill="#000" opacity=".09"/>
        <path d="M82 112 L98 124 L90 136 L72 122 Z M118 112 L102 124 L110 136 L128 122 Z" fill="#6b9fdc" stroke="#35649f" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="74" y="148" width="16" height="15" rx="2" fill="#5b92d1" stroke="#35649f" stroke-width="1.6"/>
        <rect x="110" y="148" width="16" height="15" rx="2" fill="#5b92d1" stroke="#35649f" stroke-width="1.6"/>
        <path d="M74 154 L90 154 M110 154 L126 154" stroke="#35649f" stroke-width="1.4"/>
        <circle cx="82" cy="158" r="1.6" fill="#ffd35c"/><circle cx="118" cy="158" r="1.6" fill="#ffd35c"/>
        <circle cx="94" cy="176" r="2.4" fill="#ffd35c"/><circle cx="94" cy="192" r="2.4" fill="#ffd35c"/>
        <path d="M72 200 L96 200 M104 200 L128 200 M70 126 Q72 160 72 200 M130 126 Q128 160 128 200" stroke="#ffe08a" stroke-width="1.3" stroke-dasharray="3 2.4" fill="none"/>` },

    { id: 'jeans', slot: 'bottom', clears: ['dress'], side: 'left', box: [68, 196, 64, 160],
      svg: `<path d="M74 202 L126 202 L123 292 L121 352 L102 352 L100 236 L98 352 L79 352 L77 292 Z" fill="#4b78b8" stroke="#34588f" stroke-width="2" stroke-linejoin="round"/>
        <path d="M126 202 L123 292 L121 352 L102 352 L100 236 L104 236 L108 300 L112 352 L121 352 L123 292 Z" fill="#000" opacity=".1"/>
        <path d="M77 292 Q88 296 98 290 M123 292 Q112 296 102 290" stroke="#fff" stroke-width="3" opacity=".12" fill="none"/>
        <rect x="74" y="200" width="52" height="10" rx="3" fill="#34588f"/>
        <path d="M82 200 v10 M118 200 v10 M100 200 v10" stroke="#4b78b8" stroke-width="2.4"/>
        <circle cx="100" cy="205" r="2.6" fill="#ffd35c" stroke="#b8902e" stroke-width=".6"/>
        <path d="M100 210 L100 236" stroke="#f7d27a" stroke-width="1.4" stroke-dasharray="3 2.4"/>
        <path d="M76 212 Q90 214 93 232 M124 212 Q110 214 107 232" stroke="#f7d27a" stroke-width="1.4" stroke-dasharray="3 2.4" fill="none"/>
        <path d="M80 340 L97 340 M103 340 L120 340" stroke="#34588f" stroke-width="2"/>
        <path d="M80 344 L97 344 M103 344 L120 344" stroke="#f7d27a" stroke-width="1.2" stroke-dasharray="3 2.4"/>` },

    { id: 'cargo', slot: 'bottom', clears: ['dress'], side: 'left', box: [64, 196, 72, 144],
      svg: `<path d="M72 202 L128 202 L131 290 L125 338 L103 338 L100 236 L97 338 L75 338 L69 290 Z" fill="#7d8b5a" stroke="#5a6640" stroke-width="2" stroke-linejoin="round"/>
        <path d="M128 202 L131 290 L125 338 L103 338 L100 236 L106 236 L109 300 L112 338 L125 338 L131 290 Z" fill="#000" opacity=".11"/>
        <path d="M70 280 Q82 292 98 286 M130 280 Q118 292 102 286" stroke="#000" stroke-width="2" opacity=".12" fill="none"/>
        <rect x="72" y="200" width="56" height="10" rx="3" fill="#5a6640"/>
        <path d="M96 206 Q100 214 104 206 M97 210 L96 224 M103 210 L104 224" stroke="#e9ecd8" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="69" y="248" width="22" height="26" rx="3" fill="#8a9965" stroke="#5a6640" stroke-width="1.8"/>
        <rect x="109" y="248" width="22" height="26" rx="3" fill="#8a9965" stroke="#5a6640" stroke-width="1.8"/>
        <path d="M69 256 L91 256 M109 256 L131 256" stroke="#5a6640" stroke-width="1.6"/>
        <circle cx="80" cy="261" r="2" fill="#5a6640"/><circle cx="120" cy="261" r="2" fill="#5a6640"/>
        <rect x="75" y="328" width="22" height="10" rx="3" fill="#5a6640"/>
        <rect x="103" y="328" width="22" height="10" rx="3" fill="#5a6640"/>` },

    { id: 'skirt', slot: 'bottom', clears: ['dress'], side: 'left', box: [56, 196, 88, 100], svg: skirtSvg },

    { id: 'dress', slot: 'dress', clears: ['top', 'bottom'], side: 'left', box: [50, 108, 100, 178],
      svg: `<path d="M80 112 L89 114 L91 128 Q100 136 109 128 L111 114 L120 112 L127 124 L125 174 L146 266 Q100 288 54 266 L75 174 L73 124 Z" fill="#ff8aa6" stroke="#e0587f" stroke-width="2" stroke-linejoin="round"/>
        <path d="M120 112 L127 124 L125 174 L146 266 Q124 276 106 280 L110 170 Z" fill="#000" opacity=".09"/>
        <path d="M75 174 Q100 184 125 174 L124 184 Q100 194 76 184 Z" fill="#fff" stroke="#e0587f" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M60 258 Q100 274 140 258" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>
        <path d="M84 188 Q80 230 70 262 M100 190 L100 272 M116 188 Q120 230 130 262" stroke="#e0587f" stroke-width="1.4" opacity=".35" fill="none"/>
        ${dressFlowers}
        <path d="M76 124 Q76 136 86 142 M124 124 Q124 136 114 142" stroke="#e0587f" stroke-width="1.5" fill="none" opacity=".5"/>` },

    /* ---- pravý sloupec ---- */
    { id: 'cap', slot: 'hat', clears: [], side: 'right', box: [64, 14, 72, 46],
      svg: `<path d="M71 50 Q68 22 100 20 Q132 22 129 50 Q100 44 71 50 Z" fill="#e8494f" stroke="#b92f36" stroke-width="2" stroke-linejoin="round"/>
        <path d="M100 20 Q88 32 90 47 M100 20 Q112 32 110 47" stroke="#b92f36" stroke-width="1.5" fill="none"/>
        <path d="M122 28 Q129 36 129 50 Q116 46 110 46 Q114 36 112 26 Z" fill="#000" opacity=".1"/>
        <circle cx="100" cy="21" r="3" fill="#b92f36"/>
        <path d="M68 49 Q100 54 132 49 Q130 57 100 58 Q70 57 68 49 Z" fill="#fff" stroke="#b92f36" stroke-width="2" stroke-linejoin="round"/>
        <path d="M100 30 l2.4 5 5.4 .8 -3.9 3.8 .9 5.4 -4.8 -2.6 -4.8 2.6 .9 -5.4 -3.9 -3.8 5.4 -.8z" fill="#fff"/>` },

    { id: 'headphones', slot: 'hat', clears: [], side: 'right', box: [60, 16, 80, 70],
      svg: `<path d="M71 66 Q68 20 100 20 Q132 20 129 66" fill="none" stroke="#2c2c3a" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M74 60 Q73 28 100 26 Q127 28 126 60" fill="none" stroke="#5b5b78" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
        <rect x="63" y="54" width="14" height="28" rx="7" fill="#2fd4c0" stroke="#1ca593" stroke-width="2"/>
        <rect x="123" y="54" width="14" height="28" rx="7" fill="#2fd4c0" stroke="#1ca593" stroke-width="2"/>
        <rect x="63" y="58" width="6" height="20" rx="3" fill="#1b1b28"/>
        <rect x="131" y="58" width="6" height="20" rx="3" fill="#1b1b28"/>
        <path d="M71 58 Q73 68 71 78 M129 58 Q127 68 129 78" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>` },

    { id: 'glasses', slot: 'glasses', clears: [], side: 'right', box: [68, 54, 64, 26],
      svg: `<path d="M76 62 L71 60 M124 62 L129 60" stroke="#1f2233" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M76 59 H98 V68 Q98 76 87 76 Q76 76 76 68 Z" fill="url(#lensG)" stroke="#12131f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M102 59 H124 V68 Q124 76 113 76 Q102 76 102 68 Z" fill="url(#lensG)" stroke="#12131f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M98 61 Q100 59.5 102 61" stroke="#12131f" stroke-width="2.2" fill="none"/>
        <path d="M79 62 L85 62 M105 62 L111 62" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>` },

    { id: 'shoes', slot: 'shoes', clears: [], side: 'right', box: [70, 332, 60, 32],
      svg: (() => {
        const shoe = `<path d="M73 355 Q72 338 86 336 Q100 338 99 355 Z" fill="#ff5c6c" stroke="#c93a4a" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M76 352 Q76 345 86 344 Q96 345 96 352 Z" fill="#fff" opacity=".95"/>
          <path d="M81 338 Q86 342 91 338 L90 346 L82 346 Z" fill="#e8495a" stroke="#c93a4a" stroke-width="1"/>
          <path d="M82 340 L90 344 M90 340 L82 344" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M83 346.5 L89 346.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M73 351 Q86 355 99 351" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>
          <rect x="71" y="353" width="30" height="8" rx="4" fill="#fff" stroke="#cfd3df" stroke-width="1.5"/>
          <path d="M74 357 H98" stroke="#cfd3df" stroke-width="1.2" stroke-dasharray="2 2"/>`;
        return shoe + `<g transform="translate(200 0) scale(-1 1)">${shoe}</g>`;
      })() },

    { id: 'bag', slot: 'bag', clears: [], side: 'right', box: [44, 104, 92, 130],
      svg: `<path d="M126 112 L68 202" stroke="#2f2757" stroke-width="8" stroke-linecap="round"/>
        <path d="M126 112 L68 202" stroke="#4b3f8f" stroke-width="6" stroke-linecap="round"/>
        <path d="M124 116 L70 199" stroke="#fff" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>
        <rect x="46" y="196" width="38" height="32" rx="8" fill="#f2b134" stroke="#c4871a" stroke-width="2"/>
        <path d="M46 208 Q65 220 84 208 L84 204 Q84 196 76 196 L54 196 Q46 196 46 204 Z" fill="#f7c85a" stroke="#c4871a" stroke-width="2" stroke-linejoin="round"/>
        <rect x="60" y="212" width="10" height="9" rx="2" fill="#c4871a"/><circle cx="65" cy="216" r="1.6" fill="#ffe9a8"/>
        <path d="M76 205 Q82 215 84 226 L84 220 Q84 206 76 205Z" fill="#000" opacity=".1"/>
        <path d="M50 222 H80" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 2.4" opacity=".6"/>` },

    { id: 'plush', slot: 'plush', clears: [], side: 'right', box: [126, 194, 56, 74],
      svg: `<circle cx="141" cy="206" r="6" fill="#b9814f" stroke="#8a5e34" stroke-width="1.6"/><circle cx="163" cy="206" r="6" fill="#b9814f" stroke="#8a5e34" stroke-width="1.6"/>
        <circle cx="141" cy="206" r="2.8" fill="#f1c9a0"/><circle cx="163" cy="206" r="2.8" fill="#f1c9a0"/>
        <ellipse cx="152" cy="247" rx="16" ry="18" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.8"/>
        <ellipse cx="152" cy="251" rx="9" ry="11" fill="#f1d3ae"/>
        <ellipse cx="136" cy="240" rx="6" ry="9" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.6" transform="rotate(20 136 240)"/>
        <ellipse cx="168" cy="240" rx="6" ry="9" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.6" transform="rotate(-20 168 240)"/>
        <ellipse cx="143" cy="262" rx="7" ry="6" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.6"/>
        <ellipse cx="161" cy="262" rx="7" ry="6" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.6"/>
        <circle cx="152" cy="219" r="15" fill="#cd9a63" stroke="#8a5e34" stroke-width="1.8"/>
        <ellipse cx="152" cy="225" rx="7.5" ry="5.5" fill="#f1d3ae"/>
        <circle cx="146.5" cy="216" r="2" fill="#2b1c2a"/><circle cx="157.5" cy="216" r="2" fill="#2b1c2a"/>
        <circle cx="147" cy="215.4" r=".7" fill="#fff"/><circle cx="158" cy="215.4" r=".7" fill="#fff"/>
        <ellipse cx="152" cy="222.6" rx="2.6" ry="1.8" fill="#4a2c1a"/>
        <path d="M149.5 226 Q152 228.4 154.5 226" stroke="#4a2c1a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <path d="M152 234 L143 230 L143 238 Z M152 234 L161 230 L161 238 Z" fill="#ff5c8a" stroke="#d83d6c" stroke-width="1.2" stroke-linejoin="round"/>
        <circle cx="152" cy="234" r="2.4" fill="#d83d6c"/>` },
  ];

  // pořadí vrstev na postavičce (odspodu nahoru)
  const Z_ORDER = ['jeans', 'cargo', 'skirt', 'tee', 'hoodie', 'dress', 'jacket', 'shoes', 'plush', 'bag', 'glasses', 'cap', 'headphones'];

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
  function unequip(id) {
    equipped.delete(id);
    layers[id].classList.remove('on');
    cells[id].classList.remove('used');
  }
  function equip(item) {
    for (const id of [...equipped]) {
      const o = byId[id];
      if (id === item.id) continue;
      if (o.slot === item.slot || item.clears.includes(o.slot) || o.clears.includes(item.slot)) unequip(id);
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

    drag = { item, fly, cell, id: e.pointerId, w: rect.width, h: rect.height };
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
    hint.classList.toggle('near', isNear(drag.item, e.clientX, e.clientY));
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
    $('#hairback-boy').style.display = girl ? 'none' : '';
    $('#hair-girl').style.display = girl ? '' : 'none';
    $('#hairback-girl').style.display = girl ? '' : 'none';
    $('#lashes').style.display = girl ? '' : 'none';
    for (const b of ['#brow-l', '#brow-r']) {
      $(b).setAttribute('stroke', girl ? '#8a4520' : '#4a2d18');
      $(b).setAttribute('stroke-width', girl ? '1.8' : '2.6');
    }
    $('#seg').dataset.gender = girl ? 'girl' : 'boy';
    $('#btn-boy').setAttribute('aria-pressed', String(!girl));
    $('#btn-girl').setAttribute('aria-pressed', String(girl));
  }
  $('#btn-boy').addEventListener('click', () => setGender(false));
  $('#btn-girl').addEventListener('click', () => setGender(true));
  $('#btn-reset').addEventListener('click', () => [...equipped].forEach(unequip));
  setGender(false);

  /* ---------- zákaz zoomu a kontextového menu ---------- */
  ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick'].forEach((t) =>
    document.addEventListener(t, (e) => e.preventDefault()));
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
})();
