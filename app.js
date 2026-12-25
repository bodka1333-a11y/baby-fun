(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TOLERANCE = 90; // poloměr "chytací" zóny v souřadnicích postavičky (velkorysý)

  /* ---------- generované vzory ---------- */
  // skládaná sukně (pleaty + kostka); pas y236, lem y298
  const skirtSvg = (() => {
    const waistL = 72, waistW = 56, hemL = 56, hemW = 88, top = 236, bot = 298;
    const n = 9;
    let pleats = '', plaid = '';
    for (let i = 0; i < n; i++) {
      const x0 = waistL + (waistW / n) * i, x1 = waistL + (waistW / n) * (i + 1);
      const y0 = hemL + (hemW / n) * i, y1 = hemL + (hemW / n) * (i + 1);
      pleats += `<path d="M${x0} ${top} L${x1} ${top} L${y1} ${bot} L${y0} ${bot} Z" fill="${i % 2 ? '#000' : '#fff'}" opacity=".12"/>`;
    }
    for (const y of [256, 276]) {
      const k = (y - top) / (bot - top);
      const xl = waistL + (hemL - waistL) * k, xr = waistL + waistW + (hemL + hemW - waistL - waistW) * k;
      plaid += `<path d="M${xl} ${y} L${xr} ${y}" stroke="#ff6f95" stroke-width="2.6" opacity=".85"/>`;
    }
    for (let i = 1; i < n; i += 2) {
      const x0 = waistL + (waistW / n) * i, y0 = hemL + (hemW / n) * i;
      plaid += `<path d="M${x0} ${top} L${y0} ${bot}" stroke="#ff6f95" stroke-width="2.2" opacity=".7"/>`;
    }
    return `<path d="M${waistL} ${top} L${waistL + waistW} ${top} L${hemL + hemW} ${bot} Q100 306 ${hemL} ${bot} Z" fill="#3a4a96" stroke="#3a4a96" stroke-width="2" stroke-linejoin="round"/>${plaid}${pleats}
      <rect x="70" y="232" width="60" height="11" rx="5.5" fill="#2a3774"/><circle cx="100" cy="237.5" r="2.6" fill="#ffd35c"/>`;
  })();

  // letní šaty – drobné kytičky
  const dressFlowers = [[84, 228], [114, 240], [98, 262], [124, 270], [76, 276], [104, 288], [62, 286]]
    .map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="2" cy="-3.4" fill="#fff"/><circle r="2" cy="3.4" fill="#fff"/><circle r="2" cx="-3.4" fill="#fff"/><circle r="2" cx="3.4" fill="#fff"/><circle r="1.5" fill="#ffd35c"/></g>`).join('');

  /* ---------- definice oblečení ----------
     box = [x, y, šířka, výška] v souřadnicích postavičky (viewBox 200x370).
     Kotvy postavičky: ramena y158, krk x89–111, trup x68–132, pas y236,
     ruce (68,172)→(54,222) a (132,172)→(146,222), nohy x79–98 / 102–121 do y326,
     chodidla y322–346, hlava x44–156 y46–146, oči y108.
     Stejná kresba slouží jako ikonka i jako vrstva na postavičce.
     clears = sloty, které se při nasazení svlečou. */
  const ITEMS = [
    /* ---- levý sloupec ---- */
    { id: 'hoodie', slot: 'top', clears: ['dress', 'outer'], side: 'left', box: [42, 144, 116, 106],
      svg: `<path d="M78 158 Q100 174 122 158 L138 164 Q154 174 156 206 L152 232 L136 234 L134 200 L132 236 Q132 248 118 248 L82 248 Q68 248 68 236 L66 200 L64 234 L48 232 L44 206 Q46 174 62 164 Z" fill="#8f7cf0"/>
        <path d="M122 160 Q154 174 156 206 L152 232 L136 234 L134 200 L132 236 Q132 248 118 248 L108 248 L110 176 Z" fill="#000" opacity=".1"/>
        <path d="M45 224 L63 228 L62 236 L46 232 Z M155 224 L137 228 L138 236 L154 232 Z" fill="#6a58cc"/>
        <path d="M68 240 Q100 248 132 240 L132 248 Q100 256 68 248 Z" fill="#6a58cc"/>
        <path d="M76 208 L124 208 L130 238 Q100 246 70 238 Z" fill="#7d69e6"/>
        <path d="M76 208 L88 224 M124 208 L112 224" stroke="#5846b8" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M70 240 Q100 247 130 240" stroke="#c6bbff" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/>
        <path d="M70 160 Q68 146 90 148 Q100 154 110 148 Q132 146 130 160 Q118 182 100 182 Q82 182 70 160 Z M86 158 Q100 170 114 158 Q100 150 86 158 Z" fill="#6a58cc" fill-rule="evenodd"/>
        <path d="M93 172 L92 200 M107 172 L108 200" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="92" cy="202" r="2.6" fill="#ffd35c"/><circle cx="108" cy="202" r="2.6" fill="#ffd35c"/>` },

    { id: 'tee', slot: 'top', clears: ['dress'], side: 'left', box: [46, 154, 108, 90],
      svg: `<path d="M84 156 Q100 172 116 156 L136 162 Q150 170 152 192 L138 198 L132 186 L132 226 Q132 240 120 240 L80 240 Q68 240 68 226 L68 186 L62 198 L48 192 Q50 170 64 162 Z" fill="#3fc1c9"/>
        <path d="M120 158 L136 162 Q150 170 152 192 L138 198 L132 186 L132 226 Q132 240 120 240 L108 240 L112 170 Z" fill="#000" opacity=".1"/>
        <path d="M84 156 Q100 172 116 156" stroke="#2a9ba3" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M49 192 L62 198 M151 192 L138 198" stroke="#fff" stroke-width="2" opacity=".5"/>
        <circle cx="100" cy="200" r="18" fill="#ffe66b" stroke="#fff" stroke-width="2.5"/>
        <path d="M100 186 l4.4 9 9.8 1.4 -7.1 6.9 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.1 -6.9 9.8 -1.4z" fill="#ff6b8b"/>
        <path d="M80 234 Q100 238 120 234" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".55" fill="none"/>` },

    { id: 'jacket', slot: 'outer', clears: ['hoodie'], side: 'left', box: [40, 152, 120, 94],
      svg: `<polyline points="68,172 54,222" fill="none" stroke="#35649f" stroke-width="20" stroke-linecap="round"/>
        <polyline points="68,172 54,222" fill="none" stroke="#4f86c6" stroke-width="17.5" stroke-linecap="round"/>
        <polyline points="132,172 146,222" fill="none" stroke="#35649f" stroke-width="20" stroke-linecap="round"/>
        <polyline points="132,172 146,222" fill="none" stroke="#4f86c6" stroke-width="17.5" stroke-linecap="round"/>
        <path d="M45 222 L63 227 M155 222 L137 227" stroke="#35649f" stroke-width="5" stroke-linecap="round"/>
        <path d="M70 160 Q86 154 98 168 L98 240 L78 240 Q66 240 67 228 Z" fill="#4f86c6"/>
        <path d="M130 160 Q114 154 102 168 L102 240 L122 240 Q134 240 133 228 Z" fill="#4f86c6"/>
        <path d="M118 158 Q103 164 102 170 L102 240 L122 240 Q134 240 133 228 Z" fill="#000" opacity=".09"/>
        <path d="M82 156 L98 168 L90 182 L72 166 Z M118 156 L102 168 L110 182 L128 166 Z" fill="#6b9fdc" stroke="#35649f" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="73" y="190" width="17" height="15" rx="2.5" fill="#5b92d1" stroke="#35649f" stroke-width="1.5"/>
        <rect x="110" y="190" width="17" height="15" rx="2.5" fill="#5b92d1" stroke="#35649f" stroke-width="1.5"/>
        <path d="M73 196 L90 196 M110 196 L127 196" stroke="#35649f" stroke-width="1.4"/>
        <circle cx="82" cy="200" r="1.8" fill="#ffd35c"/><circle cx="118" cy="200" r="1.8" fill="#ffd35c"/>
        <circle cx="94" cy="214" r="2.6" fill="#ffd35c"/><circle cx="94" cy="230" r="2.6" fill="#ffd35c"/>
        <path d="M76 237 L96 237 M104 237 L124 237 M70 174 Q70 206 70 234 M130 174 Q130 206 130 234" stroke="#ffe08a" stroke-width="1.4" stroke-dasharray="3 2.4" fill="none"/>` },

    { id: 'jeans', slot: 'bottom', clears: ['dress'], side: 'left', box: [64, 232, 72, 106],
      svg: `<path d="M70 236 L130 236 Q134 250 124 262 L123 336 L102 336 L100 264 L98 336 L77 336 L76 262 Q66 250 70 236 Z" fill="#4b78b8" stroke="#4b78b8" stroke-width="2" stroke-linejoin="round"/>
        <path d="M130 236 Q134 250 124 262 L123 336 L102 336 L100 264 L106 262 L108 300 L112 336 L123 336 L124 262 Q134 250 130 236 Z" fill="#000" opacity=".1"/>
        <path d="M77 296 Q88 300 98 294 M123 296 Q112 300 102 294" stroke="#fff" stroke-width="3" opacity=".13" fill="none"/>
        <rect x="69" y="233" width="62" height="12" rx="4" fill="#34588f"/>
        <path d="M80 233 v12 M120 233 v12 M100 233 v12" stroke="#4b78b8" stroke-width="2.4"/>
        <circle cx="100" cy="239" r="2.8" fill="#ffd35c"/>
        <path d="M100 246 L100 266" stroke="#f7d27a" stroke-width="1.4" stroke-dasharray="3 2.4"/>
        <path d="M73 248 Q88 250 92 268 M127 248 Q112 250 108 268" stroke="#f7d27a" stroke-width="1.4" stroke-dasharray="3 2.4" fill="none"/>
        <path d="M78 324 L97 324 M103 324 L122 324" stroke="#34588f" stroke-width="2"/>` },

    { id: 'cargo', slot: 'bottom', clears: ['dress'], side: 'left', box: [60, 232, 80, 92],
      svg: `<path d="M68 236 L132 236 Q138 250 128 262 L126 322 L102 322 L100 266 L98 322 L74 322 L72 262 Q62 250 68 236 Z" fill="#7d8b5a" stroke="#7d8b5a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M132 236 Q138 250 128 262 L126 322 L102 322 L100 266 L106 264 L110 300 L112 322 L126 322 L128 262 Q138 250 132 236 Z" fill="#000" opacity=".11"/>
        <rect x="68" y="233" width="64" height="12" rx="4" fill="#5a6640"/>
        <path d="M95 242 Q100 252 105 242 M97 248 L96 262 M103 248 L104 262" stroke="#e9ecd8" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="71" y="274" width="19" height="24" rx="3" fill="#8a9965" stroke="#5a6640" stroke-width="1.7"/>
        <rect x="110" y="274" width="19" height="24" rx="3" fill="#8a9965" stroke="#5a6640" stroke-width="1.7"/>
        <path d="M71 282 L90 282 M110 282 L129 282" stroke="#5a6640" stroke-width="1.5"/>
        <circle cx="80" cy="288" r="2" fill="#5a6640"/><circle cx="120" cy="288" r="2" fill="#5a6640"/>
        <rect x="74" y="310" width="24" height="12" rx="4" fill="#5a6640"/>
        <rect x="102" y="310" width="24" height="12" rx="4" fill="#5a6640"/>` },

    { id: 'skirt', slot: 'bottom', clears: ['dress'], side: 'left', box: [54, 230, 92, 78], svg: skirtSvg },

    { id: 'dress', slot: 'dress', clears: ['top', 'bottom'], side: 'left', box: [50, 154, 100, 152],
      svg: `<path d="M82 158 L92 160 Q100 172 108 160 L118 158 L128 166 L130 206 L146 292 Q100 308 54 292 L70 206 L72 166 Z" fill="#ff8aa6" stroke="#ff8aa6" stroke-width="2" stroke-linejoin="round"/>
        <path d="M118 158 L128 166 L130 206 L146 292 Q124 302 104 305 L110 180 Z" fill="#000" opacity=".09"/>
        <path d="M70 204 Q100 216 130 204 L131 216 Q100 228 69 216 Z" fill="#fff"/>
        <path d="M60 284 Q100 302 140 284" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
        <path d="M80 222 Q76 258 64 288 M100 224 L100 300 M120 222 Q124 258 136 288" stroke="#e0587f" stroke-width="1.5" opacity=".35" fill="none"/>
        ${dressFlowers}` },

    /* ---- pravý sloupec ---- */
    { id: 'cap', slot: 'hat', clears: [], side: 'right', box: [42, 20, 116, 68],
      svg: `<path d="M48 70 Q46 24 100 22 Q154 24 152 70 Q100 60 48 70 Z" fill="#e8494f"/>
        <path d="M100 22 Q84 38 86 64 M100 22 Q116 38 114 64" stroke="#b92f36" stroke-width="1.6" fill="none"/>
        <path d="M128 30 Q152 42 152 70 Q130 64 118 63 Q124 44 120 28 Z" fill="#000" opacity=".1"/>
        <circle cx="100" cy="23" r="3.6" fill="#b92f36"/>
        <path d="M44 68 Q100 84 156 68 Q152 86 100 86 Q48 86 44 68 Z" fill="#fff" stroke="#d8dbe6" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M100 34 l3 6.4 7 1 -5 4.9 1.2 7 -6.2 -3.3 -6.2 3.3 1.2 -7 -5 -4.9 7 -1z" fill="#fff"/>` },

    { id: 'headphones', slot: 'hat', clears: [], side: 'right', box: [34, 24, 132, 106],
      svg: `<path d="M50 106 Q46 28 100 28 Q154 28 150 106" fill="none" stroke="#2c2c3a" stroke-width="8" stroke-linecap="round"/>
        <path d="M56 98 Q54 38 100 36 Q146 38 144 98" fill="none" stroke="#5b5b78" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
        <rect x="36" y="88" width="20" height="42" rx="10" fill="#2fd4c0"/>
        <rect x="144" y="88" width="20" height="42" rx="10" fill="#2fd4c0"/>
        <rect x="36" y="94" width="9" height="30" rx="4.5" fill="#1b1b28"/>
        <rect x="155" y="94" width="9" height="30" rx="4.5" fill="#1b1b28"/>
        <path d="M50 94 Q52 108 50 122 M150 94 Q148 108 150 122" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>` },

    { id: 'glasses', slot: 'glasses', clears: [], side: 'right', box: [44, 92, 112, 32],
      svg: `<path d="M62 100 L46 98 M138 100 L154 98" stroke="#1f2233" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M60 96 H98 V108 Q98 124 79 124 Q60 124 60 108 Z" fill="url(#lensG)" stroke="#12131f" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M102 96 H140 V108 Q140 124 121 124 Q102 124 102 108 Z" fill="url(#lensG)" stroke="#12131f" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M98 99 Q100 96.5 102 99" stroke="#12131f" stroke-width="2.6" fill="none"/>
        <path d="M66 102 L74 102 M108 102 L116 102" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` },

    { id: 'shoes', slot: 'shoes', clears: [], side: 'right', box: [68, 318, 64, 32],
      svg: (() => {
        const shoe = `<path d="M74 341 Q72 324 88.5 322 Q105 324 103 341 Z" fill="#ff5c6c" stroke="#c93a4a" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M77 338 Q77 330 88.5 329 Q100 330 100 338 Z" fill="#fff" opacity=".95"/>
          <path d="M83 323 Q88.5 327 94 323 L93 331 L84 331 Z" fill="#e8495a" stroke="#c93a4a" stroke-width="1"/>
          <path d="M84.5 325 L92.5 329 M92.5 325 L84.5 329" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="71" y="338" width="35" height="9" rx="4.5" fill="#fff" stroke="#cfd3df" stroke-width="1.5"/>
          <path d="M75 342.5 H102" stroke="#cfd3df" stroke-width="1.2" stroke-dasharray="2 2"/>`;
        return shoe + `<g transform="translate(200 0) scale(-1 1)">${shoe}</g>`;
      })() },

    { id: 'bag', slot: 'bag', clears: [], side: 'right', box: [40, 154, 92, 112],
      svg: `<path d="M122 160 L66 238" stroke="#2f2757" stroke-width="9" stroke-linecap="round"/>
        <path d="M122 160 L66 238" stroke="#4b3f8f" stroke-width="7" stroke-linecap="round"/>
        <path d="M120 163 L68 235" stroke="#fff" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>
        <rect x="42" y="232" width="40" height="32" rx="9" fill="#f2b134"/>
        <path d="M42 244 Q62 256 82 244 L82 241 Q82 232 73 232 L51 232 Q42 232 42 241 Z" fill="#f7c85a" stroke="#c4871a" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="57" y="248" width="10" height="9" rx="2" fill="#c4871a"/><circle cx="62" cy="252" r="1.7" fill="#ffe9a8"/>
        <path d="M74 241 Q80 250 82 261 L82 254 Q82 242 74 241Z" fill="#000" opacity=".1"/>` },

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
