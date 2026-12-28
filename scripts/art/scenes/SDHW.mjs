// フォークメタル / 酒場の吟遊詩人: 月を背負う巨大な牡鹿の前、焚き火の上に掲げられた角杯
export default (k) => {
  const { linear, radial, rect, glow, rays, ridge, shape, poly, between, n, rnd, blur, pine, stars } = k;
  let cid = 0;
  // なめらかな曲線(点を通る)
  const spline = (p, closed = true) => {
    const N = p.length, at = (i) => (closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
    let d = `M${n(p[0][0])} ${n(p[0][1])}`;
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return closed ? d + 'Z' : d;
  };
  // 中心線を細かく刻んだ点 [x, y, 幅, 接線x, 接線y]。ctrl: [x, y, 半幅]
  const trace = (ctrl, per = 14) => {
    const at = (i) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))], out = [];
    for (let i = 0; i < ctrl.length - 1; i++) for (let j = 0; j < per + (i === ctrl.length - 2 ? 1 : 0); j++) {
      const t = j / per, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3)));
    }
    return out.map((p, i) => {
      const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [...p, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
  };
  const tubeOf = (t) => poly([...t.map(([x, y, w, tx, ty]) => [x - ty * w, y + tx * w]), ...t.toReversed().map(([x, y, w, tx, ty]) => [x + ty * w, y - tx * w])]);
  const tube = (ctrl, per) => tubeOf(trace(ctrl, per));
  // 形の内側だけに、ずらしてぼかした影を落として丸みを出す
  const volume = (d, light, dark, dx, dy, s, more = '') => {
    const id = `cw${cid++}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${shape(d, light)}<g transform="translate(${dx} ${dy})">${shape(d, dark, blur(s))}</g>${more}</g>`;
  };

  let b = rect(linear([[0, '#04130f'], [0.25, '#0b3329'], [0.5, '#2c6a48'], [0.7, '#b98a35'], [1, '#3a2408']]));
  b += stars(90, '#e9f3c8', 330, 2.6);
  b += glow(500, 500, 620, '#d9a63f', 0.9);
  b += rays(500, 500, 34, 1100, '#ffe19a', 0.2);
  b += `<circle cx="500" cy="500" r="292" fill="${radial([[0, '#fff3c0'], [0.62, '#ffd772'], [0.9, '#eda93a'], [1, '#d98a24']])}"/>`;
  for (const [x, y, r] of [[330, 420, 40], [650, 640, 54], [360, 600, 30], [690, 420, 26]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9902c" fill-opacity=".35"/>`;
  // 煙のたなびき
  for (const [y, h, c, a] of [[610, 30, '#134033', 0.55], [560, 14, '#1c5140', 0.4]]) for (const s of [0, 1]) b += `<ellipse cx="${s ? 880 : 120}" cy="${y}" rx="330" ry="${h}" fill="${c}" fill-opacity="${a}" ${blur(10)}/>`;

  // 奥の森
  for (let i = 0; i < 26; i++) { const x = i * 40 + between(-14, 14), e = Math.abs(x - 500) / 500; b += pine(x, 830, 190 + e * 190 + between(-30, 40), linear([[0, '#1f5a3f'], [0.6, '#2e6239'], [1, '#8a7430']])); }
  for (let i = 0; i < 12; i++) { const x = i * 90 + between(-20, 20), e = Math.abs(x - 500) / 500; if (e > 0.42) b += pine(x, 870, 270 + e * 250 + between(-30, 40), linear([[0, '#0b3327'], [0.65, '#12402a'], [1, '#4d4a1c']])); }

  // 牡鹿。首から胸は逆光の大きな影、輪郭にだけ月の光が回る
  const stag = linear([[0, '#0c2a20'], [0.45, '#0a2018'], [1, '#2a1406']]);
  const neck = spline([[500, 470], [566, 500], [600, 570], [650, 640], [742, 720], [800, 830], [830, 1000], [500, 1010], [170, 1000], [200, 830], [258, 720], [350, 640], [400, 570], [434, 500]]);
  b += shape(neck, 'none', `stroke="${linear([[0, '#ffe9a0'], [0.24, '#ffe9a0'], [0.42, '#ffe9a0', 0]])}" stroke-width="9"`) + volume(neck, '#24503a', '#06150f', 0, 12, 12);
  // 胸の毛並み
  for (const m of [1, -1]) for (let i = 0; i < 13; i++) {
    const y = 590 + (i % 7) * 26, x = 500 + m * (30 + (i % 4) * 34 + i * 3);
    b += shape(`M${n(x)} ${y}q${m * 16} 34 ${m * 4} 66q${-m * 16} -26 ${-m * 4} -66Z`, '#14382a');
  }
  const antler = [
    [[528, 408, 17], [580, 384, 16], [664, 382, 15], [758, 352, 13], [826, 292, 9], [846, 236, 2]],
    [[548, 398, 11], [578, 352, 9], [566, 296, 2]],
    [[640, 382, 11], [668, 322, 9], [654, 246, 2]],
    [[728, 364, 10], [752, 304, 8], [744, 236, 2]],
    [[800, 322, 9], [866, 318, 7], [918, 284, 2]],
    [[700, 374, 8], [742, 410, 6], [796, 410, 2]],
  ];
  for (const pass of [0, 1]) for (const m of [1, -1]) for (const a of antler) {
    const d = tube(a.map(([x, y, w]) => [500 + m * (x - 500), y, w * 1.15]));
    b += pass ? shape(d, linear([[0, '#3b2a10'], [0.5, '#1a1c10'], [1, '#0a1c14']])) : shape(d, 'none', 'stroke="#ffe08a" stroke-width="7" stroke-linejoin="round"');
  }
  for (const m of [1, -1]) {
    const X = (x) => 500 + m * x;
    const ear = spline([[X(46), 430], [X(96), 408], [X(158), 420], [X(140), 456], [X(92), 472], [X(52), 466]]);
    b += shape(ear, 'none', 'stroke="#ffe08a" stroke-width="7"') + shape(ear, '#0d2a1e') + shape(spline([[X(74), 438], [X(134), 428], [X(100), 458]]), '#6b4a1c');
  }
  const headHalf = [[24, 392], [52, 408], [62, 446], [54, 490], [40, 530], [36, 566], [40, 588], [26, 612]];
  const head = spline([[500, 388], ...headHalf.map(([x, y]) => [500 + x, y]), [500, 618], ...headHalf.toReversed().map(([x, y]) => [500 - x, y])]);
  b += shape(head, 'none', 'stroke="#ffe08a" stroke-width="8"');
  b += volume(head, linear([[0, '#1c4a34'], [0.6, '#1d3a22'], [1, '#c9762a']]), '#0a1e15', 0, -16, 9,
    shape(`M500 396L522 420L512 540L500 552L488 540L478 420Z`, '#2c6142') + shape(spline([[468, 570], [500, 560], [532, 570], [526, 592], [500, 604], [474, 592]]), '#04100a') + '<path d="M480 572Q500 565 520 572" fill="none" stroke="#ffb45a" stroke-width="5"/>');
  for (const m of [1, -1]) b += glow(500 + m * 40, 462, 34, '#ffb52e', 0.9) + shape(`M${500 + m * 24} 470Q${500 + m * 34} 448 ${500 + m * 54} 452Q${500 + m * 46} 472 ${500 + m * 24} 470Z`, '#fff0a8');

  // 焚き火
  const flame = (x, y, w, h, lean, fill) => shape(tube([[x, y + 10, w * 0.5], [x - lean * 0.5, y - h * 0.3, w * 0.52], [x + lean * 0.35, y - h * 0.62, w * 0.27], [x + lean * 0.1, y - h * 0.82, w * 0.12], [x + lean, y - h, 0.5]]), fill);
  b += glow(500, 900, 330, '#ff8a1e', 0.85);
  const fires = [['#b8300c', 1, 128], ['#ee6416', 0.78, 104], ['#ffa628', 0.54, 84], ['#fff0a0', 0.3, 60]];
  const tongues = [[-232, 150, -40], [-186, 290, 46], [-122, 350, -44], [-66, 200, 34], [4, 240, -30], [74, 190, 40], [132, 270, -44], [192, 300, 46], [240, 160, -38]];
  for (const [c, s, w] of fires) for (const [dx, h, l] of tongues) b += flame(500 + dx, 905, w, h * s + 22, l * s, c);
  // 薪
  for (const [x1, y1, x2, y2] of [[270, 925, 560, 872], [730, 925, 440, 872], [330, 932, 690, 912]])
    b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#ffb040" stroke-width="35" stroke-linecap="round"/><path d="M${x1} ${y1 + 4}L${x2} ${y2 + 4}" stroke="#2a0f06" stroke-width="29" stroke-linecap="round"/>`;

  // 角杯: 口は左上、先は右へ巻き上がる
  const horn = trace([[352, 596, 80], [372, 674, 72], [434, 742, 58], [524, 772, 43], [612, 748, 30], [672, 690, 19], [690, 622, 10], [672, 566, 3]], 14);
  const hd = tubeOf(horn);
  b += glow(500, 720, 230, '#ffb84a', 0.35);
  b += shape(hd, '#1a0a04', 'stroke="#1a0a04" stroke-width="16" stroke-linejoin="round"');
  b += volume(hd, linear([[0, '#fff3d0'], [0.5, '#f0c27a'], [1, '#ff9a34']]), '#7a4218', 10, -34, 14,
    `<g fill="none" stroke="#fff3cf" stroke-width="7" stroke-opacity=".75" ${blur(2)}><path d="${spline(horn.slice(5, 70).map(([x, y, w, tx, ty]) => [x - ty * -w * 0.42, y - tx * w * 0.42]), false)}"/></g>`);
  // 金の帯と彫り
  const band = (i0, i1, gem) => {
    const s = horn.slice(i0, i1).map(([x, y, w, ...t]) => [x, y, w + 6, ...t]), d = tubeOf(s), m = s[s.length >> 1];
    let o = shape(d, '#2b1005', 'stroke="#2b1005" stroke-width="7"') + shape(d, linear([[0, '#fff6b8'], [0.35, '#f2b02e'], [0.6, '#8f4d12'], [1, '#ffd45a']], 0, 0, 1, 0.3));
    for (const f of gem) o += `<circle cx="${n(m[0] - m[4] * m[2] * f)}" cy="${n(m[1] + m[3] * m[2] * f)}" r="${n(m[2] * 0.17 + 2)}" fill="#2b1005"/><circle cx="${n(m[0] - m[4] * m[2] * f)}" cy="${n(m[1] + m[3] * m[2] * f)}" r="${n(m[2] * 0.12 + 1)}" fill="#3fd08a"/>`;
    return o;
  };
  b += band(2, 13, [-0.66, -0.22, 0.22, 0.66]) + band(35, 43, [-0.5, 0, 0.5]) + band(57, 63, [0]) + band(72, 85, []);
  // 帯のあいだの組紐文様
  for (const o of [0, Math.PI]) b += `<path d="${spline(horn.slice(15, 34).map(([x, y, w, tx, ty], i) => { const f = Math.sin(i * 0.525 + o) * 0.52 * w; return [x - ty * f, y + tx * f]; }), false)}" fill="none" stroke="#2b1005" stroke-width="13"/><path d="${spline(horn.slice(15, 34).map(([x, y, w, tx, ty], i) => { const f = Math.sin(i * 0.525 + o) * 0.52 * w; return [x - ty * f, y + tx * f]; }), false)}" fill="none" stroke="#ffd45a" stroke-width="6"/>`;
  // 口と泡
  const lip = `transform="rotate(-9 352 592)"`;
  b += `<ellipse cx="352" cy="592" rx="94" ry="27" fill="#2b1005" ${lip}/><ellipse cx="352" cy="592" rx="87" ry="21" fill="#ffd45a" ${lip}/>`;
  for (const [x, y, r] of [[284, 594, 19], [312, 580, 25], [346, 570, 30], [384, 568, 26], [414, 576, 19], [330, 560, 17], [368, 550, 18]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${radial([[0, '#fffbe6'], [0.65, '#ffeec0'], [1, '#e0a548']], 0.4, 0.3, 0.7)}"/>`;
  b += shape('M268 594Q262 640 268 672Q278 690 286 670Q288 632 300 604Z', '#fff0c0') + shape('M312 606Q308 636 314 650Q322 658 326 646Q328 624 334 606Z', '#ffe6a4');

  // 手前の森と、杯を掲げる仲間たちの影
  for (const m of [1, -1]) {
    for (const [dx, h] of [[490, 700], [420, 520], [350, 330]]) b += pine(500 + m * dx, 965, h, linear([[0, '#051a13'], [0.7, '#0a2216'], [1, '#1c1608']], 0, 0, 0, 1));
  }
  // 仲間たち: 焚き火に向いて杯を掲げる、毛皮のフードの影
  for (const m of [1, -1]) for (const [dx, y, s, up] of [[318, 850, 1, 1], [392, 836, 1.15, 0], [462, 856, 1.05, 1]]) {
    const q = (px, py) => `${n(500 + m * (dx - px * s))} ${n(y + py * s)}`;
    let d = `M${q(-46, 130)}L${q(-44, 66)}Q${q(-42, 38)} ${q(-17, 30)}L${q(-15, 18)}C${q(-32, 2)} ${q(-30, -38)} ${q(0, -40)}C${q(30, -38)} ${q(32, 2)} ${q(15, 18)}L${q(17, 28)}`;
    d += up ? `L${q(30, 26)}L${q(44, -44)}L${q(58, -40)}L${q(50, 42)}Q${q(42, 62)} ${q(38, 70)}L${q(40, 130)}Z` : `Q${q(36, 34)} ${q(38, 60)}L${q(42, 130)}Z`;
    if (up) d += `M${q(34, -46)}L${q(34, -82)}L${q(66, -82)}L${q(66, -44)}Z`;
    b += shape(d, '#0a0d07', 'stroke="#ff9a34" stroke-width="7" stroke-linejoin="round"') + shape(d, '#0a0d07');
    if (up) b += `<path d="M${q(30, -84)}Q${q(50, -100)} ${q(70, -84)}" fill="none" stroke="#fff0c0" stroke-width="10" stroke-linecap="round"/>`;
  }
  b += ridge(945, 22, 7, '#0a0c06');
  b += shape(poly([[0, 1000], [0, 930], [500, 938], [1000, 930], [1000, 1000]]), linear([[0, '#0a0c06', 0], [0.3, '#0a0c06']]));
  for (let i = 0; i < 90; i++) { const y = between(300, 900), x = 500 + between(-1, 1) * (120 + (900 - y) * 0.6); b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(between(1.4, 4))}" fill="${rnd() > 0.4 ? '#ffb23a' : '#fff0a0'}"/>`; }
  return {
    body: b,
    logo: {
      font: 'potta-one', warp: 'bow', box: { x: 60, y: 56, w: 880, h: 140 },
      fill: [[0, '#fff7cf'], [0.45, '#f3b73c'], [0.55, '#c8741a'], [1, '#ffdf86']],
      outlines: [{ color: '#04130f', width: 30 }, { color: '#2f7a4c', width: 12 }, { color: '#04130f', width: 5 }],
      shadow: { color: '#020a07', dx: 6, dy: 10, width: 28 }, join: 'round',
    },
    title: { font: 'uncial-antiqua', x: 500, y: 966, size: 34, color: '#ffdd8c', outline: '#0a0c06' },
  };
};
