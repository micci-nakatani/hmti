// ブラックメタル / 凍土の隠者: 極夜の氷の山脈とオーロラ。岩の玉座に座る、角のある外套の人影
export default (k) => {
  const { linear, radial, rect, glow, shape, poly, blur, between, n, rnd, noise, stars, mirror } = k;
  const line = (pts, c, w, extra = '') => `<path d="M${pts.map((p) => p.map(n).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const M = [500, 470]; // 人影の頭の真後ろにある低い月

  let b = rect(linear([[0, '#02050a'], [0.25, '#07131f'], [0.48, '#1c3d55'], [0.62, '#7fa9bd'], [0.72, '#b9d4dc']]));
  b += stars(170, '#dcebf2', 470, 2.6);

  // オーロラ: 曲がった裾から上へ伸びる光の幕を細い縦帯で描く
  const curtain = (yAt, h, col, a) => {
    const f = linear([[0, col, 0], [0.45, col, a * 0.4], [0.74, col, a], [0.8, '#dffbef', a * 0.8], [0.86, col, a * 0.6], [1, col, 0]]);
    let s = '';
    for (let x = -30; x < 1030; x += 9) {
      const y = yAt(x), e = 0.1 + noise(x / 26, h) ** 1.5 * 1.5, hh = h * (0.55 + noise(x / 60, h + 9) * 0.8);
      s += `<path d="M${x} ${n(y - hh)}L${x + 12} ${n(y - hh - 8)}L${x + 11} ${n(y)}L${x} ${n(y + 5)}Z" fill="${f}" fill-opacity="${n(Math.min(1, e))}"/>`;
    }
    return `<g ${blur(4)}>${s}</g>`;
  };
  b += curtain((x) => 300 + Math.sin(x / 130) * 38 - x * 0.09, 240, '#3f8f86', 0.55);
  b += curtain((x) => 372 + Math.sin(x / 105 + 2.2) * 44 + (x - 500) * 0.12, 230, '#57c79a', 0.75);

  // 月と、氷晶がつくる暈
  b += glow(M[0], M[1], 470, '#cfe6ee', 0.75);
  b += `<circle cx="${M[0]}" cy="${M[1]}" r="300" fill="none" stroke="#e6f6fa" stroke-opacity=".34" stroke-width="9" ${blur(3)}/>`;
  b += `<circle cx="${M[0]}" cy="${M[1]}" r="168" fill="${radial([[0, '#ffffff'], [0.75, '#eef8fb'], [1, '#c3dde7']])}"/>`;
  for (const [x, y, r] of [[438, 400, 26], [560, 372, 18], [590, 520, 30], [420, 500, 20]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#b7d3de" fill-opacity=".5" ${blur(3)}/>`;

  // 氷の峰: 中央(月)を向いた面だけが光る
  const peak = (cx, top, base, w, lit, mid, dark) => {
    const m = cx < 500 ? 1 : -1, L = [], R = [], C = [], K = 14;
    for (let i = 0; i <= K; i++) {
      const t = i / K, y = top + (base - top) * t, j = i ? 1 : 0;
      L.push([cx - w * t ** 0.85 + between(-1, 1) * w * 0.05 * j, y]);
      R.push([cx + w * t ** 0.85 + between(-1, 1) * w * 0.05 * j, y + between(-6, 6) * j]);
      C.push([cx + between(-1, 1) * w * 0.1 * j * (1 + t) - m * w * 0.14 * t, y + between(-9, 9) * j]);
    }
    const near = m > 0 ? R : L, far = m > 0 ? L : R;
    let s = shape(poly([...far, ...C.toReversed()]), linear([[0, mid], [0.35, dark], [1, dark]])) + shape(poly([...near, ...C.toReversed()]), linear([[0, lit], [0.5, mid], [1, dark]]));
    // 岩肌の筋。暗い面には雪、明るい面には岩の影
    for (let i = 0; i < 26; i++) {
      const t = between(0.1, 0.92), q = Math.floor(t * K), y = top + (base - top) * t, u = rnd();
      const side = rnd() < 0.5, e = side ? near : far, x = C[q][0] + (e[q][0] - C[q][0]) * u * 0.9, l = between(26, 74) * (0.5 + t), d = side ? m : -m;
      s += shape(poly([[x, y], [x + d * l * 0.42, y + l * 0.9], [x + d * l * 0.2, y + l * 0.72], [x + d * l * 0.12, y + l]]), side ? dark : lit, `fill-opacity="${n(between(0.3, 0.75))}"`);
    }
    return s + line(near.slice(0, 9), '#f4fbfd', 4, 'stroke-opacity=".9"');
  };
  for (const [x, t, w] of [[250, 520, 190], [745, 505, 190], [390, 600, 130], [620, 606, 130]]) b += peak(x, t, 820, w, '#cfe2ea', '#7b9fb2', '#54788c');
  b += rect(linear([[0, '#cfe2ea', 0], [1, '#cfe2ea', 0.6]]), 0, 580, 1000, 160);
  for (const [x, t, w] of [[64, 395, 235], [936, 372, 250], [196, 560, 190], [812, 566, 185]]) b += peak(x, t, 900, w, '#a9c6d4', '#3f6378', '#12263a');
  b += `<g ${blur(16)}>` + [[180, 740, 260, 30], [820, 748, 270, 30], [500, 730, 260, 26]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#bcd4de" fill-opacity=".55"/>`).join('') + '</g>';

  // 雪原
  const snow = [];
  for (let x = -10; x <= 1010; x += 20) snow.push([x, 800 + Math.abs(x - 500) * 0.03 + (noise(x / 90, 3) - 0.5) * 34]);
  b += shape(poly([...snow, [1010, 1010], [-10, 1010]]), linear([[0, '#a9c6d4'], [0.25, '#4d7389'], [0.62, '#10202f'], [1, '#03070c']]));
  b += glow(500, 800, 300, '#e4f2f7', 0.6);

  // ---- 岩の玉座 ----
  const slab = (pts, edge) => {
    let s = shape(poly(pts), linear([[0, '#1d3446'], [0.4, '#0c1926'], [1, '#04090f']]));
    // 頂点から裾へ落ちる稜線で、月側の面と影の面に割る
    const top = pts.reduce((a, c) => (c[1] < a[1] ? c : a)), i0 = pts.indexOf(top), A = pts[0], B = pts.at(-1), crack = [top];
    for (let i = 1; i <= 7; i++) { const t = i / 7; crack.push([top[0] + (A[0] * 0.55 + B[0] * 0.45 - top[0]) * t + between(-9, 9), top[1] + (A[1] - top[1]) * t]); }
    s += shape(poly([...pts.slice(0, i0 + 1), ...crack.slice(1)]), linear([[0, '#6f97ab'], [0.45, '#2c4b60'], [1, '#0a141f']]));
    for (let i = 0; i < 9; i++) { const c = crack[1 + Math.floor(rnd() * 5)], l = between(14, 36), d = (i % 2 ? 1 : -1) * Math.sign(B[0] - A[0]); s += shape(poly([[c[0], c[1] - l], [c[0] + d * l * 0.7, c[1] + l * 0.2], [c[0] + d * l * 0.2, c[1] + l * 0.9]]), i % 2 ? '#02060b' : '#8fb4c6', 'fill-opacity=".45"'); }
    return s + line(pts.slice(...edge), '#d9edf4', 5, 'stroke-opacity=".85"');
  };
  for (const m of [-1, 1]) {
    const X = (p) => p.map(([x, y]) => [500 + m * x, y]);
    b += slab(X([[118, 860], [128, 560], [150, 430], [182, 322], [196, 420], [214, 540], [232, 640], [262, 872]]), [0, 4]);
    b += slab(X([[92, 860], [84, 640], [98, 540], [120, 452], [136, 546], [148, 640], [170, 870]]), [0, 4]);
    b += slab(X([[210, 880], [218, 700], [246, 596], [262, 690], [282, 780], [304, 884]]), [0, 3]);
    b += slab(X([[268, 890], [282, 800], [306, 742], [324, 806], [352, 890]]), [0, 3]);
    // 氷柱と割れ目
    for (let i = 0; i < 9; i++) { const x = between(130, 280), y = between(640, 830), l = between(24, 60); b += shape(poly(X([[x, y], [x + 9, y - 3], [x + 5, y + l]])), '#8fb4c6', 'fill-opacity=".55"'); }
    // 肘掛け
    b += shape(poly(X([[88, 716], [196, 706], [214, 730], [206, 880], [90, 880]])), linear([[0, '#2b4a5f'], [0.16, '#0c1824'], [1, '#04080d']])) + line(X([[92, 716], [196, 706], [212, 728]]), '#cfe6ee', 6);
  }
  b += shape(poly([[210, 880], [260, 866], [740, 866], [790, 880], [830, 925], [170, 925]]), linear([[0, '#34566b'], [0.25, '#0e1c29'], [1, '#04080d']])) + line([[214, 879], [262, 866], [738, 866], [786, 879]], '#b9d6e1', 5);

  // ---- 人影 ----
  const INK = '#04070c';
  const antler = (m) => {
    const X = (p) => p.map(([x, y]) => [500 + m * x, y]);
    let s = '';
    const horn = (p, w) => { const q = X(p), l = [], r = []; q.forEach(([x, y], i) => { const a = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)], h = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, v = w * (1 - i / (q.length - 1)) + 0.6; l.push([x - ((c[1] - a[1]) / h) * v, y + ((c[0] - a[0]) / h) * v]); r.push([x + ((c[1] - a[1]) / h) * v, y - ((c[0] - a[0]) / h) * v]); }); return shape(poly([...l, ...r.toReversed()]), INK); };
    s += horn([[20, 446], [44, 428], [72, 404], [92, 370], [100, 330], [94, 290], [80, 258]], 13);
    s += horn([[70, 406], [96, 398], [122, 378], [136, 350]], 9);
    s += horn([[98, 344], [120, 328], [134, 304], [138, 280]], 8);
    s += horn([[56, 418], [58, 394], [52, 368]], 7);
    return s;
  };
  b += antler(1) + antler(-1);
  // 外套: 肩から膝へ広がり、裾が段に垂れる
  const cloak = [[0, 418], [20, 424], [33, 444], [38, 476], [44, 504], [84, 522], [122, 552], [140, 604], [146, 664], [150, 712], [128, 742], [124, 800], [138, 860], [154, 916], [120, 906], [96, 926], [64, 910], [36, 930], [0, 914]];
  b += shape(mirror(500, cloak), linear([[0, '#070c12'], [0.45, '#0a121b'], [0.7, '#0d1a26'], [1, '#03060a']]));
  // 毛皮の襟
  for (const m of [-1, 1]) for (let i = 0; i < 34; i++) { const t = i / 33, x = 34 + t * 96, y = 502 + t * 58 + between(-6, 12), l = between(22, 40); b += shape(poly([[500 + m * (x - 8), y], [500 + m * (x + 7), y - 5], [500 + m * (x + 7 + l * 0.4), y + l]]), i % 3 ? '#0a121b' : '#2d4a5c'); }
  // 襞。膝が前に出ているので、膝頭に淡い反射、間は深い影
  for (const m of [-1, 1]) {
    const X = (x) => 500 + m * x;
    b += `<g ${blur(7)}><ellipse cx="${X(78)}" cy="742" rx="44" ry="26" fill="#4d7389" fill-opacity=".75"/><path d="M${X(80)} 760Q${X(96)} 830 ${X(92)} 900" stroke="#35566a" stroke-width="22" stroke-opacity=".7" fill="none"/></g>`;
    for (const [x0, x1, c] of [[52, 40, '#02040a'], [104, 118, '#02040a'], [72, 70, '#5d8398'], [118, 134, '#46697d'], [30, 18, '#35566a']]) b += `<path d="M${X(x0)} 752Q${X((x0 + x1) / 2 + 6)} 830 ${X(x1)} 908" stroke="${c}" stroke-width="6" fill="none" stroke-opacity=".85"/>`;
    for (const [x0, y0, x1, y1] of [[40, 530, 70, 700], [74, 556, 104, 690], [16, 520, 22, 700]]) b += `<path d="M${X(x0)} ${y0}Q${X((x0 + x1) / 2 + 10)} ${(y0 + y1) / 2} ${X(x1)} ${y1}" stroke="#27414f" stroke-width="6" fill="none"/>`;
    // 籠手
    b += shape(poly([[X(128), 690], [X(176), 694], [X(196), 708], [X(192), 722], [X(150), 722], [X(126), 716]]), INK) + line([[X(136), 690], [X(176), 694], [X(196), 708]], '#e6f4f8', 5);
    // 縁の光
    b += line([[36, 448], [40, 478], [46, 502], [84, 519], [122, 549], [141, 604], [147, 664], [150, 690]].map(([x, y]) => [X(x), y]), '#eaf6fa', 5.5);
    b += line([[128, 744], [126, 800], [140, 860], [154, 914]].map(([x, y]) => [X(x), y]), '#7fa5b8', 4);
  }
  // 頭巾の闇の奥に、青白い目だけ
  b += shape(mirror(500, [[0, 440], [16, 446], [23, 468], [18, 498], [0, 516]]), '#000205') + line([[477, 470], [486, 446], [500, 439], [514, 446], [523, 470]], '#3f6378', 4);
  for (const m of [-1, 1]) b += glow(500 + m * 10, 474, 15, '#bff3ff', 0.9) + shape(poly([[500 + m * 4, 477], [500 + m * 16, 469], [500 + m * 14, 478]]), '#f2feff');
  // 膝のあいだに立てた剣
  b += shape(poly([[493, 640], [507, 640], [505, 905], [500, 922], [495, 905]]), linear([[0, '#dcebf2'], [0.5, '#7fa5b8'], [1, '#22394a']])) + shape(poly([[440, 656], [450, 634], [476, 632], [524, 632], [550, 634], [560, 656], [544, 648], [520, 647], [480, 647], [456, 648]]), '#cfe6ee') + rect(linear([[0, '#a9c6d4'], [1, '#6f97ab']]), 493, 572, 14, 64) + rect('#0a141f', 492, 588, 16, 5) + rect('#0a141f', 492, 604, 16, 5) + rect('#0a141f', 492, 620, 16, 5) + shape(poly([[500, 552], [512, 566], [500, 582], [488, 566]]), '#eaf6fa');

  // 手前の針葉樹: 雪をかぶった枝を一段ずつ
  const pine = (x, y, h) => {
    let s = rect('#02050a', x - h * 0.014, y - h * 0.9, h * 0.028, h * 0.9);
    const K = Math.round(h / 21), m = x < 500 ? 1 : -1;
    for (let i = 0; i < K; i++) {
      const t = (i + 0.6) / K, yy = y - h + h * 0.96 * t, w = h * 0.23 * t ** 0.85 * between(0.8, 1.12), d = h * 0.075;
      s += shape(poly([[x, yy - d * 1.2], [x + w * 0.5, yy + d * 0.2], [x + w, yy + d * 0.95], [x + w * 0.55, yy + d * 0.75], [x + w * 0.3, yy + d * 1.2], [x, yy + d * 0.8], [x - w * 0.3, yy + d * 1.2], [x - w * 0.55, yy + d * 0.75], [x - w, yy + d * 0.95], [x - w * 0.5, yy + d * 0.2]]), i % 2 ? '#050d15' : '#091622');
      if (i > 0) s += shape(poly([[x + m * w * 0.12, yy - d * 0.5], [x + m * w * 0.55, yy + d * 0.16], [x + m * w * 0.95, yy + d * 0.88], [x + m * w * 0.5, yy + d * 0.44]]), '#c3dbe5', 'fill-opacity=".85"') + shape(poly([[x - m * w * 0.2, yy - d * 0.2], [x - m * w * 0.5, yy + d * 0.2], [x - m * w * 0.8, yy + d * 0.7], [x - m * w * 0.45, yy + d * 0.42]]), '#35566a', 'fill-opacity=".8"');
    }
    return s;
  };
  for (const [x, y, h] of [[262, 850, 130], [738, 846, 120], [196, 868, 210], [806, 872, 230], [128, 890, 300], [880, 892, 280], [32, 930, 470], [968, 940, 500], [225, 915, 150], [782, 915, 140]]) if (x < 240 || x > 760) b += pine(x, y, h);

  // 手前の雪だまりと闇。粉雪
  const drift = [];
  for (let x = -10; x <= 1010; x += 16) drift.push([x, 912 - Math.abs(x - 500) * 0.04 + (noise(x / 70, 8) - 0.5) * 26]);
  b += shape(poly([...drift, [1010, 1010], [-10, 1010]]), linear([[0, '#3f6378'], [0.2, '#0f1f2d'], [0.5, '#04080d'], [1, '#010204']])) + line(drift, '#8fb4c6', 4);
  for (let i = 0; i < 150; i++) { const x = rnd() * 1000, y = between(260, 930); b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(between(1.6, 4.4))}" ry="${n(between(1.2, 2.4))}" transform="rotate(24 ${n(x)} ${n(y)})" fill="#f4fbfd" fill-opacity="${n(between(0.35, 0.9))}"/>`; }

  // ロゴの後ろに張りだす氷の枝
  const ice = (x, y, a, l, w) => {
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, px = -Math.sin(a) * w, py = Math.cos(a) * w;
    let s = shape(poly([[x + px, y + py], [ex, ey], [x - px, y - py]]), '#dcebf2');
    if (l > 46) for (const t of [0.35, 0.6]) s += ice(x + Math.cos(a) * l * t, y + Math.sin(a) * l * t, a + (rnd() < 0.5 ? -1 : 1) * between(0.5, 0.8), l * 0.36, w * 0.5);
    return s;
  };
  for (const m of [-1, 1]) for (const [x, y, a, l] of [[380, 96, -0.35, 74], [388, 128, 0.02, 82], [384, 168, 0.4, 88], [366, 214, 0.95, 96], [330, 70, -1.0, 52]]) b += ice(500 + m * (m > 0 ? x - 34 : x), y, m > 0 ? a : Math.PI - a, l, 8);

  return {
    body: b,
    logo: {
      font: 'yuji-boku', warp: (u, v) => [u, v * (1 + 0.42 * Math.abs(u * 2 - 1) ** 2.4)], box: { x: 92, y: 40, w: 816, h: 150 },
      fill: [[0, '#ffffff'], [0.45, '#dcecf3'], [0.6, '#8fb4c6'], [1, '#eef8fb']],
      outlines: [{ color: '#02060b', width: 20 }, { color: '#4d7389', width: 5 }],
      shadow: { color: '#02060b', dx: 0, dy: 6, width: 24 },
    },
    title: { font: 'pirata-one', x: 500, y: 964, size: 42, color: '#dcebf2', outline: '#02050a' },
  };
};
