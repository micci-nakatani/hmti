// パワーメタル / 竜騎士団長: 七つの太陽を背に、城塞の頂で翼を広げる竜
export default (k) => {
  const { linear, radial, rect, glow, rays, cloud, ridge, shape, poly, mirror, between, n, rnd } = k;
  let b = rect(linear([[0, '#141c5e'], [0.28, '#4b3a9c'], [0.5, '#d9542f'], [0.66, '#ffb53a'], [1, '#ffe08a']]));
  b += rays(500, 560, 30, 1200, '#ffcf6b', 0.34);
  b += glow(500, 540, 520, '#ffd873', 1);
  // 七つの太陽
  for (let i = 0; i < 7; i++) {
    if (i === 3) continue; // 中央は頭上に来るので、背後の大きな太陽が兼ねる
    const a = Math.PI * (1.02 + (i / 6) * 0.96), x = 500 + Math.cos(a) * 432, y = 640 + Math.sin(a) * 330;
    b += glow(x, y, 80, '#ffe27a', 0.95) + `<circle cx="${n(x)}" cy="${n(y)}" r="21" fill="#fffbe0"/>`;
  }
  b += `<circle cx="500" cy="545" r="205" fill="${radial([[0, '#fffde6'], [0.7, '#ffe98f'], [1, '#ffc04a']])}"/>`;
  b += cloud(90, 640, 460, 170, '#ffc98a', '#c9503f', '#5b2a66', 20) + cloud(910, 640, 460, 170, '#ffc98a', '#c9503f', '#5b2a66', 20);
  b += ridge(745, 110, 6, '#59306f') + ridge(810, 90, 8, '#36235f');

  // 城塞: 中央の塔に竜がとまる。右から光が回りこむように塗り分ける
  const tower = (x, y, w, h) =>
    shape(poly([[x - w / 2, 1000], [x - w / 2, y], [x + w / 2, y], [x + w / 2, 1000]]), linear([[0, '#e07a3e'], [0.12, '#4c2c66'], [0.6, '#221748'], [0.9, '#3a2360'], [1, '#e07a3e']], 0, 0, 1, 0)) +
    shape(poly([[x - w * 0.68, y + 4], [x, y - h], [x + w * 0.68, y + 4]]), linear([[0, '#f08a3c'], [0.16, '#5e1f45'], [0.6, '#260f38'], [1, '#c9503a']], 0, 0, 1, 0)) +
    rect('#ffd34d', x - 4, y + 28, 8, 20) + rect('#ffd34d', x - 4, y + 84, 8, 16);
  for (const [dx, y, w, h] of [[400, 850, 50, 110], [330, 800, 60, 140], [250, 830, 54, 120], [170, 770, 70, 160]])
    b += tower(500 - dx, y, w, h) + tower(500 + dx, y, w, h);
  b += shape(poly([[392, 1000], [404, 800], [380, 800], [380, 760], [410, 760], [410, 780], [440, 780], [440, 760], [470, 760], [470, 780], [530, 780], [530, 760], [560, 760], [560, 780], [590, 780], [590, 760], [620, 760], [620, 800], [596, 800], [608, 1000]]), linear([[0, '#d9703c'], [0.14, '#3d2558'], [0.5, '#1b123c'], [0.86, '#3d2558'], [1, '#d9703c']], 0, 0, 1, 0));

  // 竜の翼(左右対称)。骨のあいだに張った膜を1枚ずつ明暗をつけて塗る
  const root = [30, 560], wrist = [215, 300];
  const tips = [[470, 330], [455, 480], [385, 590], [285, 655], [150, 690]];
  for (const m of [1, -1]) {
    const X = (x) => 500 + m * x;
    tips.forEach((t, i) => {
      const q = tips[i + 1] ?? [40, 690];
      const mx = (t[0] + q[0]) / 2 * 0.8 + wrist[0] * 0.2, my = (t[1] + q[1]) / 2 * 0.86 + wrist[1] * 0.14;
      b += shape(`M${X(wrist[0])} ${wrist[1]}L${X(t[0])} ${t[1]}Q${X(mx)} ${my} ${X(q[0])} ${q[1]}${i === tips.length - 1 ? `L${X(root[0])} ${root[1]}` : ''}Z`,
        linear([[0, '#7a0f2c'], [0.55, i % 2 ? '#c42a26' : '#a51d2a'], [1, '#ff8a3a']], 0, 0, 0, 1));
    });
    for (const t of tips) b += `<path d="M${X(wrist[0])} ${wrist[1]}Q${X((wrist[0] + t[0]) / 2 + 14)} ${(wrist[1] + t[1]) / 2 - 16} ${X(t[0])} ${t[1]}" stroke="#2c0620" stroke-width="8" fill="none"/>`;
    b += `<path d="M${X(root[0])} ${root[1]}Q${X(110)} ${390} ${X(wrist[0])} ${wrist[1]}" stroke="#2c0620" stroke-width="24" fill="none" stroke-linecap="round"/>`;
    b += shape(`M${X(200)} 312L${X(226)} 244L${X(236)} 316Z`, '#f3d9a0');
  }
  // 胴と首
  const skin = linear([[0, '#0b2a2c'], [0.3, '#17564a'], [0.5, '#2f8a5c'], [0.7, '#17564a'], [1, '#0b2a2c']], 0, 0, 1, 0);
  b += shape(mirror(500, [[0, 400], [26, 420], [34, 480], [62, 545], [84, 620], [70, 700], [96, 765], [60, 790], [30, 740], [0, 770]]), skin);
  for (let i = 0; i < 12; i++) { const y = 460 + i * 25, w = 13 + Math.min(i, 7) * 3.6; b += shape(`M${500 - w} ${y}Q500 ${y + 20} ${500 + w} ${y}L${500 + w - 3} ${y + 15}Q500 ${y + 34} ${503 - w} ${y + 15}Z`, i % 2 ? '#e2a544' : '#c98432'); }
  for (const m of [1, -1]) for (let i = 0; i < 3; i++) b += shape(`M${500 + m * (56 + i * 15)} 768L${500 + m * (62 + i * 15)} 812L${500 + m * (70 + i * 15)} 766Z`, '#f3d9a0');
  // 頭(正面)
  b += shape(mirror(500, [[0, 338], [22, 332], [40, 344], [96, 268], [74, 352], [98, 372], [56, 392], [40, 420], [24, 456], [0, 466]]), linear([[0, '#0b2a2c'], [0.38, '#1d6a52'], [0.5, '#45a468'], [0.62, '#1d6a52'], [1, '#0b2a2c']], 0, 0, 1, 0));
  for (const m of [1, -1]) {
    b += shape(`M${500 + m * 38} 346L${500 + m * 104} 256L${500 + m * 60} 354Z`, '#f3d9a0');
    b += shape(`M${500 + m * 12} 390L${500 + m * 40} 372L${500 + m * 34} 392Z`, '#ffee6a');
    b += shape(`M${500 + m * 8} 448L${500 + m * 14} 476L${500 + m * 20} 446Z`, '#fff6d8');
  }
  b += ridge(950, 46, 9, '#130e34');
  for (let i = 0; i < 70; i++) b += `<circle cx="${n(rnd() * 1000)}" cy="${n(between(420, 960))}" r="${n(between(1, 3.6))}" fill="#ffe88a"/>`;
  return {
    body: b,
    logo: {
      font: 'reggae-one', warp: 'fang', box: { x: 70, y: 48, w: 860, h: 150 },
      fill: [[0, '#fff8d8'], [0.42, '#ffd34d'], [0.5, '#a8501c'], [0.62, '#ffb52e'], [1, '#fff1b0']],
      outlines: [{ color: '#2a0d3c', width: 26 }, { color: '#d92f2f', width: 9 }],
      shadow: { color: '#0f0e2c', dx: 7, dy: 10, width: 24 },
    },
    title: { font: 'metamorphous', x: 500, y: 958, size: 36, color: '#ffe9a0', outline: '#130e34' },
  };
};
