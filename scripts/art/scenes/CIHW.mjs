// ストーナーメタル / 砂漠の昼寝番: 砂漠の巨大な夕日の前を、家財とアンプを背負って歩く長毛のマンモス
export default (k) => {
  const { linear, radial, rect, glow, shape, poly, blur, between, n, rnd, noise } = k;

  // 点列をなめらかにつなぐ(Catmull-Rom)
  const curve = (pts, closed = false, k = 10) => {
    const out = [], L = pts.length, at = (i) => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let j = 0; j < k; j++) {
        const t = j / k, q = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3);
        out.push([q(0), q(1)]);
      }
    }
    if (!closed) out.push(pts.at(-1));
    return out;
  };
  // 太さの変わる帯。w は 0..1 の位置に対する半幅
  const band = (pts, w) => {
    const c = curve(pts), l = [], r = [];
    c.forEach(([x, y], i) => {
      const p = c[Math.max(0, i - 1)], q = c[Math.min(c.length - 1, i + 1)], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, h = w(i / (c.length - 1));
      l.push([x - ((q[1] - p[1]) / m) * h, y + ((q[0] - p[0]) / m) * h]);
      r.push([x + ((q[1] - p[1]) / m) * h, y - ((q[0] - p[0]) / m) * h]);
    });
    return poly([...l, ...r.toReversed()]);
  };
  const inside = (pts, x, y) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++)
      if (pts[i][1] > y !== pts[j][1] > y && x < ((pts[j][0] - pts[i][0]) * (y - pts[i][1])) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c;
    return c;
  };
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

  // 空: 上のターコイズから錆びた橙へ。太陽を囲む輪で70年代らしく
  const SX = 545, SY = 545;
  let b = rect(linear([[0, '#0f4a50'], [0.2, '#2f7f7a'], [0.36, '#a89a5c'], [0.52, '#d9822c'], [0.74, '#b8431a']]));
  for (const [r, c, a] of [[540, '#d9a23a', 0.2], [470, '#e08a2c', 0.34], [402, '#d9641f', 0.55]]) b += `<circle cx="${SX}" cy="${SY}" r="${r}" fill="${c}" fill-opacity="${a}"/>`;
  b += glow(SX, SY, 560, '#ffc24a', 0.5);
  b += `<circle cx="${SX}" cy="${SY}" r="338" fill="${linear([[0, '#fff0b0'], [0.4, '#ffd05a'], [0.75, '#f79a2c'], [1, '#dd5a1c']])}"/>`;
  // 横に流れる薄雲
  const streak = (x, y, w, h, c, a) => shape(band([[x - w, y + 6], [x - w * 0.3, y - 5], [x + w * 0.35, y + 4], [x + w, y - 4]], (t) => h * Math.sin(Math.PI * t) ** 0.8 * (0.75 + 0.35 * Math.sin(t * 17 + x))), c, `fill-opacity="${a}"`);
  for (const [x, y, w, h, c, a] of [[130, 300, 260, 13, '#e9b45a', 0.75], [70, 336, 190, 9, '#c4551f', 0.8], [900, 262, 230, 13, '#e9b45a', 0.7], [960, 300, 190, 10, '#b8431a', 0.75], [850, 470, 260, 9, '#a83a16', 0.55], [120, 480, 230, 9, '#a83a16', 0.6], [160, 560, 200, 7, '#ffd27a', 0.5], [940, 600, 180, 8, '#ffd27a', 0.45], [500, 236, 300, 8, '#e9b45a', 0.5]]) b += streak(x, y, w, h, c, a);

  // 奥: メサ(卓状の岩山)
  const mesa = (x, w, top, base, c1, c2) => {
    const p = [[x - w * 0.72, base], [x - w * 0.52, top + (base - top) * 0.5], [x - w * 0.47, top + 6]];
    for (let i = 0; i <= 6; i++) p.push([x - w * 0.42 + (w * 0.84 * i) / 6, top + between(-5, 5)]);
    p.push([x + w * 0.47, top + 8], [x + w * 0.53, top + (base - top) * 0.52], [x + w * 0.75, base]);
    let s = shape(poly(p), linear([[0, c1], [1, c2]]));
    for (let i = 0; i < 9; i++) { const u = x - w * 0.4 + rnd() * w * 0.8; s += shape(poly([[u, top + 8], [u + 7, top + 10], [u + 3, top + (base - top) * between(0.4, 0.62)]]), '#4a1a10', 'fill-opacity=".5"'); }
    return s;
  };
  b += mesa(120, 200, 648, 780, '#b3522a', '#8f3015') + mesa(290, 90, 700, 780, '#a8431f', '#8f3015') + mesa(905, 230, 630, 780, '#a8431f', '#7d2812');
  b += rect(linear([[0, '#ffb347', 0], [1, '#e57a26', 0.75]]), 0, 690, 1000, 90);

  // 砂丘
  const dune = (pts, light, dark) => {
    const c = curve([[-20, pts[0][1]], ...pts, [1020, pts.at(-1)[1]]]);
    return shape(poly([...c, [1020, 1010], [-20, 1010]]), linear([[0, light], [0.22, mix(light, dark, 0.55)], [1, dark]])) + `<path d="M${c.map((p) => p.map(n).join(' ')).join('L')}" fill="none" stroke="#ffcf6b" stroke-width="4" stroke-opacity=".7"/>`;
  };
  b += dune([[60, 770], [240, 748], [430, 776], [640, 752], [830, 775], [960, 758]], '#e88a30', '#8a3412');
  b += glow(SX, 780, 330, '#ffc04a', 0.5);

  // サボテン。太陽側に縁の光
  const cactus = (x, y, h, side) => {
    const w = h * 0.075, parts = [
      [[[x, y], [x, y - h * 0.5], [x, y - h]], w * 1.1],
      [[[x, y - h * 0.38], [x - h * 0.13, y - h * 0.38], [x - h * 0.21, y - h * 0.45], [x - h * 0.22, y - h * 0.72]], w * 0.72],
      [[[x, y - h * 0.5], [x + h * 0.12, y - h * 0.5], [x + h * 0.19, y - h * 0.57], [x + h * 0.2, y - h * 0.86]], w * 0.68]];
    let s = '';
    for (const [p, q] of parts) {
      const f = (t) => q * Math.min(1, Math.sqrt(Math.max(0, (1 - t) * 9)));
      s += shape(band(p, f), '#23130f') + shape(band(p.map(([u, v]) => [u + side * q * 0.62, v + q * 0.1]), (t) => f(t) * 0.26), '#e08a34');
      s += shape(band(p.map(([u, v]) => [u - side * q * 0.2, v + q * 0.2]), (t) => f(t) * 0.12), '#3f5a45');
    }
    return s;
  };
  b += cactus(70, 800, 120, 1) + cactus(872, 790, 96, -1) + cactus(196, 778, 54, 1);

  // ---- マンモス(左向き) ----
  const OX = 28, G = 868;
  const at = (p) => p.map(([x, y]) => [x + OX, y]);
  const leg = (x, top, lean, w) => curve(at([[x - w, top], [x - w + lean * 0.4, (top + G) / 2], [x - w - 4 + lean, G - 20], [x - w - 10 + lean, G], [x + w + 6 + lean, G], [x + w + lean, G - 24], [x + w + 2 + lean * 0.4, (top + G) / 2], [x + w + 4, top]]), true);
  const farLegs = [leg(524, 660, -8, 36), leg(650, 660, 6, 38)];
  const nearLegs = [leg(428, 690, -6, 42), leg(752, 660, 4, 45)];
  const body = curve(at([[392, 336], [432, 352], [462, 392], [498, 372], [556, 346], [616, 362], [690, 410], [756, 470], [800, 560], [806, 640], [796, 706], [740, 690], [640, 690], [540, 704], [450, 726], [392, 712], [350, 664], [318, 612], [306, 540], [310, 470], [326, 400], [352, 352]]), true);
  const trunk = [[372, 470], [318, 560], [290, 660], [290, 730], [278, 790], [238, 812], [214, 786]];
  const trunkPts = curve(at(trunk));

  const fur = (pts, count, col, len, lean) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], hair = [];
    while (hair.length < count) { const x = between(x0, x1), y = between(y0, y1); if (inside(pts, x, y)) hair.push([x, y]); }
    for (let i = 0; i < pts.length; i += 2) hair.push(pts[i]);
    return hair.toSorted((a, c) => c[1] - a[1]).map(([x, y]) => {
      const l = len(x, y) * between(0.75, 1.25), a = lean(x, y) + (noise(x / 60, y / 60) - 0.5) * 0.9, w = between(3.4, 7);
      const ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l, bend = between(-0.12, 0.2) * l;
      return shape(`M${n(x - w)} ${n(y)}Q${n((x + ex) / 2 + bend - w)} ${n((y + ey) / 2)} ${n(ex)} ${n(Math.min(ey, G + 4))}Q${n((x + ex) / 2 + bend + w)} ${n((y + ey) / 2)} ${n(x + w)} ${n(y)}Z`, col(x, y));
    }).join('');
  };
  // 体毛の色: 房ごとの明暗 + 背中側ほど夕日で赤く焼ける
  const topY = (x) => { let m = 999; for (const p of body) if (Math.abs(p[0] - x) < 9 && p[1] < m) m = p[1]; return m; };
  const tops = Array.from({ length: 101 }, (_, i) => topY(i * 10));
  const furCol = (x, y) => {
    const d = y - (tops[Math.round(Math.max(0, Math.min(1000, x)) / 10)] ?? 400), clump = noise(x / 26, y / 70);
    const lit = Math.max(0, 1 - d / 210) * 0.75 + (clump - 0.45) * 0.7 + (rnd() - 0.5) * 0.16;
    if (d < 20) return mix('#e8842a', '#ffc65e', rnd());
    return lit > 0.5 ? mix('#8f3d16', '#cf6b24', Math.min(1, (lit - 0.5) * 2)) : mix('#24100c', '#8f3d16', Math.max(0, lit * 2));
  };
  const dark = (x, y) => mix('#160a09', '#4a1f10', noise(x / 20, y / 60) * (1 - (y - 680) / 300));

  // 地面の影
  b += `<g ${blur(9)}><ellipse cx="${560 + OX}" cy="${G + 8}" rx="330" ry="22" fill="#2a0f0a" fill-opacity=".8"/></g>`;
  for (const l of farLegs) b += shape(poly(l), '#1b0c0a') + fur(l, 70, () => mix('#140908', '#35150c', rnd()), () => 40, () => 0.05);
  // 奥の牙
  const tusk = (dx, dy, c, w) => {
    const t = at([[330, 604], [286, 700], [196, 762], [104, 736], [66, 650], [92, 566], [140, 530]]).map(([x, y]) => [x + dx, y + dy]);
    return shape(band(t, (u) => w * (1 - u) ** 0.55 + 1.5), c[0]) + shape(band(t.map(([x, y], i) => [x - 2, y - 4 + i * 0.4]), (u) => w * 0.62 * (1 - u) ** 0.55 + 0.8), c[1]) + shape(band(t.map(([x, y]) => [x - 3, y - 9]), (u) => w * 0.2 * (1 - u) ** 0.6 + 0.4), c[2]);
  };
  b += tusk(66, -14, ['#4a2010', '#96602a', '#c08a40'], 15);
  for (const l of nearLegs) b += shape(poly(l), '#24100c') + fur(l, 130, dark, () => 46, () => 0.03);
  for (const [x, w] of [[422, 40], [756, 44]]) for (let i = 0; i < 4; i++) b += `<ellipse cx="${x + OX - w + 6 + i * (w * 0.6)}" cy="${G - 5}" rx="10" ry="8" fill="#c98a4a"/>`;
  b += shape(poly(body), '#2c130d');
  b += shape(band(at(trunk), (t) => 40 - 25 * t), '#2c130d');
  // 腹の長い毛 → 体 → 頭の順に重ねる
  b += fur(body, 1500, furCol, (x, y) => (y > 640 ? 78 : 58), (x) => (x < 430 + OX ? 0.05 : 0.32));
  trunkPts.forEach(([x, y], i) => {
    if (y < 610 && i < 25) return;
    const t = i / (trunkPts.length - 1), w = 40 - 25 * t;
    if (i % 2 === 0) b += `<path d="M${n(x - w * 0.9)} ${n(y - 4)}Q${n(x)} ${n(y + 12)} ${n(x + w * 0.85)} ${n(y - 2)}" stroke="${mix('#7a3413', '#1f0d0a', 0.25 + rnd() * 0.5)}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  });
  b += shape(band(trunkPts.filter((_, i) => i > 17 && i % 5 === 0).map(([x, y], i, a) => { const t = 0.3 + (0.7 * i) / a.length; return [x - (36 - 25 * t) * (y < 760 ? 1 : 0.5), y + (y > 760 ? 9 : 0)]; }), (t) => 4.5 * (1 - t * 0.6)), '#f09a3a');
  // 頭頂のふさ毛、耳、目
  const ear = curve(at([[418, 470], [452, 484], [464, 540], [444, 594], [418, 584], [404, 530]]), true);
  b += shape(poly(ear), '#1c0c0a') + fur(ear, 60, (x, y) => mix('#5a2611', '#b0561f', rnd() * (1 - (y - 470) / 220)), () => 44, () => 0.25);
  for (let i = 0; i < 46; i++) { const a = between(-1, 1), x = 384 + OX + a * 46, y = 344 + a * a * 22 + between(-4, 26); b += shape(`M${n(x - 6)} ${n(y)}Q${n(x + a * 12)} ${n(y - 26)} ${n(x + 12 + a * 40)} ${n(y + 42)}Q${n(x + 8 + a * 10)} ${n(y)} ${n(x + 6)} ${n(y)}Z`, mix('#a84a18', '#ffb950', rnd() * 0.9)); }
  const E = [350 + OX, 512];
  b += `<ellipse cx="${E[0]}" cy="${E[1]}" rx="21" ry="15" fill="#120706"/><path d="M${E[0] - 24} ${E[1] - 6}Q${E[0]} ${E[1] - 28} ${E[0] + 26} ${E[1] - 2}" stroke="#d0762c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${E[0] - 3}" cy="${E[1] + 1}" r="8" fill="#ffb638"/><circle cx="${E[0] - 4}" cy="${E[1] + 2}" r="4.5" fill="#120706"/><path d="M${E[0] - 17} ${E[1] - 1}Q${E[0]} ${E[1] - 5} ${E[0] + 17} ${E[1] + 1}L${E[0] + 14} ${E[1] - 12}L${E[0] - 12} ${E[1] - 12}Z" fill="#4a1f10"/>`;
  // 手前の牙
  b += tusk(0, 0, ['#7a3d18', '#f2d79a', '#fff6d4'], 23);
  b += fur(curve(at([[306, 566], [350, 560], [366, 604], [330, 628], [304, 610]]), true), 40, () => mix('#3a170d', '#9c4619', rnd()), () => 34, () => 0.1);

  // 背中の荷: 毛布、荷台、テント、アンプ
  const P = [560 + OX, 356];
  const cloth = poly(curve(at([[520, 366], [560, 350], [640, 372], [722, 436], [716, 560], [690, 548], [662, 566], [634, 546], [604, 560], [574, 540], [540, 548], [524, 460]]), true));
  b += `<clipPath id="cloth"><path d="${cloth}"/></clipPath>` + shape(cloth, linear([[0, '#2f8f86'], [0.5, '#1f6a66'], [1, '#123f42']]));
  for (const [y, c] of [[30, '#e8b03c'], [62, '#c4471c'], [150, '#e8b03c']]) b += `<path d="M${526 + OX} ${372 + y}Q${620 + OX} ${352 + y} ${718 + OX} ${438 + y}" stroke="${c}" stroke-width="13" fill="none" clip-path="url(#cloth)"/>`;
  b += shape(poly([[P[0] + 60, 356], [P[0] + 152, 356], [P[0] + 146, 424]]), '#4a2010');
  b += rect('#3a1a10', P[0] - 40, 344, 196, 15) + rect('#f0a040', P[0] - 40, 342, 196, 4);
  const tent = [P[0] + 8, 343];
  b += shape(poly([[tent[0] - 44, tent[1]], [tent[0], tent[1] - 84], [tent[0] + 48, tent[1]]]), linear([[0, '#f6cf6a'], [0.45, '#d98a2a'], [1, '#8f3d16']], 0, 0, 1, 0));
  b += shape(poly([[tent[0] - 14, tent[1]], [tent[0], tent[1] - 58], [tent[0] + 16, tent[1]]]), '#3a140c') + `<path d="M${tent[0] - 5} ${tent[1] - 94}L${tent[0]} ${tent[1] - 84}L${tent[0] + 6} ${tent[1] - 95}" stroke="#3a140c" stroke-width="5" fill="none"/>`;
  const A = [P[0] + 66, 343];
  b += rect('#1a0f0e', A[0], A[1] - 96, 78, 96) + rect('#e8b03c', A[0] + 5, A[1] - 91, 68, 20) + rect('#54301f', A[0] + 5, A[1] - 66, 68, 60);
  for (const x of [22, 56]) for (const y of [-51, -21]) b += `<circle cx="${A[0] + x}" cy="${A[1] + y}" r="13" fill="#1a0f0e"/><circle cx="${A[0] + x}" cy="${A[1] + y}" r="5" fill="#a86a34"/>`;
  for (let i = 0; i < 4; i++) b += `<circle cx="${A[0] + 15 + i * 14}" cy="${A[1] - 81}" r="4" fill="#3a140c"/>`;
  b += `<path d="M${A[0] + 80} ${A[1] - 96}V${A[1]}" stroke="#ffc65e" stroke-width="5"/>`;

  // 手前の砂丘と、暗く落とした最下段
  b += dune([[80, 880], [260, 862], [480, 874], [700, 866], [900, 884]], '#b85a1e', '#1c0b0a');
  for (let i = 0; i < 12; i++) { const y = 888 + i * 7, x = between(60, 900); b += `<path d="M${n(x - 90)} ${n(y)}q60 -8 120 0t120 -3" stroke="#e08a34" stroke-opacity="${n(0.5 - i * 0.035)}" stroke-width="3" fill="none"/>`; }
  b += rect(linear([[0, '#1c0b0a', 0], [0.6, '#1c0b0a', 0.85], [1, '#120606', 0.95]]), 0, 880, 1000, 120);
  b += cactus(930, 930, 215, -1);
  for (let i = 0; i < 60; i++) b += `<circle cx="${n(rnd() * 1000)}" cy="${n(between(780, 900))}" r="${n(between(1.4, 3))}" fill="#ffd27a" fill-opacity=".7"/>`;

  return {
    body: b,
    logo: {
      font: 'potta-one', warp: 'wave', box: { x: 80, y: 58, w: 840, h: 140 }, join: 'round',
      fill: [[0, '#fff3c4'], [0.45, '#ffc845'], [1, '#ee7a1f']],
      outlines: [{ color: '#f3e2b0', width: 44 }, { color: '#1f7f7a', width: 33 }, { color: '#4a1a10', width: 19 }],
      shadow: { color: '#2a0f0a', dx: 6, dy: 12, width: 44 },
    },
    title: { font: 'shojumaru', x: 500, y: 962, size: 34, color: '#ffd27a', outline: '#1c0b0a' },
  };
};
