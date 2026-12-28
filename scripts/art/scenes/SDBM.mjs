// シンフォニックメタル / 暗黒楽団の総指揮者: パイプオルガンが尖塔になった歌劇場と、嵐を指揮する後ろ姿
export default (k) => {
  const { linear, radial, rect, glow, rays, cloud, shape, poly, mirror, between, n, rnd, blur, bolt } = k;
  let b = rect(linear([[0, '#050a24'], [0.3, '#12265c'], [0.55, '#3b62a6'], [0.72, '#9cc4e6'], [1, '#0a1130']]));
  b += glow(500, 470, 560, '#9fd0ff', 0.75);
  b += rays(500, 430, 26, 1100, '#cfe8ff', 0.16);
  // 嵐雲
  for (const [x, y, w, h] of [[120, 270, 520, 190], [880, 270, 520, 190], [500, 200, 620, 150]]) b += cloud(x, y, w, h, '#4a6fb4', '#1f3a7c', '#0c1a48', 18);
  for (const [x, y, w, h] of [[60, 470, 380, 130], [940, 470, 380, 130]]) b += cloud(x, y, w, h, '#5c86c4', '#2f5296', '#142a64', 22);
  b += rect(linear([[0, '#050a24', 0.95], [1, '#050a24', 0]]), 0, 0, 1000, 300);
  const strike = (...a) => `<g ${blur(9)}>${bolt(...a)}</g>`;
  for (const [x1, y1, x2, y2] of [[170, 210, 60, 620], [850, 210, 945, 640]]) {
    b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#a9d8ff" stroke-width="50" stroke-opacity=".35" ${blur(26)}/>` + bolt(x1, y1, x2, y2, 9, '#f2fbff', 4);
  }

  // オルガンの管 = 尖塔。金の円筒に円錐の屋根
  const gold = () => linear([[0, '#2a1a0c'], [0.18, '#8a5f22'], [0.38, '#ffe9a4'], [0.5, '#d9a441'], [0.78, '#5a3a14'], [0.93, '#8fb4dc'], [1, '#2a3a66']], 0, 0, 1, 0);
  const pipe = (x, top, w, bottom, spire) => {
    let o = rect('#0a0d26', x - w / 2 - 3, top, w + 6, bottom - top) + rect(gold(), x - w / 2, top, w, bottom - top);
    o += shape(poly([[x - w * 0.66, top + 4], [x, top - spire], [x + w * 0.66, top + 4]]), linear([[0, '#0c1540'], [0.4, '#6f9ad2'], [0.55, '#2b4a8e'], [1, '#070c28']], 0, 0, 1, 0), 'stroke="#070c28" stroke-width="3"');
    o += rect('#ffe9a4', x - w * 0.62, top + 2, w * 1.24, 7) + rect('#3a240e', x - w * 0.5, top + 9, w, 5);
    // 歌口
    const m = bottom - 96;
    o += shape(poly([[x - w * 0.34, m], [x, m - w * 1.3], [x + w * 0.34, m]]), '#ffe9a4') + shape(`M${x - w * 0.36} ${m}H${x + w * 0.36}V${m + 15}H${x - w * 0.36}Z`, '#0a0718');
    return o;
  };
  const org = (cx, base, list) => list.map(([dx, top, w, s]) => pipe(cx + dx, top, w, base, s)).join('');
  for (const m of [1, -1]) {
    b += org(500 + m * 372, 700, [[m * 58, 580, 26, 50], [-m * 58, 560, 26, 60], [m * 30, 540, 28, 64], [-m * 30, 520, 28, 74], [0, 480, 32, 104]]);
    b += org(500 + m * 214, 680, [[m * 76, 500, 32, 60], [-m * 76, 480, 32, 60], [m * 40, 450, 38, 80], [-m * 40, 430, 38, 86], [0, 384, 42, 124]]);
  }
  b += org(500, 560, [[-108, 430, 36, 70], [108, 430, 36, 70], [-76, 390, 40, 80], [76, 390, 40, 80], [-40, 344, 44, 90], [40, 344, 44, 90], [0, 312, 50, 92]]);

  // 歌劇場の正面
  const stone = linear([[0, '#4a6ba8'], [0.25, '#22386f'], [1, '#0b1436']]);
  b += shape(poly([[70, 860], [70, 690], [930, 690], [930, 860]]), stone);
  b += rect('#0a0f2c', 52, 674, 896, 22) + rect(linear([[0, '#ffe9a4'], [1, '#8a5f22']]), 52, 668, 896, 9);
  // 欄干の小さな像がわりの尖り飾り
  for (let i = 0; i < 8; i++) for (const m of [1, -1]) { const x = 500 + m * (240 + i * 27); b += shape(poly([[x - 7, 668], [x, 640], [x + 7, 668]]), '#0f1c4c'); }
  for (const m of [1, -1]) for (let i = 0; i < 3; i++) {
    const x = 500 + m * (256 + i * 72);
    b += glow(x, 790, 60, '#ffb84a', 0.5);
    b += shape(`M${x - 23} 860V754A23 27 0 0 1 ${x + 23} 754V860Z`, linear([[0, '#fff0b0'], [0.6, '#f0a83a'], [1, '#8a4a18']]), 'stroke="#060a22" stroke-width="6"');
    b += rect('#120f2a', x - 2.5, 730, 5, 130) + rect('#120f2a', x - 23, 782, 46, 5);
    b += rect(linear([[0, '#0a1130'], [0.4, '#a9c6ea'], [1, '#0a1130']], 0, 0, 1, 0), x + m * 36 - 8, 700, 16, 160);
  }
  // 中央の破風、薔薇窓、大扉
  b += shape(poly([[292, 876], [292, 590], [500, 418], [708, 590], [708, 876]]), linear([[0, '#5f86c4'], [0.4, '#1f3570'], [1, '#0a1130']]), 'stroke="#060a22" stroke-width="6"');
  b += `<path d="M280 602L500 420L720 602" fill="none" stroke="#e8bd5c" stroke-width="13"/>`;
  b += glow(500, 506, 80, '#ffd06a', 0.7) + `<circle cx="500" cy="506" r="40" fill="#0a0d26"/><circle cx="500" cy="506" r="34" fill="${radial([[0, '#fffbe0'], [0.6, '#ffc94e'], [1, '#c8741e']])}"/>`;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 8; b += `<path d="M${n(500 + Math.cos(a) * 36)} ${n(506 + Math.sin(a) * 36)}L${n(500 - Math.cos(a) * 36)} ${n(506 - Math.sin(a) * 36)}" stroke="#1a1430" stroke-width="4"/>`; }
  b += `<circle cx="500" cy="506" r="11" fill="#e8f4ff" stroke="#1a1430" stroke-width="4"/>`;
  b += shape('M318 890V720C318 640 420 590 500 556C580 590 682 640 682 720V890Z', '#0a0d26', 'stroke="#e8bd5c" stroke-width="5"');
  const door = 'M334 890V722C334 654 428 606 500 574C572 606 666 654 666 722V890Z';
  b += shape(door, radial([[0, '#fffef4'], [0.4, '#ffe898'], [0.75, '#eda23a'], [1, '#a8561e']], 0.5, 0.42, 0.62));
  // 扉の奥の緞帳
  b += `<clipPath id="door"><path d="${door}"/></clipPath><g clip-path="url(#door)">`;
  for (const m of [1, -1]) for (const [a, w, c] of [[158, 24, '#a8561e'], [140, 20, '#d9862c'], [122, 16, '#b8641f']]) b += shape(`M${500 + m * (a + 8)} ${638 + (158 - a) * -0.6}Q${500 + m * (a - w * 1.6)} 760 ${500 + m * (a + 4)} 890H${500 + m * (a - w)}Q${500 + m * (a - w * 2.4)} 760 ${500 + m * (a - w + 4)} ${638 + (158 - a + w) * -0.6}Z`, c, 'fill-opacity=".75"');
  b += '</g>';
  b += glow(500, 750, 260, '#ffe9a4', 0.75);

  // 階段
  for (let i = 0; i < 6; i++) {
    const y = 858 + i * 14 + i * i * 1.6, w = 232 + i * 52, h = 15 + i * 3;
    b += shape(poly([[500 - w, y], [500 + w, y], [500 + w + 30, y + h], [500 - w - 30, y + h]]), linear([[0, '#16245c'], [0.28, '#6a8fd0'], [0.42, '#ffe9a4'], [0.58, '#ffe9a4'], [0.72, '#6a8fd0'], [1, '#16245c']], 0, 0, 1, 0));
    b += shape(poly([[500 - w - 14, y + h * 0.48], [500 + w + 14, y + h * 0.48], [500 + w + 30, y + h], [500 - w - 30, y + h]]), linear([[0, '#070c28'], [0.5, '#2a3468'], [1, '#070c28']], 0, 0, 1, 0));
  }
  b += rect(linear([[0, '#060a22', 0], [0.4, '#060a22', 0.94], [1, '#04071a']]), 0, 908, 1000, 92);

  // 指揮者。扉の光を背に両腕を上げ、マントが翼のようにひらく
  b += '<g transform="translate(500 930) scale(.86) translate(-500 -930)">';
  b += `<ellipse cx="500" cy="916" rx="190" ry="16" fill="#04061a"/>`;
  const cape = 'M500 742C516 742 528 744 540 742C572 730 600 706 622 676L634 684C634 716 632 744 638 772C644 812 660 850 684 884C656 880 640 890 628 910C604 900 586 906 572 926C546 912 522 914 500 928C478 914 454 912 428 926C414 906 396 900 372 910C360 890 344 880 316 884C340 850 356 812 362 772C368 744 366 716 366 684L378 676C400 706 428 730 460 742C472 744 484 742 500 742Z';
  b += shape(cape, 'none', 'stroke="#fffbe6" stroke-width="6" stroke-linejoin="round"');
  b += shape(cape, linear([[0, '#16204e'], [0.45, '#0a0f2e'], [1, '#04061a']]));
  for (const m of [1, -1]) for (const [a, c, e, f] of [[24, 792, 20, 912], [60, 782, 84, 906], [94, 756, 134, 886], [120, 726, 166, 868]])
    b += `<path d="M${500 + m * a} ${c}Q${500 + m * (a + 3)} ${(c + f) / 2} ${500 + m * e} ${f}" fill="none" stroke="#3a55a4" stroke-width="7" stroke-opacity=".9"/>`;
  // 頭と束ねた髪、立てた襟
  b += shape('M500 634C522 634 534 650 533 670C532 690 522 702 514 708V736H486V708C478 702 468 690 467 670C466 650 478 634 500 634Z', '#0a0d28');
  b += shape('M448 752C444 726 450 706 460 694C470 720 484 734 500 740C516 734 530 720 540 694C550 706 556 726 552 752C530 764 470 764 448 752Z', '#101a48', 'stroke="#e8bd5c" stroke-width="5" stroke-linejoin="round"');
  b += shape('M490 700H510L516 740L508 800L500 818L492 800L484 740Z', '#0a0d28', 'stroke="#3a55a4" stroke-width="4"') + shape('M500 712L474 700V726ZM500 712L526 700V726Z', '#e8bd5c');
  // 手と指揮棒
  for (const m of [1, -1]) { const X = (v) => 500 + m * v; b += shape(`M${X(120)} 682L${X(118)} 654Q${X(116)} 638 ${X(126)} 634L${X(130)} 622L${X(136)} 634Q${X(146)} 640 ${X(142)} 656L${X(136)} 690Z`, '#f4f7ff', 'stroke="#070a20" stroke-width="5" stroke-linejoin="round"'); }
  b += `<path d="M622 662L730 498" stroke="#0a0d26" stroke-width="14" stroke-linecap="round"/><path d="M622 662L730 498" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>`;
  b += glow(730, 496, 100, '#e4f5ff', 1) + `<circle cx="730" cy="496" r="11" fill="#fff"/>`;
  b += '</g>';
  for (let i = 0; i < 70; i++) b += `<circle cx="${n((i % 2 ? between(20, 300) : between(700, 980)))}" cy="${n(between(420, 880))}" r="${n(between(1, 3))}" fill="${rnd() > 0.5 ? '#ffe28a' : '#d8efff'}"/>`;
  return {
    body: b,
    logo: {
      font: 'kaisei-decol', weight: 700, warp: 'flat', lines: [{ text: '暗黒楽団の', x: 260, y: 28, w: 480, h: 66 }, { text: '総指揮者', x: 170, y: 116, w: 660, h: 112 }],
      fill: [[0, '#ffffff'], [0.4, '#cfe4fa'], [0.52, '#5f86c4'], [0.62, '#e6f2ff'], [1, '#9fc3ea']],
      outlines: [{ color: '#050a24', width: 26 }, { color: '#d9a441', width: 9 }, { color: '#050a24', width: 3 }],
      shadow: { color: '#02040f', dx: 6, dy: 10, width: 26 },
    },
    title: { font: 'grenze-gotisch', x: 500, y: 964, size: 44, color: '#f0cf86', outline: '#04071a' },
  };
};
