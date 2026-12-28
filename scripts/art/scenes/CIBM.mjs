// インダストリアルメタル / 深夜の機械技師: 夜の工場の正面にそびえる、歯車とピストンと煙突で組まれた機械の顔
export default (k) => {
  const { linear, radial, rect, glow, shape, poly, blur, between, n, rnd, noise } = k;
  const mirrorX = (f) => f(1) + f(-1);
  const line = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  // 円筒の鋼。light は光る側 (1=右 / -1=左)
  const steelV = (m = 1, hi = '#b9a064') => linear(m > 0 ? [[0, '#0b0b0d'], [0.3, '#2c2d30'], [0.62, '#6d6a62'], [0.76, hi], [0.86, '#5a564d'], [1, '#17171a']] : [[0, '#17171a'], [0.14, '#5a564d'], [0.24, hi], [0.38, '#6d6a62'], [0.7, '#2c2d30'], [1, '#0b0b0d']], 0, 0, 1, 0);
  const steelH = (hi = '#8f8260') => linear([[0, '#1a1a1d'], [0.2, '#55534d'], [0.34, hi], [0.5, '#45443f'], [1, '#0d0d10']]);
  const plate = linear([[0, '#4f4e4a'], [0.5, '#2a2a2d'], [1, '#121215']]);
  const bolts = (pts, r = 6) => pts.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="#0c0c0e"/><circle cx="${n(x - r * 0.2)}" cy="${n(y - r * 0.25)}" r="${n(r * 0.62)}" fill="#9a8c66"/>`).join('');
  const gear = (cx, cy, r, teeth, { fill, hub = '#0e0e10', spokes = 6, rot = 0, rim = '#c9a552' } = {}) => {
    const p = [], T = (Math.PI * 2) / teeth, ro = r * 0.84;
    for (let i = 0; i < teeth; i++) for (const [f, q] of [[-0.3, ro], [-0.19, r], [0.19, r], [0.3, ro]]) p.push([cx + Math.cos(rot + (i + f) * T) * q, cy + Math.sin(rot + (i + f) * T) * q]);
    const lit = p.filter(([, y]) => y > cy - r * 2);
    let s = shape(poly(p.map(([x, y]) => [x + 5, y + 8])), '#050506', 'fill-opacity=".8"') + shape(poly(lit), fill ?? radial([[0, '#6d6a62'], [0.6, '#3a3a3a'], [1, '#77705c']])) + line(poly(p), rim, 3, 'stroke-opacity=".75"');
    s += `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.7)}" fill="${hub}"/>`;
    for (let i = 0; i < spokes; i++) { const a = rot + (i / spokes) * Math.PI * 2; s += line(`M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * r * 0.74)} ${n(cy + Math.sin(a) * r * 0.74)}`, '#4a4843', n(r * 0.15)); }
    return s + `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.27)}" fill="#6d6a62"/><circle cx="${cx}" cy="${cy}" r="${n(r * 0.13)}" fill="#0b0b0d"/>`;
  };

  // 夜空: ナトリウム灯に下から染まる煤煙
  let b = rect(linear([[0, '#08090c'], [0.3, '#15161a'], [0.55, '#3a2f1c'], [0.78, '#a8741c'], [1, '#e0a02c']]));
  const smoke = (x, y, h, w, drift) => {
    let s = '';
    for (let i = 0; i < 26; i++) { const t = i / 25, r = w * (0.4 + t * 1.5), px = x + drift * t ** 1.4 + between(-0.4, 0.4) * r, py = y - h * t; s += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(r)}" ry="${n(r * 0.72)}" fill="#1d1c1d" fill-opacity=".55"/><ellipse cx="${n(px + r * 0.2)}" cy="${n(py + r * 0.3)}" rx="${n(r * 0.66)}" ry="${n(r * 0.36)}" fill="${t < 0.35 ? '#c98a24' : '#5e4a28'}" fill-opacity="${n(0.5 - t * 0.3)}"/>`; }
    return `<g ${blur(6)}>${s}</g>`;
  };
  b += glow(500, 700, 620, '#f0a62a', 0.55);
  b += `<g ${blur(7)}>`;
  for (const [y, h, col, belly, a] of [[250, 60, '#1c1d22', '#6b5226', 0.8], [340, 54, '#1a1a1d', '#96701f', 0.8], [440, 44, '#201d19', '#d0942a', 0.7], [530, 34, '#2c2415', '#ffc04a', 0.6]])
    for (let i = 0; i < 15; i++) { const x = i * 74 + between(-30, 30), yy = y + between(-26, 26), w = between(60, 120); b += `<ellipse cx="${n(x)}" cy="${n(yy + h * 0.34)}" rx="${n(w)}" ry="${n(h * 0.5)}" fill="${belly}" fill-opacity="${a}"/><ellipse cx="${n(x + 8)}" cy="${n(yy)}" rx="${n(w * 1.04)}" ry="${n(h * 0.56)}" fill="${col}"/>`; }
  b += '</g>';
  // 奥の工場: 煙突、のこぎり屋根、鉄骨塔
  for (const [x, w, y, d] of [[70, 40, 400, 120], [168, 30, 480, 90], [930, 42, 380, -130], [838, 30, 470, -80]]) {
    b += smoke(x, y - 6, 260, 34, d);
    b += shape(poly([[x - w * 0.42, y], [x + w * 0.42, y], [x + w * 0.62, 900], [x - w * 0.62, 900]]), steelV(x < 500 ? 1 : -1, '#d9992e'));
    for (const q of [14, 60]) b += rect('#8f2016', x - w * 0.46, y + q, w * 0.92, 14);
    b += glow(x, y + 2, 34, '#ff3b1f', 0.9) + `<circle cx="${x}" cy="${y}" r="6" fill="#ffb09a"/>`;
  }
  const saw = (x0, dir, y, col) => { const p = [[x0, 900]]; for (let i = 0; i < 5; i++) p.push([x0 + dir * i * 62, y], [x0 + dir * (i + 1) * 62, y + 34]); p.push([x0 + dir * 310, 900]); return shape(poly(p), col); };
  b += saw(-20, 1, 640, linear([[0, '#2a241a'], [1, '#0d0c0c']])) + saw(1020, -1, 640, linear([[0, '#2a241a'], [1, '#0d0c0c']]));
  for (let i = 0; i < 44; i++) { const m = i % 2 ? 1 : -1, x = 500 + m * (270 + Math.floor(rnd() * 11) * 22), y = 700 + Math.floor(rnd() * 5) * 30; b += rect(rnd() < 0.75 ? '#ffc84a' : '#8a5a18', x, y, 12, 17); }

  // ---- 機械の顔 ----
  // 頭頂の煙突列(冠)
  for (const [dx, y, w] of [[178, 330, 42], [112, 282, 50], [40, 250, 56]]) b += mirrorX((m) => {
    const x = 500 + m * dx;
    return smoke(x, y - 4, 150, w * 0.5, m * (30 + dx * 0.4)) + rect(steelV(m), x - w / 2, y, w, 200) + rect(steelV(m, '#e8c060'), x - w * 0.62, y, w * 1.24, 20) + rect('#0b0b0d', x - w / 2, y + 48, w, 7) + rect('#7d1c14', x - w / 2, y + 62, w, 13) + glow(x, y - 2, w * 0.9, '#ffae2a', 0.9);
  });
  // 耳の大歯車と側面の蒸気管
  b += mirrorX((m) => gear(500 + m * 292, 560, 104, 16, { rot: m * 0.1 }) + gear(500 + m * 322, 716, 62, 12, { rot: 0.2, spokes: 4 }));
  b += mirrorX((m) => [[0, 34], [44, 26]].map(([o, w]) => line(`M${500 + m * (222 + o)} 640C${500 + m * (300 + o)} 700 ${500 + m * (270 + o)} 800 ${500 + m * (300 + o)} 930`, '#0b0b0d', w + 8) + line(`M${500 + m * (222 + o)} 640C${500 + m * (300 + o)} 700 ${500 + m * (270 + o)} 800 ${500 + m * (300 + o)} 930`, '#45433d', w) + line(`M${500 + m * (228 + o)} 640C${500 + m * (306 + o)} 700 ${500 + m * (276 + o)} 800 ${500 + m * (306 + o)} 930`, '#c08a34', w * 0.2)).join(''));

  // 頭蓋の外殻
  const half = [[0, 356], [96, 362], [172, 392], [226, 452], [246, 540], [240, 640], [214, 706], [208, 800], [176, 880], [120, 922], [0, 930]];
  const skull = poly([...half.map(([x, y]) => [500 + x, y]), ...half.toReversed().map(([x, y]) => [500 - x, y])]);
  b += shape(skull, '#050506', `transform="translate(0 6)" stroke="#050506" stroke-width="16"`);
  b += `<clipPath id="skull"><path d="${skull}"/></clipPath><g clip-path="url(#skull)">` + rect(plate);
  b += rect(linear([[0, '#f0ae34', 0.95], [0.07, '#7a5c26', 0.55], [0.17, '#1b1b1e', 0.1], [0.4, '#0c0c0f', 0.5], [0.6, '#0c0c0f', 0.5], [0.83, '#1b1b1e', 0.1], [0.93, '#7a5c26', 0.55], [1, '#f0ae34', 0.95]], 0, 0, 1, 0), 254, 340, 492, 600);
  // 額の板金
  for (const [y, h] of [[362, 46], [412, 46]]) for (let i = -3; i < 3; i++) b += rect(linear([[0, '#77736a'], [0.12, '#4a4945'], [1, '#232326']]), 500 + i * 84 + (y > 400 ? 0 : 42), y, 80, h);
  b += mirrorX((m) => {
    const X = (x) => 500 + m * x;
    let s = shape(poly([[X(52), 500], [X(236), 470], [X(250), 600], [X(214), 640], [X(60), 652]]), linear([[0, '#17171a'], [0.5, '#3d3f43'], [1, '#6a6b6c']]));
    s += line(`M${X(60)} 652L${X(214)} 640L${X(250)} 600`, '#0a0a0c', 7) + line(`M${X(60)} 658L${X(216)} 646L${X(252)} 606`, '#a9956a', 3);
    for (const x of [72, 90, 160, 178, 196, 222]) s += shape(poly([[X(x), 640], [X(x + 7), 640], [X(x + 4), between(670, 712)]]), '#0a0a0c', 'fill-opacity=".7"');
    return s + bolts([[X(70), 634], [X(108), 640], [X(196), 628], [X(228), 594], [X(232), 548]], 6);
  });
  b += '</g>' + line(skull, '#d9a53c', 5, 'stroke-opacity=".8"');
  // 額の歯車
  b += gear(500, 420, 74, 14, { spokes: 5, rot: 0.11, rim: '#ffd06a' }) + glow(500, 420, 40, '#ff3b1f', 0.95) + `<circle cx="500" cy="420" r="15" fill="#ff5a36"/><circle cx="496" cy="415" r="6" fill="#ffd9c8"/>`;
  // 眉の鉄骨: 内側へ下がる怒り眉
  const brow = (m) => { const X = (p) => p.map(([x, y]) => [500 + m * x, y]); return shape(poly(X([[34, 536], [44, 492], [222, 444], [250, 474], [246, 498]])), linear([[0, '#a8935a'], [0.25, '#5a564d'], [1, '#111113']])) + line('M' + X([[44, 492], [222, 444], [250, 474]]).map((p) => p.join(' ')).join('L'), '#ffd06a', 5) + bolts(X([[62, 510], [106, 497], [150, 484], [194, 471], [226, 470]]), 7); };
  // 目: 炉の覗き窓
  b += mirrorX((m) => {
    const x = 500 + m * 126, y = 560;
    let s = `<circle cx="${x}" cy="${y}" r="78" fill="#08080a"/><circle cx="${x}" cy="${y}" r="71" fill="${linear([[0, '#2a2a2d'], [0.5, '#6d6a62'], [1, '#c9a04a']])}"/><circle cx="${x}" cy="${y}" r="52" fill="#08080a"/>`;
    s += bolts(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628 + 0.3) * 61, y + Math.sin(i * 0.628 + 0.3) * 61]), 6);
    s += `<circle cx="${x}" cy="${y}" r="47" fill="${radial([[0, '#fffbe0'], [0.3, '#ffe06a'], [0.7, '#f59a1a'], [1, '#8a2c0c']])}"/>`;
    for (const o of [-24, 0, 24]) s += rect('#1a1008', x + o - 3.5, y - 46, 7, 92);
    return s + glow(x, y, 112, '#ffc23a', 0.5);
  });
  b += mirrorX(brow);
  // 鼻: 縦のピストン
  b += rect('#08080a', 452, 512, 96, 184) + rect(steelV(1, '#e8c879'), 480, 500, 40, 150) + rect(steelV(1), 458, 590, 84, 92) + rect(steelH('#d9b05a'), 450, 584, 100, 16) + rect(steelH(), 450, 672, 100, 18) + bolts([[464, 636], [536, 636]], 7);
  for (let i = 0; i < 3; i++) b += rect('#0b0b0d', 474, 612 + i * 18, 52, 8);
  // 頬: 放熱板
  b += mirrorX((m) => Array.from({ length: 4 }, (_, i) => shape(poly([[500 + m * 70, 660 + i * 13], [500 + m * (212 - i * 6), 650 + i * 13], [500 + m * (212 - i * 6), 657 + i * 13], [500 + m * 70, 667 + i * 13]]), i % 2 ? '#0b0b0d' : '#8a7848')).join(''));

  // 口: 上下から噛みあうプレス機。奥は溶けた鉄
  const mouth = [[-172, 716], [172, 716], [184, 742], [160, 846], [130, 868], [-130, 868], [-160, 846], [-184, 742]].map(([x, y]) => [500 + x, y]);
  b += shape(poly(mouth), '#060607', 'stroke="#060607" stroke-width="22" stroke-linejoin="round"') + shape(poly(mouth), radial([[0, '#fff6c4'], [0.35, '#ffc23a'], [0.75, '#e0641a'], [1, '#6a1a0a']]), 'stroke="#a8843c" stroke-width="7"');
  for (let i = -3; i <= 3; i++) {
    const x = 500 + i * 46, a = Math.abs(i), up = 58 - a * 3, lo = 50 - a * 3;
    b += rect('#060607', x - 21, 712, 42, up + 8) + rect(steelV(i < 0 ? -1 : 1, '#e8cf8a'), x - 18, 712, 36, up) + rect('#ffc23a', x - 18, 712 + up - 7, 36, 7);
    b += rect('#060607', x - 21, 866 - lo, 42, lo) + rect(steelV(i < 0 ? -1 : 1, '#c9a552'), x - 18, 870 - lo, 36, lo) + rect('#ffe08a', x - 18, 868 - lo, 36, 6);
  }
  // 顎の梁と警告縞
  b += shape(poly([[322, 872], [678, 872], [650, 914], [350, 914]]), steelH('#a8935a')) + `<clipPath id="jaw"><path d="M372 884H628L616 904H384Z"/></clipPath><g clip-path="url(#jaw)">` + rect('#e8b02c', 360, 880, 280, 30);
  for (let i = 0; i < 11; i++) b += shape(poly([[352 + i * 28, 910], [366 + i * 28, 910], [382 + i * 28, 878], [368 + i * 28, 878]]), '#0d0d0f');
  b += '</g>' + bolts([[344, 888], [656, 888]], 8);
  // 顎を動かす左右の油圧シリンダー
  b += mirrorX((m) => { const x = 500 + m * 214; return rect('#08080a', x - 23, 690, 46, 176) + rect(steelV(m, '#e8c879'), x - 9, 690, 18, 176) + rect(steelV(m), x - 19, 762, 38, 100) + rect(steelH('#d9b05a'), x - 24, 754, 48, 14) + rect(steelH('#d9b05a'), x - 24, 690, 48, 16); });
  b += glow(500, 795, 215, '#ffa62a', 0.26);

  // 地面と、手前で働く溶接工
  b += rect(linear([[0, '#2a2013'], [0.3, '#100e0e'], [1, '#050506']]), 0, 908, 1000, 92);
  b += `<g ${blur(5)}><ellipse cx="500" cy="920" rx="210" ry="9" fill="#ffb02a" fill-opacity=".75"/></g>`;
  for (let i = 0; i < 24; i++) { const x = between(30, 970); b += rect('#c98a24', n(x), n(between(914, 936)), n(between(24, 80)), 3, `fill-opacity="${n(between(0.25, 0.7))}"`); }
  const spark = (x, y, count, len, m) => {
    let s = glow(x, y, 170, '#ffd36a', 0.75) + glow(x, y, 62, '#ffffff', 1);
    for (let i = 0; i < count; i++) { const a = -Math.PI / 2 + m * between(-1.0, 1.75), l = len * between(0.25, 1), vx = Math.cos(a) * l, vy = Math.sin(a) * l, g = between(20, 70); s += line(`M${n(x + vx * 0.12)} ${n(y + vy * 0.12)}Q${n(x + vx * 0.6)} ${n(y + vy * 0.75)} ${n(x + vx)} ${n(y + vy + g)}`, rnd() < 0.4 ? '#fffbe0' : '#ffc23a', n(between(2, 4.2)), 'stroke-linecap="round"') + (rnd() < 0.4 ? `<circle cx="${n(x + vx)}" cy="${n(y + vy + g)}" r="4" fill="#fff3b0"/>` : ''); }
    return s;
  };
  const welder = (x, y, m) => {
    const X = (p) => p.map(([u, v]) => [x + m * u, y + v]);
    // しゃがんで面をかぶった後ろ向きの影。火花側に縁の光
    let s = shape(poly(X([[-58, 0], [-60, -34], [-50, -74], [-34, -104], [-20, -114], [-20, -132], [-6, -146], [14, -144], [24, -128], [22, -110], [10, -100], [22, -84], [66, -66], [84, -62], [82, -50], [58, -50], [26, -58], [30, -40], [40, -30], [42, 0], [16, 0], [10, -18], [-8, 0]])), '#050506');
    s += line('M' + X([[14, -144], [24, -128], [22, -110], [10, -100], [22, -84], [66, -66], [84, -62]]).map((p) => p.join(' ')).join('L'), '#fff0b8', 9) + line('M' + X([[26, -58], [30, -40], [40, -30], [42, 0]]).map((p) => p.join(' ')).join('L'), '#ffc04a', 7);
    return s;
  };
  b += shape(poly([[196, 936], [204, 880], [262, 880], [270, 936]]), '#0a0a0b') + rect('#ffcf5a', 204, 876, 58, 5);
  b += spark(206, 872, 46, 170, -1) + welder(112, 938, 1);
  b += shape(poly([[766, 936], [760, 850], [822, 850], [826, 936]]), '#0a0a0b') + rect('#ffcf5a', 760, 846, 62, 5);
  b += spark(812, 872, 40, 150, 1) + welder(904, 938, -1);
  b += rect(linear([[0, '#050506', 0], [0.5, '#050506', 0.9], [1, '#030304']]), 0, 922, 1000, 78);

  return {
    body: b,
    logo: {
      font: 'dela-gothic-one', warp: 'flat', join: 'bevel', box: { x: 70, y: 58, w: 860, h: 126 },
      fill: [[0, '#f4efe0'], [0.46, '#b9b2a0'], [0.5, '#5c5850'], [0.56, '#8f887a'], [1, '#e6dfcc']],
      outlines: [{ color: '#0a0a0c', width: 30 }, { color: '#f0ae24', width: 18 }, { color: '#0a0a0c', width: 9 }],
      shadow: { color: '#7d1c14', dx: 9, dy: 11, width: 30 },
    },
    title: { font: 'black-ops-one', x: 500, y: 968, size: 32, color: '#f7c04a', outline: '#050506' },
  };
};
