// スラッシュメタル / 最高速の切り込み隊長: 丸ノコの一輪車で突っこんでくる骸骨の裁判官。背後で裁判所が燃える
export default (k) => {
  const { linear, radial, rect, glow, rays, cloud, ridge, shape, poly, mirror, between, n, rnd } = k;
  const line = (pts, c, w, extra = '') => `<path d="M${pts.map((p) => p.map(n).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  let b = rect(linear([[0, '#0f1a05'], [0.2, '#3f5a08'], [0.42, '#9dbb12'], [0.62, '#e2e83a'], [0.8, '#f28a1c'], [1, '#2a0d06']]));
  b += cloud(120, 190, 520, 170, '#a9c41c', '#5c7a0c', '#26380a', 20) + cloud(880, 190, 520, 170, '#a9c41c', '#5c7a0c', '#26380a', 20);
  b += rays(500, 640, 34, 1100, '#f4ff6a', 0.36);
  b += glow(500, 520, 460, '#ffd23a', 0.8);

  const flame = (x, y, w, h, lean = 0) => {
    let s = '';
    for (const [c, m] of [['#c42a0c', 1], ['#ff7a14', 0.72], ['#ffd23a', 0.44], ['#fff7b8', 0.2]]) {
      const W = w * m, H = h * (0.25 + m * 0.75);
      s += shape(`M${n(x - W)} ${n(y)}C${n(x - W * 1.3)} ${n(y - H * 0.4)} ${n(x - W * 0.2 + lean)} ${n(y - H * 0.5)} ${n(x + lean * 1.6)} ${n(y - H)}C${n(x + W * 0.5 + lean)} ${n(y - H * 0.62)} ${n(x + W * 0.35)} ${n(y - H * 0.5)} ${n(x + W * 0.72 + lean)} ${n(y - H * 0.66)}C${n(x + W * 1.4)} ${n(y - H * 0.3)} ${n(x + W)} ${n(y - H * 0.1)} ${n(x + W)} ${n(y)}Z`, c);
    }
    return s;
  };
  // 裁判所
  for (let i = 0; i < 8; i++) { const t = i / 7; for (const m of [-1, 1]) b += flame(500 + m * (120 + t * 330), 322 + t * 120, between(26, 44), between(90, 170), m * -14); }
  b += rect(linear([[0, '#ffb52a'], [0.5, '#ff6a12'], [1, '#8c1a08']]), 90, 470, 820, 310);
  for (let i = 0; i < 9; i++) b += flame(120 + i * 95, 790, 40, between(150, 270), between(-10, 10));
  const stone = linear([[0, '#54601a'], [0.35, '#20260c'], [1, '#100c08']]);
  b += shape(poly([[500, 268], [956, 436], [956, 482], [44, 482], [44, 436]]), stone);
  b += shape(poly([[500, 306], [842, 432], [158, 432]]), '#0c0d06') + line([[44, 440], [956, 440]], '#a9b83a', 5) + line([[44, 438], [500, 270], [956, 438]], '#ffb23a', 6);
  for (const x of [80, 185, 290, 710, 815, 920]) {
    b += rect(linear([[0, '#ff9a2a'], [0.14, '#3c3c14'], [0.5, '#191a0a'], [0.86, '#3c3c14'], [1, '#ff9a2a']], 0, 0, 1, 0), x - 26, 500, 52, 268);
    b += rect('#2a2c10', x - 36, 482, 72, 20) + rect('#2a2c10', x - 36, 762, 72, 20);
    for (const d of [-9, 8]) b += rect('#0b0b05', x + d, 504, 5, 256);
  }
  b += shape(poly([[20, 782], [980, 782], [1010, 850], [-10, 850]]), linear([[0, '#4a3a12'], [1, '#120a06']]));
  b += line([[10, 806], [990, 806]], '#c9681c', 4) + line([[0, 828], [1000, 828]], '#8a4212', 4);
  // 地面と、刃が切り裂いた溝
  b += rect(linear([[0, '#2c1208'], [0.4, '#140a08'], [1, '#050404']]), -10, 846, 1020, 170);
  for (let i = 0; i < 15; i++) { const x = -350 + i * 121; b += line([[500 + (x - 500) * 0.35, 848], [x, 1010]], '#6a2c0e', 3, 'opacity=".55"'); }

  // --- 裁判官 ---
  let j = '';
  const cloth = linear([[0, '#3d3a52'], [0.3, '#1a1726'], [1, '#07060c']]);
  // 風にはためく法服
  j += shape('M500 420C590 424 640 446 668 490C740 560 800 640 905 690C850 700 830 716 850 760C790 744 760 760 752 808C700 780 660 790 640 850L360 850C340 790 300 780 248 808C240 760 210 744 150 760C170 716 150 700 95 690C200 640 260 560 332 490C360 446 410 424 500 420Z', cloth);
  for (const m of [-1, 1]) { // ひだ: 炎を受ける面と、影の谷
    const X = (x) => 500 + m * x;
    for (const [a, x1, y1, x2, y2, col] of [[70, 210, 812, 246, 800, '#4a4468'], [120, 262, 780, 300, 772, '#07060c'], [140, 300, 768, 344, 750, '#5c5480'], [160, 348, 744, 372, 700, '#0a0810'], [166, 372, 700, 400, 690, '#8a4a34']])
      j += shape(`M${X(a)} 480C${X(a + 70)} 560 ${X(x1 - 50)} 660 ${X(x1)} ${y1}L${X(x2)} ${y2}C${X(x2 - 40)} 640 ${X(a + 90)} 550 ${X(a + 8)} 480Z`, col);
    j += `<path d="M${X(168)} 490C${X(240)} 560 ${X(300)} 640 ${X(405)} 690C${X(350)} 700 ${X(330)} 716 ${X(350)} 760C${X(290)} 744 ${X(260)} 760 ${X(252)} 808" stroke="#ff9a2a" stroke-width="7" fill="none" stroke-linejoin="round"/>`;
  }
  // 骨の手
  const bone = linear([[0, '#fffbe6'], [0.6, '#e6d9a4'], [1, '#9a8a4a']]);
  const seg = (p, w) => line(p, '#1a1408', w + 7) + line(p, '#efe4b8', w) + line(p.map(([x, y]) => [x - w * 0.18, y - w * 0.2]), '#fffdf0', w * 0.4);
  // 右腕(画面右): つかみかかる手
  j += seg([[716, 452], [778, 400]], 18);
  for (const f of [[[782, 394], [768, 348], [742, 318]], [[788, 386], [794, 330], [782, 284]], [[796, 386], [832, 334], [834, 288]], [[802, 392], [860, 356], [880, 316]], [[794, 404], [846, 410], [876, 392]]]) j += seg(f, 12);
  j += `<circle cx="788" cy="394" r="21" fill="#efe4b8" stroke="#1a1408" stroke-width="4"/>`;
  j += shape('M600 446C650 440 690 430 716 398C744 414 762 440 764 470C730 500 700 560 690 620C660 590 620 560 590 540Z', cloth) + `<path d="M716 398C744 414 762 440 764 470C742 488 716 524 700 572" stroke="#ff9a2a" stroke-width="7" fill="none"/>`;
  // 左腕(画面左): 振り上げた木槌
  j += `<g transform="translate(-14 36) rotate(-24 226 330)">` + rect(linear([[0, '#e08a3a'], [0.4, '#8a4216'], [1, '#3a1808']], 0, 0, 1, 0), 215, 250, 22, 190, 'stroke="#1a0a04" stroke-width="4"') +
    rect(linear([[0, '#f0a04a'], [0.35, '#a5501c'], [1, '#3a1608']]), 136, 186, 180, 86, 'rx="8" stroke="#1a0a04" stroke-width="6"') +
    rect('#ffd23a', 156, 186, 14, 86) + rect('#ffd23a', 282, 186, 14, 86) + '</g>';
  j += seg([[300, 470], [246, 396]], 18);
  for (let i = 0; i < 4; i++) j += seg([[182 + i * 7.5, 354 + i * 17], [232 + i * 7.5, 336 + i * 17]], 13);
  j += shape('M400 446C350 440 316 446 288 414C260 430 238 456 234 488C270 510 300 560 310 620C340 590 380 560 410 540Z', cloth) + `<path d="M288 414C260 430 238 456 234 488C258 502 284 536 300 576" stroke="#ff9a2a" stroke-width="7" fill="none"/>`;

  // 丸ノコの車輪
  const cx = 500, cy = 700, R = 196;
  const teeth = []; const T = 22;
  for (let i = 0; i < T; i++) { const a = (i / T) * Math.PI * 2, s = (Math.PI * 2) / T; const p = (r, t) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
    teeth.push(p(R * 0.9, a), p(R * 1.17, a + s * 0.12), p(R * 1.13, a + s * 0.3), p(R * 0.95, a + s * 0.74)); }
  j += shape(poly(teeth), linear([[0, '#ffffff'], [0.4, '#a9b2a0'], [0.75, '#5b5a4c'], [1, '#ff8a2a']]), 'stroke="#0a0a08" stroke-width="7" stroke-linejoin="round"');
  j += `<circle cx="${cx}" cy="${cy}" r="${R * 0.86}" fill="${radial([[0, '#4a4c44'], [0.45, '#8f978a'], [0.8, '#c9d0bc'], [1, '#6a6e60']])}"/>`;
  for (let i = 0; i < 16; i++) { // 金属の反射
    const a = (i / 16) * Math.PI * 2 + 0.3, w = i % 4 === 0 ? 0.2 : 0.09;
    j += shape(poly([[cx, cy], [cx + Math.cos(a - w) * R * 0.85, cy + Math.sin(a - w) * R * 0.85], [cx + Math.cos(a + w) * R * 0.85, cy + Math.sin(a + w) * R * 0.85]]), i % 2 ? '#2c2f28' : '#ffffff', `fill-opacity="${i % 4 === 0 ? 0.62 : 0.28}"`);
  }
  for (const r of [0.8, 0.62]) j += `<circle cx="${cx}" cy="${cy}" r="${n(R * r)}" fill="none" stroke="#3a3d34" stroke-width="4" opacity=".7"/>`;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.2; j += `<circle cx="${n(cx + Math.cos(a) * R * 0.5)}" cy="${n(cy + Math.sin(a) * R * 0.5)}" r="17" fill="#120f0c" stroke="#e6ecd8" stroke-width="3"/>`; }
  // 車輪を支える腕
  for (const m of [-1, 1]) j += shape(poly([[500 + m * 84, 500], [500 + m * 54, 500], [500 + m * 6, 690], [500 + m * 26, 712]]), linear([[0, '#0c0a10'], [1, '#6a5a3a']]), 'stroke="#0a0806" stroke-width="4"');
  j += `<circle cx="${cx}" cy="${cy}" r="40" fill="${radial([[0, '#fff2a8'], [0.4, '#e08a1c'], [1, '#4a1c08']], 0.4, 0.35, 0.7)}" stroke="#0a0806" stroke-width="7"/><circle cx="${cx}" cy="${cy}" r="13" fill="#120a06"/>`;

  // 法服の襟と胸飾り
  j += shape('M392 446Q500 500 608 446L590 520Q500 560 410 520Z', cloth);
  j += shape('M470 436H530L566 556L522 540L500 580L478 540L434 556Z', linear([[0, '#b8ae7a'], [0.4, '#fffbe6'], [1, '#d8c98a']]), 'stroke="#2a2210" stroke-width="4"');
  for (const x of [478, 500, 522]) j += line([[x, 456], [500 + (x - 500) * 2, 540]], '#9a8e58', 4);
  // かつら(後ろ)
  const curl = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.15}" ry="${r}" fill="${linear([[0, '#fffdf0'], [0.55, '#e0d6a8'], [1, '#7d7440']])}" stroke="#3a3416" stroke-width="4"/><path d="M${x - r * 0.6} ${y}q${r * 0.6} ${-r * 0.7} ${r * 1.1} 0" stroke="#8a8048" stroke-width="4" fill="none"/>`;
  j += shape(mirror(500, [[0, 214], [58, 220], [104, 248], [132, 300], [150, 440], [70, 446], [0, 430]]), '#5a5228');
  // 頭骨
  j += shape(mirror(500, [[0, 240], [44, 246], [72, 278], [78, 322], [68, 350], [74, 366], [58, 388], [50, 396], [46, 430], [28, 452], [0, 456]]), radial([[0, '#fffef2'], [0.55, '#efe4b6'], [1, '#8d7d3e']], 0.42, 0.35, 0.72), 'stroke="#1c1608" stroke-width="5" stroke-linejoin="round"');
  for (const m of [-1, 1]) j += shape(`M${500 + m * 70} 280Q${500 + m * 50} 292 ${500 + m * 58} 262Z M${500 + m * 72} 352L${500 + m * 40} 372L${500 + m * 50} 394L${500 + m * 60} 386Z`, '#a08f4e');
  j += line([[488, 252], [494, 268], [486, 282], [492, 294]], '#8a7a3c', 4);
  for (const m of [-1, 1]) {
    const X = (x) => n(500 + m * x);
    j += shape(`M${X(12)} 338Q${X(14)} 312 ${X(36)} 304L${X(64)} 298Q${X(68)} 330 ${X(54)} 346Q${X(30)} 358 ${X(12)} 338Z`, '#120a04');
    j += glow(500 + m * 38, 328, 22, '#ff5a14', 1) + `<circle cx="${X(38)}" cy="328" r="7" fill="#fff6a0"/>`;
    j += shape(`M${X(8)} 316L${X(70)} 280L${X(74)} 296L${X(12)} 328Z`, '#d8cc94') + line([[500 + m * 9, 322], [500 + m * 72, 290]], '#3a2e10', 5);
    j += line([[500 + m * 66, 356], [500 + m * 50, 372], [500 + m * 44, 392]], '#7a6a30', 6);
    j += shape(`M${X(2)} 372L${X(13)} 374L${X(6)} 350Z`, '#1a1006');
  }
  // 歯をむき出しにした口
  j += shape('M452 390Q500 404 548 390Q546 430 500 436Q454 430 452 390Z', '#160c06');
  for (let i = 0; i < 8; i++) { const x = 457 + i * 11.2; j += rect('#fffbe2', n(x), 394 + Math.sin((i / 7) * Math.PI) * 5, 9, 15, 'rx="2"') + rect('#e2d6a2', n(x), 414 + Math.sin((i / 7) * Math.PI) * 5, 9, 11, 'rx="2"'); }
  // かつら(前)
  for (const m of [-1, 1]) for (let i = 0; i < 6; i++) j += curl(500 + m * (128 + i * 3), 296 + i * 30, 17);
  for (const m of [-1, 1]) for (let i = 0; i < 6; i++) j += curl(500 + m * (94 + (i > 2 ? 6 : 0) + (i % 2) * 5), 276 + i * 31, 19);
  for (const [x, y] of [[-72, 246], [72, 246], [-44, 226], [44, 226], [-15, 217], [15, 217]]) j += curl(500 + x, y, 20);

  b += `<g transform="rotate(-5 500 760)">${j}</g>`;
  // 火花
  b += glow(500, 884, 230, '#ffb02a', 0.95) + glow(500, 890, 90, '#ffffe0', 1);
  for (let i = 0; i < 150; i++) {
    const m = rnd() < 0.5 ? -1 : 1, a = -(between(0.04, 1.0) ** 1.25), d0 = between(40, 330), l = between(24, 120), dr = d0 * d0 * 0.0006;
    const x0 = 500 + m * Math.cos(a) * d0, y0 = 890 + Math.sin(a) * d0 + dr, x1 = 500 + m * Math.cos(a) * (d0 + l), y1 = 890 + Math.sin(a) * (d0 + l) + (d0 + l) ** 2 * 0.0006;
    b += line([[x0, y0], [x1, y1]], ['#fffbd0', '#ffd23a', '#ff8a1c'][Math.floor(rnd() * 3)], between(2.5, 5.5));
  }
  b += shape('M-10 1010V922Q250 900 500 912T1010 922V1010Z', linear([[0, '#1a0a05', 0], [0.3, '#0c0604', 0.95], [1, '#040303']]));
  return {
    body: b,
    logo: {
      font: 'reggae-one', warp: 'flat', lines: [{ text: '最高速の', x: 130, y: 22, w: 440, h: 68 }, { text: '切り込み隊長', x: 100, y: 112, w: 800, h: 112 }],
      fill: [[0, '#fffff0'], [0.35, '#eaff4a'], [0.55, '#ffae1c'], [1, '#e0300c']],
      outlines: [{ color: '#0c1004', width: 26 }, { color: '#c8e81e', width: 13 }, { color: '#0c1004', width: 8 }],
      shadow: { color: '#0a0c03', dx: 8, dy: 11, width: 28 },
    },
    title: { font: 'new-rocker', x: 500, y: 966, size: 40, color: '#f2ff7a', outline: '#0a0604' },
  };
};
