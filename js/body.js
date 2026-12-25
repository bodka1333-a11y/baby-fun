/* ============================================================
   body.js – geometrie postav (holka / kluk), tělo, obličej, účesy
   Souřadnice: viewBox 0 0 200 400, osa postavy x = 100.
   Kotvy: hlava y23–85, krk y76–102, ramena y100, hrudník y128,
          pas y160, boky y192, rozkrok y206, kolena y282, kotníky y350,
          chodidla y352–370.
   Vše ostatní (oblečení) se z těchto čísel PŘEPOČÍTÁVÁ, takže sedí
   na obě postavy.
   ============================================================ */
(() => {
  'use strict';
  const BF = (window.BF = {});
  const r1 = (n) => Math.round(n * 10) / 10;

  /* ---------- pomocné funkce ---------- */
  BF.mix = (hex, t) => { // t>0 zesvětlí, t<0 ztmaví
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = t < 0 ? 0 : 255, k = Math.abs(t);
    r = Math.round(r + (f - r) * k); g = Math.round(g + (f - g) * k); b = Math.round(b + (f - b) * k);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };
  BF.lerpT = (tbl, y) => {
    if (y <= tbl[0][0]) return tbl[0][1];
    for (let i = 1; i < tbl.length; i++) {
      if (y <= tbl[i][0]) {
        const [y0, v0] = tbl[i - 1], [y1, v1] = tbl[i];
        return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0);
      }
    }
    return tbl[tbl.length - 1][1];
  };
  // Catmull-Rom -> kubické Bézierovy křivky
  BF.curve = (pts, closed = false, cmd = 'M') => {
    const n = pts.length;
    const get = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `${cmd}${r1(pts[0][0])} ${r1(pts[0][1])}`;
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };
  const curve = BF.curve;

  /* ---------- geometrie postav ---------- */
  const mk = (o) => {
    const G = Object.assign({}, o);
    G.sx = (y) => BF.lerpT(G.prof, y);       // polovina šířky trupu v dané výšce
    G.lc = (y) => BF.lerpT(G.legC, y);       // vzdálenost středu nohy od osy
    G.lw = (y) => BF.lerpT(G.legW, y);       // šířka nohy
    G.arm = (d) => [[100 + d * (G.sw - 5), 106], [100 + d * (G.sw + 4), 158], [100 + d * (G.hw + 9), 204]];
    G.hand = (d) => [100 + d * (G.hw + 10), 212];
    return G;
  };
  BF.GEO = {
    girl: mk({
      sw: 29, cw: 25, ww: 19, hw: 31, nk: 6.5, aw: 11, head: 'g',
      prof: [[90, 7.5], [96, 20], [102, 28], [110, 29], [128, 25], [160, 19], [176, 26.5], [192, 31], [206, 28]],
      legC: [[198, 15.5], [282, 13.5], [350, 11.5]], legW: [[198, 30], [282, 16.5], [350, 10]],
    }),
    boy: mk({
      sw: 37, cw: 34, ww: 28, hw: 29.5, nk: 8.5, aw: 14, head: 'b',
      prof: [[90, 9.5], [96, 28], [102, 36], [110, 37], [128, 34], [160, 28], [176, 29.5], [192, 29.5], [206, 27]],
      legC: [[198, 15], [282, 14.5], [350, 12.5]], legW: [[198, 29], [282, 20], [350, 13]],
    }),
  };

  // část trupu v pásu y0..y1 (s přesahem e), jako zaoblený polygon
  BF.hips = (G, y0, y1, e = 0) => {
    const L = [], R = [];
    for (let y = y0; y < y1; y += 8) { L.push([100 - (G.sx(y) + e), y]); R.push([100 + (G.sx(y) + e), y]); }
    L.push([100 - (G.sx(y1) + e), y1]); R.push([100 + (G.sx(y1) + e), y1]);
    return curve(L, false, 'M') + ' ' + curve(R.reverse(), false, 'L') + 'Z';
  };
  // pruh (lem, pasek) kopírující siluetu
  BF.band = (G, y0, y1, e = 0) => {
    const Lt = [100 - (G.sx(y0) + e), y0], Rt = [100 + (G.sx(y0) + e), y0];
    const Lb = [100 - (G.sx(y1) + e), y1], Rb = [100 + (G.sx(y1) + e), y1];
    return `M${r1(Lt[0])} ${y0} L${r1(Rt[0])} ${y0} L${r1(Rb[0])} ${y1} L${r1(Lb[0])} ${y1}Z`;
  };
  // noha d=-1 (vlevo na obrazovce) / +1, mezi y0 a y1, přesah e
  BF.leg = (G, d, e, y0, y1) => {
    const ys = []; for (let y = y0; y < y1; y += 18) ys.push(y); ys.push(y1);
    const out = ys.map((y) => [100 + d * G.lc(y) + d * (G.lw(y) / 2 + e), y]);
    const inn = ys.map((y) => [100 + d * G.lc(y) - d * (G.lw(y) / 2 + e * 0.4), y]).reverse();
    return curve(out, false, 'M') + ' ' + curve(inn, false, 'L') + 'Z';
  };
  // středová čára nohy (pro švy, pruhy) posunutá o off
  BF.legLine = (G, d, off, y0, y1) => {
    const pts = []; for (let y = y0; y < y1; y += 18) pts.push([100 + d * G.lc(y) + d * off(y), y]); pts.push([100 + d * G.lc(y1) + d * off(y1), y1]);
    return curve(pts, false, 'M');
  };
  // úsek paže od t0 do t1 (kvadratická Bézierova křivka)
  BF.armSeg = (G, d, t0, t1) => {
    const [p0, p1, p2] = G.arm(d);
    const B = (t) => [0, 1].map((i) => (1 - t) * (1 - t) * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i]);
    const c = [0, 1].map((i) => p0[i] * (1 - t0) * (1 - t1) + p1[i] * ((1 - t0) * t1 + t0 * (1 - t1)) + p2[i] * t0 * t1);
    const a = B(t0), b = B(t1);
    return `M${r1(a[0])} ${r1(a[1])} Q${r1(c[0])} ${r1(c[1])} ${r1(b[0])} ${r1(b[1])}`;
  };
  BF.armPt = (G, d, t) => {
    const [p0, p1, p2] = G.arm(d);
    return [0, 1].map((i) => (1 - t) * (1 - t) * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i]);
  };

  /* ---------- tělo + výchozí sportovní set ---------- */
  BF.body = (g, skin) => {
    const G = BF.GEO[g], k = skin, s2 = BF.mix(k, -0.1), s3 = BF.mix(k, -0.18);
    let o = '';
    // nohy a chodidla
    for (const d of [-1, 1]) {
      o += `<path d="${BF.leg(G, d, 0, 198, 352)}" fill="${k}"/>`;
      o += `<ellipse cx="${100 + d * G.lc(350)}" cy="361" rx="11.5" ry="8.5" fill="${k}"/>`;
      o += `<path d="${BF.legLine(G, d, () => G.lw(300) / 2 - 3, 205, 345)}" stroke="${s2}" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>`;
    }
    // trup
    const L = G.prof.map(([y, x]) => [100 - x, y]);
    const R = G.prof.map(([y, x]) => [100 + x, y]).reverse();
    o += `<path d="${curve(L.concat([[100, 210]], R), true)}" fill="${k}"/>`;
    // jemné stínování trupu
    o += `<path d="M${100 + G.cw * 0.4} 118 Q${100 + G.ww * 0.5} 150 ${100 + G.ww * 0.55} 160 Q${100 + G.hw * 0.6} 180 ${100 + G.hw * 0.7} 200 L${100 + G.hw} 196 Q${100 + G.ww + 2} 170 ${100 + G.cw} 128Z" fill="${s2}" opacity=".35"/>`;
    // krk
    o += `<path d="M${100 - G.nk} 72 L${100 + G.nk} 72 L${100 + G.nk + 1.5} 98 Q100 106 ${100 - G.nk - 1.5} 98Z" fill="${s2}"/>`;
    o += `<path d="M${100 - G.nk} 72 L${100 + G.nk} 72 L${100 + G.nk} 86 Q100 93 ${100 - G.nk} 86Z" fill="${s3}" opacity=".55"/>`;
    // paže a ruce
    for (const d of [-1, 1]) {
      const [p0, p1, p2] = G.arm(d);
      o += `<path d="M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}" stroke="${k}" stroke-width="${G.aw}" fill="none" stroke-linecap="round"/>`;
      const h = G.hand(d);
      o += `<ellipse cx="${h[0] - d * 1}" cy="${h[1]}" rx="${g === 'girl' ? 5.6 : 6.6}" ry="${g === 'girl' ? 7.4 : 8.2}" fill="${k}"/>`;
    }
    // sportovní spodní set (kopíruje siluetu přesně)
    const top = '#e3e9f4', top2 = '#7fc7d6', bot = '#aab7d0', bot2 = '#7e8cab';
    if (g === 'girl') {
      // sportovní top
      const hem = 152;
      o += `<path d="${BF.bodice(G, { yN: 119, yHem: hem, e: 0.8 })}" fill="${top}"/>`;
      o += `<path d="${BF.band(G, hem - 6, hem, 0.8)}" fill="${top2}"/>`;
      // kraťasy (biker) – pas y164, nohavice do y228
      o += `<path d="${BF.hips(G, 164, 206, 0.9)}" fill="${bot}"/>`;
      for (const d of [-1, 1]) o += `<path d="${BF.leg(G, d, 0.9, 198, 228)}" fill="${bot}"/>`;
      o += `<path d="${BF.band(G, 164, 172, 0.9)}" fill="${bot2}"/>`;
      for (const d of [-1, 1]) o += `<path d="${BF.legLine(G, d, () => G.lw(210) / 2 + 0.5, 208, 227)}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>`;
    } else {
      const hem = 190;
      o += `<path d="${BF.bodice(G, { yN: 112, yHem: hem, e: 0.9 })}" fill="${top}"/>`;
      o += `<path d="${BF.band(G, hem - 6, hem, 0.9)}" fill="${top2}"/>`;
      // trenky: pas překrývá spodek tílka (žádné prosvítání)
      o += `<path d="${BF.hips(G, 172, 208, 1)}" fill="${bot}"/>`;
      for (const d of [-1, 1]) o += `<path d="${BF.leg(G, d, 4, 198, 250)}" fill="${bot}"/>`;
      o += `<path d="${BF.band(G, 172, 181, 1)}" fill="${bot2}"/>`;
      for (const d of [-1, 1]) o += `<path d="${BF.legLine(G, d, () => G.lw(230) / 2 + 3.5, 212, 249)}" stroke="#fff" stroke-width="1.8" fill="none" opacity=".7"/>`;
      o += `<path d="${BF.band(G, 190 - 6, 190, 0.9)}" fill="${top2}"/>`;
    }
    return o;
  };

  // výstřih bez rukávů (tílko, šaty): jedna křivka kolem ramínek
  BF.bodice = (G, o) => {
    const e = o.e || 0, nk = G.nk, yH = o.yHem, yN = o.yN;
    const sd = (y) => G.sx(y) + e;
    const Lp = [], Rp = [];
    for (let y = 120; y < yH; y += 9) { Lp.push([100 - sd(y), y]); Rp.push([100 + sd(y), y]); }
    Lp.push([100 - sd(yH), yH]); Rp.push([100 + sd(yH), yH]);
    const s0 = nk + 12 + (o.strapW || 0);
    let d = `M${100 - s0} 98 L${100 - nk - 4} 95 Q${100 - nk - 3} ${yN - 6} 100 ${yN} Q${100 + nk + 3} ${yN - 6} ${100 + nk + 4} 95 L${100 + s0} 98`;
    d += ` Q${100 + sd(110) - 1} 108 ${r1(Rp[0][0])} ${Rp[0][1]}`;
    d += ' ' + curve(Rp, false, 'L');
    d += ` Q100 ${yH + 3} ${r1(Lp[Lp.length - 1][0])} ${yH}`;
    d += ' ' + curve(Lp.slice().reverse(), false, 'L');
    d += ` Q${100 - sd(110) + 1} 108 ${100 - s0} 98Z`;
    return d;
  };

  /* ---------- hlava a obličej ---------- */
  BF.head = (g, skin, eye, hairColor) => {
    const k = skin, s2 = BF.mix(k, -0.1), s3 = BF.mix(k, -0.2);
    const hp = g === 'girl'
      ? [[100, 23], [116, 26], [125, 40], [126, 56], [121, 70], [111, 80], [100, 84], [89, 80], [79, 70], [74, 56], [75, 40], [84, 26]]
      : [[100, 23], [117, 26], [126, 40], [127, 58], [123, 72], [112, 83], [100, 86], [88, 83], [77, 72], [73, 58], [74, 40], [83, 26]];
    const brow = BF.mix(hairColor, -0.25);
    let o = `<circle cx="74" cy="58" r="5.2" fill="${s2}"/><circle cx="126" cy="58" r="5.2" fill="${s2}"/>`;
    o += `<circle cx="74" cy="58" r="2.6" fill="${s3}" opacity=".5"/><circle cx="126" cy="58" r="2.6" fill="${s3}" opacity=".5"/>`;
    o += `<path d="${curve(hp, true)}" fill="${k}"/>`;
    o += `<path d="M118 36 Q128 60 118 76 Q110 84 100 85 Q122 72 118 36Z" fill="${s3}" opacity=".18"/>`;
    // tváře
    o += `<ellipse cx="80" cy="70" rx="6.5" ry="3.8" fill="#ff8aa0" opacity="${g === 'girl' ? 0.42 : 0.28}"/><ellipse cx="120" cy="70" rx="6.5" ry="3.8" fill="#ff8aa0" opacity="${g === 'girl' ? 0.42 : 0.28}"/>`;
    // oči
    const rx = g === 'girl' ? 6.2 : 5.5, ry = g === 'girl' ? 7 : 6.2;
    for (const d of [-1, 1]) {
      const cx = 100 + d * 11;
      o += `<g class="eye"><ellipse cx="${cx}" cy="58" rx="${rx}" ry="${ry}" fill="#fff"/>`;
      o += `<ellipse cx="${cx}" cy="59" rx="${rx - 1.5}" ry="${ry - 0.9}" fill="${eye}"/>`;
      o += `<ellipse cx="${cx}" cy="59.6" rx="${rx - 3}" ry="${ry - 2.4}" fill="${BF.mix(eye, -0.45)}"/>`;
      o += `<circle cx="${cx - d * 0 - 1.6}" cy="55.8" r="1.9" fill="#fff"/><circle cx="${cx + 1.8}" cy="62" r=".9" fill="#fff" opacity=".9"/></g>`;
      // horní víčko + řasy
      const lid = g === 'girl' ? 2.4 : 1.8;
      o += `<path d="M${cx - rx - 0.4} 57.4 Q${cx} ${58 - ry - 2.6} ${cx + rx + 0.4} 57.4" fill="none" stroke="#2a1a2a" stroke-width="${lid}" stroke-linecap="round"/>`;
      if (g === 'girl') {
        o += `<path d="M${cx + d * (rx + 0.2)} 57 l${d * 2.6} -2 M${cx + d * (rx - 1.4)} 54 l${d * 2.2} -2.8 M${cx + d * (rx - 3.4)} 52.2 l${d * 1.2} -3" stroke="#2a1a2a" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
      }
      // obočí
      if (g === 'girl') o += `<path d="M${cx - 7} 47.4 Q${cx - d * 0.5} 43 ${cx + 7} 46" stroke="${brow}" stroke-width="1.7" stroke-linecap="round" fill="none" transform="${d > 0 ? `translate(${2 * cx} 0) scale(-1 1) translate(${-0} 0)` : ''}"/>`;
      else o += `<path d="M${cx - 8} ${d < 0 ? 47.5 : 46} L${cx + 8} ${d < 0 ? 45.6 : 47.4}" stroke="${brow}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
    }
    // nos
    o += `<path d="M98.6 66.5 Q100 69.4 102.6 68" fill="none" stroke="${s3}" stroke-width="1.5" stroke-linecap="round"/>`;
    // pusa
    if (g === 'girl') {
      o += `<path d="M92 75 Q96 71 100 73 Q104 71 108 75 Q100 79 92 75Z" fill="#e0536c"/>`;
      o += `<path d="M92 75 Q100 84.5 108 75 Q100 79 92 75Z" fill="#f2788d"/>`;
      o += `<path d="M96 79.2 Q100 81 104 79.2" fill="none" stroke="#fff" stroke-width="1" opacity=".6" stroke-linecap="round"/>`;
    } else {
      o += `<path d="M93 75 Q100 81.5 107 75" fill="none" stroke="#c4545f" stroke-width="2.4" stroke-linecap="round"/>`;
      o += `<path d="M95.6 78.4 Q100 80.4 104.4 78.4" fill="#fff" stroke="none" opacity="0"/>`;
    }
    return o;
  };

  /* ---------- účesy (back = za tělem, front = nad obličejem) ---------- */
  BF.HAIR = {
    girl: [
      { id: 'long', name: 'Dlouhé',
        back: (c) => `<path d="M72 56 Q66 16 100 15 Q134 16 128 56 Q142 100 139 150 Q138 200 130 220 Q100 230 70 220 Q62 200 61 150 Q58 100 72 56Z" fill="${c}"/><path d="M68 110 Q64 160 70 210 M132 110 Q136 160 130 210 M84 100 Q80 160 86 214 M116 100 Q120 160 114 214" stroke="${BF.mix(c, -0.25)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/>`,
        front: (c) => `<path d="M72 58 Q66 20 100 17 Q134 20 128 58 Q125 44 114 38 Q104 49 86 44 Q76 48 72 58Z" fill="${c}"/><path d="M72 56 Q62 92 65 132 Q74 138 79 128 Q74 92 80 62Z M128 56 Q138 92 135 132 Q126 138 121 128 Q126 92 120 62Z" fill="${c}"/><path d="M80 34 Q96 22 118 30 M76 52 Q84 40 98 38 M68 90 Q66 112 69 126 M132 90 Q134 112 131 126" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>` },
      { id: 'pony', name: 'Culík',
        back: (c) => `<path d="M112 26 Q154 14 156 64 Q158 108 142 138 Q144 104 134 78 Q126 48 112 26Z" fill="${c}"/><path d="M136 50 Q148 84 142 126 M126 40 Q142 70 136 106" stroke="${BF.mix(c, -0.25)}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><path d="M114 30 Q112 22 124 24 Q130 32 120 36Z" fill="${BF.mix(c, -0.12)}"/>`,
        front: (c) => `<path d="M72 58 Q66 20 100 17 Q134 20 128 58 Q125 44 114 38 Q104 49 86 44 Q76 48 72 58Z" fill="${c}"/><path d="M80 34 Q96 22 118 30 M76 52 Q84 40 98 38" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/><ellipse cx="119" cy="30" rx="7.5" ry="5" transform="rotate(-24 119 30)" fill="#ff6fa3"/><ellipse cx="117.6" cy="28.6" rx="3.5" ry="1.6" transform="rotate(-24 119 30)" fill="#fff" opacity=".45"/>` },
      { id: 'bob', name: 'Čtvereček',
        back: (c) => `<path d="M71 56 Q64 14 100 13 Q136 14 129 56 Q138 86 130 100 Q112 106 100 100 Q88 106 70 100 Q62 86 71 56Z" fill="${c}"/>`,
        front: (c) => `<path d="M72 60 Q66 18 100 16 Q134 18 128 60 Q128 46 100 41 Q72 46 72 60Z" fill="${c}"/><path d="M70 62 Q64 84 70 98 Q78 98 80 88 Q74 80 78 62Z M130 62 Q136 84 130 98 Q122 98 120 88 Q126 80 122 62Z" fill="${c}"/><path d="M82 32 Q100 24 118 32 M78 48 Q100 42 122 48" stroke="${BF.mix(c, 0.3)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>` },
      { id: 'braids', name: 'Copánky',
        back: (c) => `<path d="M72 56 Q68 18 100 16 Q132 18 128 56 Q130 74 124 84 L76 84 Q70 74 72 56Z" fill="${c}"/>`,
        front: (c) => {
          let b = `<path d="M72 58 Q66 20 100 17 Q134 20 128 58 Q125 44 114 38 Q104 49 86 44 Q76 48 72 58Z" fill="${c}"/><path d="M80 34 Q96 22 118 30" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
          for (const d of [-1, 1]) {
            for (let i = 0; i < 9; i++) {
              const t = i / 8, x = 100 + d * (27 - 6 * t + 5 * Math.sin(t * 3)), y = 66 + t * 88;
              b += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="6.4" ry="5.2" fill="${i % 2 ? BF.mix(c, -0.14) : c}" transform="rotate(${d * (i % 2 ? 24 : -24)} ${r1(x)} ${r1(y)})"/>`;
            }
            const ex = 100 + d * (21 + 2), ey = 158;
            b += `<path d="M${ex - 6} ${ey} L${ex + 6} ${ey + 3} L${ex + 6} ${ey - 5} L${ex - 6} ${ey - 2}Z" fill="#ff6fa3"/><circle cx="${ex}" cy="${ey}" r="2.6" fill="#ff3f86"/>`;
            b += `<path d="M${ex - 3} ${ey + 3} Q${ex - 6} ${ey + 14} ${ex - 3} ${ey + 20}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          }
          return b;
        } },
    ],
    boy: [
      { id: 'quiff', name: 'Patka',
        back: () => '',
        front: (c) => `<path d="M72 54 Q66 16 100 13 Q134 16 128 54 L127 46 Q124 33 114 30 Q100 38 86 36 Q78 40 74 50Z" fill="${c}"/><path d="M80 32 Q82 6 112 10 Q130 14 126 34 Q114 24 98 26 Q88 28 80 32Z" fill="${c}"/><path d="M86 20 Q100 10 118 16 M80 34 Q92 28 108 30" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>` },
      { id: 'sidepart', name: 'Pěšinka',
        back: () => '',
        front: (c) => `<path d="M72 54 Q66 17 100 14 Q134 17 128 54 L126 46 Q124 34 112 30 Q96 36 84 40 Q76 44 74 52Z" fill="${c}"/><path d="M90 16 Q86 26 80 34 M96 15 Q94 24 90 30" stroke="${BF.mix(c, -0.3)}" stroke-width="1.6" fill="none" opacity=".6"/><path d="M104 18 Q118 20 124 34" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>` },
      { id: 'crop', name: 'Krátké',
        back: () => '',
        front: (c) => `<path d="M73 52 Q70 20 100 17 Q130 20 127 52 Q126 38 100 35 Q74 38 73 52Z" fill="${c}"/><path d="M82 28 Q100 20 118 28" stroke="${BF.mix(c, 0.3)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>` },
      { id: 'curly', name: 'Kudrnaté',
        back: () => '',
        front: (c) => {
          const cs = [[76, 40], [84, 26], [98, 20], [112, 24], [123, 36], [126, 50], [74, 52], [92, 32], [108, 30]];
          return `<path d="M73 52 Q70 24 100 21 Q130 24 127 52 Q126 40 100 37 Q74 40 73 52Z" fill="${c}"/>` +
            cs.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i > 6 ? 7 : 9}" fill="${i % 2 ? BF.mix(c, -0.1) : c}"/>`).join('') +
            `<path d="M84 22 Q96 14 112 20" stroke="${BF.mix(c, 0.32)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
        } },
    ],
  };
})();
