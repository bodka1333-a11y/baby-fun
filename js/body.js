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
      sw: 28, cw: 26, ww: 22, hw: 30, nk: 8, aw: 12.5, head: 'g',
      prof: [[90, 9], [96, 20], [102, 27], [110, 28], [128, 26], [160, 22], [176, 27], [192, 30], [206, 28]],
      legC: [[198, 15], [282, 14], [350, 12.5]], legW: [[198, 29], [282, 19], [350, 12.5]],
    }),
    boy: mk({
      sw: 31, cw: 30, ww: 26, hw: 29.5, nk: 9, aw: 14, head: 'b',
      prof: [[90, 10], [96, 24], [102, 30], [110, 31], [128, 30], [160, 26], [176, 28.5], [192, 29.5], [206, 27]],
      legC: [[198, 15], [282, 14.5], [350, 13]], legW: [[198, 29], [282, 20], [350, 13.5]],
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


  // silueta kůže (pro masku šrámů): nohy, chodidla, trup, krk, paže a ruce – vše bíle
  BF.skinShapes = (G) => {
    let o = '';
    for (const d of [-1, 1]) {
      o += `<path d="${BF.leg(G, d, 0, 198, 352)}" fill="#fff"/><ellipse cx="${100 + d * G.lc(350)}" cy="361" rx="12.5" ry="9" fill="#fff"/>`;
      const [p0, p1, p2] = G.arm(d), h = G.hand(d);
      o += `<path d="M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}" stroke="#fff" stroke-width="${G.aw}" fill="none" stroke-linecap="round"/><ellipse cx="${h[0] - d}" cy="${h[1]}" rx="6.8" ry="7.2" fill="#fff"/>`;
    }
    const L = G.prof.map(([y, x]) => [100 - x, y]), R = G.prof.map(([y, x]) => [100 + x, y]).reverse();
    o += `<path d="${curve(L.concat([[100, 210]], R), true)}" fill="#fff"/>`;
    o += `<path d="M${100 - G.nk} 72 L${100 + G.nk} 72 L${100 + G.nk + 1.5} 98 Q100 106 ${100 - G.nk - 1.5} 98Z" fill="#fff"/>`;
    return o;
  };
  /* ---------- tělo + výchozí sportovní set ---------- */
  BF.body = (g, skin) => {
    const G = BF.GEO[g], k = skin, s2 = BF.mix(k, -0.1), s3 = BF.mix(k, -0.18);
    let o = '';
    // nohy a chodidla
    for (const d of [-1, 1]) {
      o += `<path d="${BF.leg(G, d, 0, 198, 352)}" fill="${k}"/>`;
      o += `<ellipse cx="${100 + d * G.lc(350)}" cy="361" rx="12.5" ry="9" fill="${k}"/>`;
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
      o += `<ellipse cx="${h[0] - d * 1}" cy="${h[1]}" rx="${g === 'girl' ? 6.6 : 7.2}" ry="${g === 'girl' ? 7 : 7.6}" fill="${k}"/>`;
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
    const rx = g === 'girl' ? 26.6 : 27.4, ry = 30.5, hp = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a);
      hp.push([100 + rx * sn * (cs < 0 ? 1.03 : 1), 54.5 - ry * cs]);   // plnější tváře dole
    }
    const brow = BF.mix(hairColor, -0.2);
    let o = `<circle cx="73.6" cy="60" r="5.4" fill="${s2}"/><circle cx="126.4" cy="60" r="5.4" fill="${s2}"/>`;
    o += `<path d="${curve(hp, true)}" fill="${k}"/>`;
    o += `<path d="M118 38 Q126 58 118 74 Q111 83 100 84 Q120 70 118 38Z" fill="${s3}" opacity=".16"/>`;
    // tváře
    o += `<ellipse cx="80" cy="71" rx="6.4" ry="3.8" fill="#ff8aa0" opacity=".4"/><ellipse cx="120" cy="71" rx="6.4" ry="3.8" fill="#ff8aa0" opacity=".4"/>`;
    // kulaté oči s velkými odlesky
    for (const d of [-1, 1]) {
      const cx = 100 + d * 11, cy = 59;
      o += `<g class="eye"><ellipse cx="${cx}" cy="${cy}" rx="6.3" ry="6.9" fill="#2a2038"/>`;
      o += `<ellipse cx="${cx}" cy="${cy + 1.6}" rx="4.7" ry="4.6" fill="${eye}" opacity=".85"/>`;
      o += `<circle cx="${cx - 1.9}" cy="${cy - 2.3}" r="2.7" fill="#fff"/><circle cx="${cx + 2.1}" cy="${cy + 2.9}" r="1.2" fill="#fff" opacity=".9"/></g>`;
      if (g === 'girl') o += `<path d="M${cx + d * 5.6} ${cy - 3} l${d * 2.4} -1.8" stroke="#2a2038" stroke-width="1.3" stroke-linecap="round" fill="none"/>`;
      // obočí (jemné, krátké)
      o += `<path d="M${cx - 4.6} ${g === 'girl' ? 49.4 : 49.6} Q${cx} ${g === 'girl' ? 46.6 : 47.6} ${cx + 4.6} ${g === 'girl' ? 49 : 49.2}" stroke="${brow}" stroke-width="${g === 'girl' ? 1.5 : 2.3}" stroke-linecap="round" fill="none"/>`;
    }
    o += `<path d="M98.8 68 Q100 70 101.2 68" fill="none" stroke="${s3}" stroke-width="1.4" stroke-linecap="round"/>`;
    o += `<path d="M${g === 'girl' ? 94.6 : 94} 74.6 Q100 79.4 ${g === 'girl' ? 105.4 : 106} 74.6" fill="none" stroke="#d65f74" stroke-width="2.1" stroke-linecap="round"/>`;
    return o;
  };

  /* ---------- účesy (back = za tělem, front = nad obličejem) ---------- */

  /* ---------- pomocníci pro nové účesy ---------- */
  const lo = (c) => BF.mix(c, -0.16);
  const shine = (c, d) => `<path d="${d}" stroke="${BF.mix(c, 0.32)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const qpath = (p0, p1, p2, n) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
  });
  const chain = (c, pts, rx, ry, tie) => {
    let b = '';
    pts.forEach(([x, y], i) => { b += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="${i % 2 ? lo(c) : c}" transform="rotate(${i % 2 ? 26 : -26} ${r1(x)} ${r1(y)})"/>`; });
    const [x, y] = pts[pts.length - 1];
    return b + `<path d="M${r1(x - rx * 0.7)} ${r1(y + ry)} Q${r1(x)} ${r1(y + ry + 11)} ${r1(x + rx * 0.7)} ${r1(y + ry)}Z" fill="${c}"/><rect x="${r1(x - rx)}" y="${r1(y + ry - 1)}" width="${rx * 2}" height="4" rx="2" fill="${tie}"/>`;
  };

  // plynulý cop z propletených šikmých pramenů podél Bézierovy křivky (špička zúžená, žlutá gumička)
  const plait = (c, P, n, w0, w1, band) => {
    const B = (t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); };
    const T = (t) => { const a = B(Math.max(0, t - 0.01)), b = B(Math.min(1, t + 0.01)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const hi = BF.mix(c, 0.2), dk = BF.mix(c, -0.24), W = (t) => w0 + (w1 - w0) * t;
    // podklad: zúžená stuha podél osy copu
    const Lr = [], Rr = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, [x, y] = B(t), th = T(t), h = W(t) / 2;
      Lr.push([x - Math.sin(th) * h, y + Math.cos(th) * h]); Rr.push([x + Math.sin(th) * h, y - Math.cos(th) * h]);
    }
    let o = `<path d="${curve(Lr, false, 'M')} ${curve(Rr.slice().reverse(), false, 'L')}Z" fill="${dk}"/>`;
    // propletené šikmé prameny (krátké, překrývající se, uvnitř stuhy)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) * 0.97, w = W(t), [x, y] = B(t), th = T(t), side = i % 2 ? 1 : -1;
      const nx = -Math.sin(th), ny = Math.cos(th), off = w * 0.2 * side, cx = x + nx * off, cy = y + ny * off;
      o += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(w * 0.56)}" ry="${r1(w * 0.25)}" transform="rotate(${r1((th * 180) / Math.PI + 90 + side * 34)} ${r1(cx)} ${r1(cy)})" fill="${i % 2 ? c : hi}" stroke="${dk}" stroke-width=".6"/>`;
    }
    // špička
    const [ex, ey] = B(1), th1 = T(1), hw = w1 / 2;
    o += `<path d="M${r1(ex - Math.sin(th1) * hw)} ${r1(ey + Math.cos(th1) * hw)} Q${r1(ex + Math.cos(th1) * 6)} ${r1(ey + Math.sin(th1) * 6)} ${r1(ex + Math.cos(th1) * 13)} ${r1(ey + Math.sin(th1) * 13)} Q${r1(ex + Math.cos(th1) * 6)} ${r1(ey + Math.sin(th1) * 6)} ${r1(ex + Math.sin(th1) * hw)} ${r1(ey - Math.cos(th1) * hw)}Z" fill="${c}" stroke="${dk}" stroke-width=".6" stroke-linejoin="round"/>`;
    // gumička
    const bandT = band, [bx, by] = B(bandT), bt = T(bandT), bw = w0 + (w1 - w0) * bandT;
    o += `<ellipse cx="${r1(bx)}" cy="${r1(by)}" rx="${r1(bw * 0.62)}" ry="2.6" transform="rotate(${r1((bt * 180) / Math.PI + 90)} ${r1(bx)} ${r1(by)})" fill="#ffd23f" stroke="#d9a400" stroke-width=".6"/>`;
    return o;
  };
  const capS = (c) => `<path d="M72 56 Q68 20 100 17 Q132 20 128 56 Q124 40 100 38 Q76 40 72 56Z" fill="${c}"/>`;
  const napeBack = (c) => `<path d="M72 56 Q66 18 100 16 Q134 18 128 56 Q130 74 124 84 L76 84 Q70 74 72 56Z" fill="${c}"/>`;
  const bangs = (c) => `<path d="M72 58 Q66 20 100 17 Q134 20 128 58 Q125 44 114 38 Q104 49 86 44 Q76 48 72 58Z" fill="${c}"/>`;
  const bun = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><path d="M${cx - r * 0.6} ${cy - r * 0.2} Q${cx} ${cy - r * 0.95} ${cx + r * 0.6} ${cy - r * 0.1} Q${cx + r * 0.5} ${cy + r * 0.6} ${cx - r * 0.1} ${cy + r * 0.5}" stroke="${lo(c)}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="${cx - r * 0.35}" cy="${cy - r * 0.45}" r="${r * 0.22}" fill="#fff" opacity=".3"/>`;

  BF.HAIR = {
    girl: [
      { id: 'long', name: 'Dlouhé',
        back: (c) => `<path d="M72 56 Q66 16 100 15 Q134 16 128 56 Q140 82 139 100 Q137 118 124 124 Q100 130 76 124 Q63 118 61 100 Q60 82 72 56Z" fill="${c}"/><path d="M68 84 Q65 100 69 116 M132 84 Q135 100 131 116 M84 90 Q81 104 85 120 M116 90 Q119 104 115 120" stroke="${BF.mix(c, -0.25)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/>`,
        front: (c) => `<path d="M72 58 Q66 20 100 17 Q134 20 128 58 Q125 44 114 38 Q104 49 86 44 Q76 48 72 58Z" fill="${c}"/><path d="M72 56 Q62 80 65 104 Q74 110 79 100 Q74 82 80 62Z M128 56 Q138 80 135 104 Q126 110 121 100 Q126 82 120 62Z" fill="${c}"/><path d="M80 34 Q96 22 118 30 M76 52 Q84 40 98 38 M67 76 Q65 90 68 100 M133 76 Q135 90 132 100" stroke="${BF.mix(c, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>` },
      { id: 'pony', name: 'Culík',
        back: (c) => `<path d="M112 26 Q154 14 156 58 Q158 92 144 108 Q146 84 136 66 Q126 46 112 26Z" fill="${c}"/><path d="M138 46 Q150 74 144 100 M128 38 Q144 62 138 88" stroke="${BF.mix(c, -0.25)}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><path d="M114 30 Q112 22 124 24 Q130 32 120 36Z" fill="${BF.mix(c, -0.12)}"/>`,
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
              const t = i / 8, x = 100 + d * (28 - 4 * t + 3 * Math.sin(t * 3)), y = 64 + t * 46;
              b += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="6.4" ry="5.2" fill="${i % 2 ? BF.mix(c, -0.14) : c}" transform="rotate(${d * (i % 2 ? 24 : -24)} ${r1(x)} ${r1(y)})"/>`;
            }
            const ex = 100 + d * 26, ey = 114;
            b += `<path d="M${ex - 6} ${ey} L${ex + 6} ${ey + 3} L${ex + 6} ${ey - 5} L${ex - 6} ${ey - 2}Z" fill="#ff6fa3"/><circle cx="${ex}" cy="${ey}" r="2.6" fill="#ff3f86"/>`;
            b += `<path d="M${ex - 3} ${ey + 3} Q${ex - 5} ${ey + 8} ${ex - 3} ${ey + 12}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          }
          return b;
        } },
      { id: 'curly', name: 'Kudrnaté',
        back: (c) => [[62, 50, 12], [58, 68, 12.5], [64, 87, 11.5], [138, 50, 12], [142, 68, 12.5], [136, 87, 11.5], [74, 28, 12], [100, 18, 13], [126, 28, 12], [88, 20, 12], [112, 20, 12]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? lo(c) : c}"/>`).join(''),
        front: (c) => capS(c) + [[78, 32, 9], [92, 26, 9], [108, 26, 9], [122, 32, 9], [70, 46, 8], [130, 46, 8], [86, 40, 7], [100, 38, 7.5], [114, 40, 7]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? lo(c) : c}"/>`).join('') + shine(c, 'M80 26 Q94 18 112 22') },
      { id: 'braid1', name: 'Cop',
        back: napeBack,
        front: (c) => bangs(c) + shine(c, 'M80 34 Q96 22 118 30') + chain(c, qpath([124, 64], [140, 96], [120, 132], 10), 6, 5.2, '#ff7fb5') },
      { id: 'bun', name: 'Drdol',
        back: () => '',
        front: (c) => bun(100, 13, 13.5, c) + capS(c) + `<rect x="91" y="21" width="18" height="4.4" rx="2.2" fill="#ff7fb5"/>` + shine(c, 'M80 36 Q94 26 112 30') + `<path d="M73 56 Q72 70 76 80 M127 56 Q128 70 124 80" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
      { id: 'palm', name: 'Palmička',
        back: (c) => `<path d="M100 20 Q64 -12 55 30 Q53 44 60 58 Q68 44 84 33Z" fill="${c}"/><path d="M100 20 Q136 -12 145 30 Q147 44 140 58 Q132 44 116 33Z" fill="${lo(c)}"/><path d="M100 24 Q80 2 100 -4 Q120 2 100 24Z" fill="${c}"/><path d="M62 30 Q60 52 66 66 M138 30 Q140 52 134 66" stroke="${BF.mix(c, 0.3)}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`,
        front: (c) => capS(c) + `<ellipse cx="100" cy="22" rx="10" ry="4.8" fill="#ff7fb5"/><ellipse cx="97" cy="21" rx="4" ry="1.6" fill="#fff" opacity=".4"/>` + shine(c, 'M82 36 Q96 28 114 32') },
      { id: 'rumi', name: 'Rumi', hint: '#ff7fb5',
        // zadní vrstva: hmota vlasů jen nad ušima (nic pod tváře ani pod bradu) + cop ZA hlavou, tělem i rukou
        back: (c) => `<path d="M72 58 Q66 18 100 16 Q134 18 128 58 Q122 52 100 50 Q78 52 72 58Z" fill="${BF.mix(c, -0.1)}"/>` +
          plait(c, [[108, 34], [142, 28], [153, 100], [134, 146]], 21, 17, 5.5, 0.82),
        // přední vrstva: hladce stažené vlasy na čele a po stranách nad ušima
        front: (c) => `<path d="M72 58 Q67 20 100 17 Q133 20 128 58 Q127 50 120 44 Q110 38 100 38 Q90 38 80 44 Q73 50 72 58Z" fill="${c}"/>` +
          shine(c, 'M80 34 Q96 24 118 30') + `<path d="M100 18 Q99 28 100 38" stroke="${BF.mix(c, -0.25)}" stroke-width="1.3" fill="none" opacity=".6"/>` },
      { id: 'mira', name: 'Mira', hint: '#c4162f',
        back: (c) => `<path d="M70 56 Q62 14 100 14 Q138 14 130 56 Q146 100 142 140 Q120 150 100 144 Q80 150 58 140 Q54 100 70 56Z" fill="${c}"/>`,
        front: (c) => `<path d="M100 17 Q68 18 70 60 Q71 84 62 108 Q58 126 62 140 Q74 142 79 126 Q82 96 83 66 Q90 42 100 38 Q110 42 117 66 Q118 96 121 126 Q126 142 138 140 Q142 126 138 108 Q129 84 130 60 Q132 18 100 17Z" fill="${c}"/><path d="M100 17 L100 38" stroke="${lo(c)}" stroke-width="1.6"/>` + shine(c, 'M78 40 Q72 70 70 100') + shine(c, 'M122 40 Q128 70 130 100') + shine(c, 'M84 26 Q98 20 104 24') },
      { id: 'zoey', name: 'Zoey', hint: '#2f4fd6',
        back: () => '',
        front: (c) => bun(72, 24, 12.5, c) + bun(128, 24, 12.5, c) + capS(c) + `<path d="M100 17 V38" stroke="${lo(c)}" stroke-width="1.6"/>` + shine(c, 'M80 36 Q94 26 112 30') + `<rect x="64" y="30" width="16" height="3.6" rx="1.8" transform="rotate(-18 72 31)" fill="#ffd23f"/><rect x="120" y="30" width="16" height="3.6" rx="1.8" transform="rotate(18 128 31)" fill="#ffd23f"/>` },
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
