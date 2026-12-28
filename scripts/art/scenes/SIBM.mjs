// メタルコア / 鉄壁のキャプテン: 覆いかぶさる大波の前で、赤い灯を回しつづける断崖の灯台
export default (k) => {
  const { linear, radial, rect, glow, cloud, ridge, shape, poly, mirror, between, n, rnd, blur } = k;
  const bz = (p, t) => { const m = 1 - t; return [0, 1].map((i) => m ** 3 * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t ** 3 * p[3][i]); };
  const curve = (p) => `M${p[0].map(n)}C${p[1].map(n)} ${p[2].map(n)} ${p[3].map(n)}`;
  const flip = (s) => `<g transform="translate(1000 0) scale(-1 1)">${s}</g>`;

  let b = rect(linear([[0, '#040f16'], [0.3, '#0b2c38'], [0.52, '#1d5a64'], [0.66, '#5b9c9a'], [1, '#0b2c38']]));
  // 嵐の雲
  for (const [x, y, w, h] of [[120, 120, 620, 190], [880, 110, 620, 190], [500, 60, 700, 150]]) b += cloud(x, y, w, h, '#1f4c57', '#123640', '#081d26', 22);
  for (const [x, y, w, h] of [[250, 290, 460, 80], [770, 300, 460, 80]]) b += `<g opacity=".75">${cloud(x, y, w, h, '#3b7078', '#235561', '#123a46', 16)}</g>`;
  // 斜めの雨
  for (let i = 0; i < 90; i++) { const x = between(-50, 1000), y = between(180, 640), l = between(30, 80); b += `<path d="M${n(x)} ${n(y)}l${n(l * 0.32)} ${n(l)}" stroke="#a9d3cf" stroke-width="1.8" opacity="${n(between(0.15, 0.4))}"/>`; }
  // 警告灯の光
  for (const m of [0, 1]) {
    const s = shape(poly([[500, 344], [-20, 236], [-20, 452]]), linear([[0, '#ff3b22', 0.28], [0.55, '#ff4a2a', 0.55], [1, '#ff8a5a', 0.95]], 0, 0, 1, 0)) +
      shape(poly([[500, 344], [-20, 306], [-20, 388]]), linear([[0, '#ff5a3a', 0.25], [1, '#ffd0a8', 0.9]], 0, 0, 1, 0));
    b += m ? flip(s) : s;
  }
  b += glow(500, 344, 210, '#ff3a22', 0.85);
  // 奥のうねり
  b += ridge(600, 60, 4, '#1c5a66') + ridge(650, 46, 6, '#12434f');

  // 岩: 面ごとに明暗をつけた断崖
  const rock = [[410, 700], [386, 742], [346, 762], [322, 830], [270, 862], [240, 940], [180, 1010], [820, 1010], [764, 930], [716, 868], [690, 812], [640, 768], [612, 730], [592, 698]];
  b += `<clipPath id="rk"><path d="${poly(rock)}"/></clipPath><g clip-path="url(#rk)">` + rect('#0c242c', 150, 680, 700, 330);
  const gp = [];
  for (let j = 0; j < 9; j++) { gp.push([]); for (let i = 0; i < 15; i++) gp[j].push([140 + i * 52 + between(-20, 20), 680 + j * 42 + between(-16, 16)]); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) {
    const [p, q, r, s] = [gp[j][i], gp[j][i + 1], gp[j + 1][i + 1], gp[j + 1][i]];
    const c = ['#0a1d25', '#102e37', '#1a434c', '#2c606a', '#4b8588'], v = Math.max(0, 3.4 - j * 0.45);
    b += shape(poly([p, q, s]), c[Math.min(4, Math.floor(rnd() * 2 + v * 0.8))]) + shape(poly([q, r, s]), c[Math.floor(rnd() * 1.6 + v * 0.25)]);
  }
  b += '</g>';

  // 灯台
  const wall = linear([[0, '#ffffff'], [0.22, '#dfeeea'], [0.55, '#8fb0b0'], [0.85, '#365a64'], [1, '#6f9aa0']], 0, 0, 1, 0);
  const red = linear([[0, '#ff6a4a'], [0.25, '#d92a20'], [0.6, '#8c1518'], [1, '#430a14']], 0, 0, 1, 0);
  const dark = linear([[0, '#4d7f88'], [0.3, '#143640'], [1, '#07161d']], 0, 0, 1, 0);
  const hw = (y) => 48 + ((y - 400) / 310) ** 1.3 * 38; // 塔の半幅
  const band = (y1, y2, f) => { const p = []; for (let i = 0; i <= 8; i++) { const y = y1 + (y2 - y1) * i / 8; p.push([hw(Math.max(400, y)), y]); }
    const r = p.map(([w, y]) => [500 + w, y]), l = p.toReversed().map(([w, y]) => [500 - w, y]);
    return shape(`M${l.at(-1).map(n)}Q500 ${n(y1 + 16)} ${r[0].map(n)}${r.map((q) => 'L' + q.map(n).join(' ')).join('')}Q500 ${n(y2 + 20)} ${l[0].map(n)}${l.map((q) => 'L' + q.map(n).join(' ')).join('')}Z`, f); };
  b += band(400, 712, wall) + band(462, 522, red) + band(590, 652, red);
  for (const y of [436, 556]) b += shape(`M490 ${y + 30}V${y + 8}Q500 ${y - 6} 510 ${y + 8}V${y + 30}Z`, '#07202a') + rect('#ffb46a', 495, y + 8, 10, 18);
  b += shape('M480 716V682Q500 656 520 682V718Z', '#07202a');
  // 回廊と灯室
  b += shape(poly([[430, 384], [570, 384], [560, 402], [542, 416], [458, 416], [440, 402]]), dark);
  b += rect('#ffe9c4', 466, 312, 68, 66) + rect(radial([[0, '#ffffff'], [0.4, '#ffd9a0'], [1, '#ff3a1e']]), 466, 312, 68, 66);
  for (const x of [464, 486, 509, 530]) b += rect('#0a2129', x, 308, 6, 72);
  b += shape('M454 314Q462 272 500 262Q538 272 546 314Z', red) + rect('#0a2129', 496, 236, 8, 30) + `<circle cx="500" cy="258" r="9" fill="#d92a20"/>`;
  b += `<path d="M430 364H570M432 384V360M452 384V362M548 384V362M568 384V360" stroke="#0a2129" stroke-width="6" fill="none"/>`;
  b += glow(500, 344, 92, '#ffd9b0', 0.9);

  // 泡: 小さな粒を暗→明の順に重ね、上側だけ白く光らせる
  const foam = (pts, r0, r1, count, spread = 1) => {
    let s = '';
    const q = Array.from({ length: count }, () => { const p = pts(rnd()), e = rnd() * 6.3, d = Math.sqrt(rnd()) * spread; return [p[0] + Math.cos(e) * d, p[1] + Math.sin(e) * d * 0.8, between(r0, r1)]; });
    for (const [col, dx, dy, m] of [['#155663', 5, 13, 1.25], ['#5fa9ac', 2, 6, 1.05], ['#bfe0dc', 0, 0, 0.9], ['#ffffff', -3, -6, 0.6]])
      for (const [x, y, r] of q) s += `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${n(r * m)}" fill="${col}"/>`;
    return s;
  };
  // 砕けて飛び散る水の束。重力で曲がる先細りの筋
  const burst = (cx, cy, a0, a1, len, count, width) => {
    let s = '';
    for (const [col, k, w] of [['#1d6672', 1, 1.5], ['#69b3b3', 0.94, 1], ['#cfe9e5', 0.86, 0.7], ['#ffffff', 0.72, 0.5]]) for (let i = 0; i < count; i++) {
      const a = a0 + ((i + rnd()) / count) * (a1 - a0), l = len * k * between(0.45, 1), W = width * w * between(0.6, 1.2), g = l * l * 0.0006;
      const tx = cx + Math.cos(a) * l, ty = cy + Math.sin(a) * l + g, mx = cx + Math.cos(a) * l * 0.55, my = cy + Math.sin(a) * l * 0.62;
      const px = -Math.sin(a) * W, py = Math.cos(a) * W, x0 = cx + between(-40, 40), y0 = cy + between(-6, 16);
      s += shape(`M${n(x0 - px)} ${n(y0 - py)}Q${n(mx - px)} ${n(my - py)} ${n(tx)} ${n(ty)}Q${n(mx + px)} ${n(my + py)} ${n(x0 + px)} ${n(y0 + py)}Z`, col);
      for (let j = 0; j < 3; j++) s += `<circle cx="${n(tx + Math.cos(a) * between(4, 46) + between(-9, 9))}" cy="${n(ty + Math.sin(a) * between(4, 46) + between(-9, 9))}" r="${n(between(2, 6))}" fill="${col}"/>`;
    }
    return s;
  };
  const face = linear([[0, '#b6f3de'], [0.14, '#4fbdb2'], [0.4, '#17707b'], [0.72, '#0b3f4e'], [1, '#062430']]);
  const streaks = (inner, outer, count) => { let s = '';
    for (let i = 0; i <= count; i++) {
      const t = i / count, p = inner.map((q, j) => [q[0] + (outer[j][0] - q[0]) * t + between(-8, 8), q[1] + (outer[j][1] - q[1]) * t]);
      const light = i % 3 === 1;
      s += `<path d="${curve(p)}" fill="none" stroke="${light ? '#a5ecd8' : ['#0a4654', '#0d5563', '#2b8f90'][i % 3]}" stroke-width="${n(light ? between(3, 6) : between(8, 20))}" opacity="${light ? n(between(0.4, 0.8)) : 0.55}"/>`;
    }
    return s; };

  // 右: 遠くから寄せる次のうねり
  b += shape('M1010 1010V560C960 520 900 520 850 566C800 620 760 720 640 800L560 1010Z', linear([[0, '#6fcabd'], [0.2, '#1f7f86'], [0.6, '#0b3f4e'], [1, '#062430']]));
  b += streaks([[600, 850], [760, 760], [800, 640], [860, 572]], [[1000, 1000], [1020, 860], [1010, 700], [1030, 580]], 11);
  b += foam((t) => bz([[770, 660], [820, 560], [900, 500], [1010, 556]], t), 5, 15, 120, 20);
  // 右の岩に砕けるしぶき
  b += burst(690, 850, -1.95, -0.5, 330, 26, 15) + foam((t) => [600 + t * 210, 862 - Math.sin(t * Math.PI) * 40], 7, 20, 130, 30);

  // 左: 灯台より高く巻きあがる大波
  const inner = [[470, 900], [250, 810], [96, 540], [262, 412]], outer = [[-60, 1010], [-90, 700], [-60, 360], [215, 300]];
  b += shape('M-20 1010L-20 420C40 340 130 292 226 296C322 302 382 372 380 496C350 428 310 394 258 412C160 452 172 610 250 730C300 800 370 870 470 900L480 1010Z', face);
  b += streaks(inner, outer, 20);
  b += `<path d="${curve(inner)}" fill="none" stroke="#04202c" stroke-width="26" opacity=".6" ${blur(9)}/>`;
  // 波頭の爪: 縁から垂れて鉤形に曲がる
  const lip = [[-10, 400], [170, 214], [384, 300], [378, 486]];
  for (const [col, k] of [['#5fa9ac', 1.12], ['#e6f5f1', 0.9], ['#ffffff', 0.55]]) for (let i = 0; i < 17; i++) {
    const t = 0.44 + i * 0.035, [x, y] = bz(lip, t), l = (54 + ((i * 37) % 48)) * k, w = 13 * k, c = 20 + ((i * 13) % 16);
    b += shape(`M${n(x - w)} ${n(y)}Q${n(x - w * 0.2)} ${n(y + l * 0.6)} ${n(x - c)} ${n(y + l)}Q${n(x + w * 1.6)} ${n(y + l * 0.75)} ${n(x + w)} ${n(y)}Z`, col);
    if (i % 2) b += `<circle cx="${n(x - c - 8)}" cy="${n(y + l + 14)}" r="${n(6 * k)}" fill="${col}"/>`;
  }
  b += foam((t) => bz(lip, t), 6, 18, 330, 25);
  for (let i = 0; i < 90; i++) { const [x, y] = bz(lip, between(0.2, 1)), d = between(24, 120), a = between(-2.2, 0.2); b += `<circle cx="${n(x + Math.cos(a) * d)}" cy="${n(y + Math.sin(a) * d)}" r="${n(between(1.5, 5))}" fill="#ffffff"/>`; }
  // 左の岩に砕けるしぶき
  b += burst(270, 880, -2.4, -0.75, 200, 20, 12) + foam((t) => [150 + t * 230, 884 - Math.sin(t * Math.PI) * 34], 7, 18, 120, 26);
  // 手前の海
  b += shape('M-10 1010V884Q120 846 260 886T500 900T760 884T1010 876V1010Z', linear([[0, '#2a8a8e'], [0.25, '#0c4350'], [0.6, '#062430'], [1, '#03141c']]));
  b += foam((t) => [t * 1000, 894 + Math.sin(t * 13) * 10 + Math.sin(t * 31) * 7], 3, 10, 420, 20);
  // 波頭に回りこむ赤い光
  b += glow(150, 330, 210, '#ff4a2a', 0.42) + glow(900, 560, 130, '#ff4a2a', 0.22);
  return {
    body: b,
    logo: {
      font: 'dela-gothic-one', warp: 'flat', join: 'round', lines: [{ text: '鉄壁の', x: 330, y: 36, w: 340, h: 72 }, { text: 'キャプテン', x: 150, y: 120, w: 700, h: 112 }],
      fill: [[0, '#ffffff'], [0.36, '#cfe9e6'], [0.4, '#5f9aa2'], [0.44, '#ffffff'], [0.72, '#bfe0dd'], [0.76, '#3f7d88'], [1, '#e8f7f4']],
      outlines: [{ color: '#d6281e', width: 20 }, { color: '#04141c', width: 10 }],
      shadow: { color: '#02090d', dx: 6, dy: 9, width: 24 },
    },
    title: { font: 'black-ops-one', x: 500, y: 962, size: 34, color: '#eaf7f4', outline: '#03141c' },
  };
};
