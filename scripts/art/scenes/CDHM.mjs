// ゴシックメタル / 薔薇園の墓守: 満月を背に立つベールの石像。開いた鉄門に薔薇が絡む
export default (k) => {
  const { linear, radial, rect, glow, cloud, ridge, shape, poly, mirror, between, n, rnd, blur, stars } = k;
  const flip = (s) => `<g transform="translate(1000 0) scale(-1 1)">${s}</g>`;
  const line = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  let b = rect(linear([[0, '#120a1e'], [0.3, '#38214a'], [0.55, '#6d4a78'], [0.75, '#8d6f92'], [1, '#1c0f26']]));
  b += stars(60, '#e8def0', 420, 2.2);
  b += glow(500, 500, 520, '#d9d0ec', 0.85);
  b += `<circle cx="500" cy="490" r="238" fill="${radial([[0, '#fdfcff'], [0.7, '#e6e2f0'], [1, '#b8aecb']], 0.45, 0.42, 0.6)}"/>`;
  for (let i = 0; i < 15; i++) { const a = rnd() * 6.3, d = 200 * Math.sqrt(rnd()); b += `<ellipse cx="${n(500 + Math.cos(a) * d)}" cy="${n(490 + Math.sin(a) * d)}" rx="${n(between(14, 42))}" ry="${n(between(10, 30))}" fill="#b6aac8" opacity="${n(between(0.25, 0.55))}"/>`; }
  // 月にかかる薄雲
  for (const [x, y, w, h] of [[110, 330, 520, 80], [900, 380, 520, 84], [60, 520, 380, 70], [950, 560, 380, 70]]) b += `<g opacity=".8">${cloud(x, y, w, h, '#a78cb4', '#6f4f80', '#40284f', 18)}</g>`;
  // 奥の墓地の丘と枯れ木
  b += ridge(676, 40, 4, '#5a3d69') + ridge(724, 30, 6, '#3d2649');
  const tree = (x, y, a, l, w) => { if (l < 14) return ''; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; return line(`M${n(x)} ${n(y)}L${n(x2)} ${n(y2)}`, '#241430', w) + tree(x2, y2, a - between(0.2, 0.6), l * between(0.66, 0.8), w * 0.66) + tree(x2, y2, a + between(0.2, 0.6), l * between(0.62, 0.8), w * 0.66); };
  b += tree(218, 730, -1.5, 84, 15) + tree(790, 730, -1.66, 78, 14);
  // 傾いた墓碑
  const stone = (x, y, w, h, rot, cross) => {
    const f = linear([[0, '#d9d2e6'], [0.14, '#8a7a9a'], [0.55, '#4e3c5e'], [1, '#2a1a36']], 0, 0, 1, 0.3);
    const d = cross ? poly([[-w * 0.17, 0], [-w * 0.17, -h * 0.55], [-w * 0.5, -h * 0.55], [-w * 0.5, -h * 0.76], [-w * 0.17, -h * 0.76], [-w * 0.17, -h], [w * 0.17, -h], [w * 0.17, -h * 0.76], [w * 0.5, -h * 0.76], [w * 0.5, -h * 0.55], [w * 0.17, -h * 0.55], [w * 0.17, 0]])
      : `M${-w / 2} 0V${-h * 0.66}Q${-w / 2} ${-h} 0 ${-h}Q${w / 2} ${-h} ${w / 2} ${-h * 0.66}V0Z`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${shape(d, f, 'stroke="#1c0f26" stroke-width="4"')}${cross ? '' : [0.62, 0.5, 0.38].map((t, i) => line(`M${-w * (0.26 - i * 0.04)} ${-h * t}H${w * (0.26 - i * 0.04)}`, '#2a1a36', 5)).join('')}</g>`;
  };
  b += stone(318, 776, 74, 128, -10) + stone(686, 776, 78, 150, 9, 1) + stone(368, 800, 54, 84, 7) + stone(640, 804, 56, 82, -8);
  b += `<g opacity=".6">${shape('M-20 780Q240 740 500 776T1020 770V850H-20Z', '#a58fb4', blur(16))}</g>`;

  // --- ベールの石像 ---
  const base = linear([[0, '#d9d2e6'], [0.1, '#75658a'], [0.5, '#3d2c4e'], [0.9, '#54436a'], [1, '#d9d2e6']], 0, 0, 1, 0);
  b += rect(base, 392, 800, 216, 32) + rect(base, 410, 832, 180, 80) + rect(base, 380, 900, 240, 110);
  // 長衣: 腰で少し締まり、裾が台座に溜まる
  const robe = 'M500 440C560 440 584 480 592 540C598 600 586 640 588 680C590 730 604 770 622 800Q606 812 590 802Q572 816 552 804Q528 818 500 806Q472 818 448 804Q428 816 410 802Q394 812 378 800C396 770 410 730 412 680C414 640 402 600 408 540C416 480 440 440 500 440Z';
  const fold = (x0, y0, x1, y1, w0, w1, c, bow = 0) => shape(`M${x0 - w0} ${y0}Q${(x0 + x1) / 2 + bow - w1 * 0.4} ${(y0 + y1) / 2} ${x1 - w1} ${y1}L${x1 + w1} ${y1}Q${(x0 + x1) / 2 + bow + w1 * 0.4} ${(y0 + y1) / 2} ${x0 + w0} ${y0}Z`, c, soft);
  const soft = blur(2.5);
  b += shape(robe, linear([[0, '#e6e0f0'], [0.12, '#7d6d92'], [0.32, '#3a2a4a'], [0.55, '#54436a'], [0.8, '#3a2a4a'], [0.93, '#9586ac'], [1, '#f6f3fc']], 0, 0, 1, 0));
  b += `<clipPath id="rb"><path d="${robe}"/></clipPath><g clip-path="url(#rb)">`;
  for (const [x0, x1, w, c] of [[470, 408, 8, '#8f80a6'], [478, 432, 9, '#1e1029'], [488, 462, 9, '#9c8db0'], [496, 486, 7, '#1e1029'], [506, 520, 9, '#a99cbe'], [516, 546, 9, '#1e1029'], [524, 572, 8, '#8f80a6'], [534, 594, 8, '#241430']]) b += fold(x0, 610, x1, 816, 2, w, c, (x1 - x0) * -0.2);
  b += '</g>';
  // 前腕と組んだ手、灰色の数珠
  for (const m of [-1, 1]) b += shape(`M${500 + m * 96} 540Q${500 + m * 60} 584 ${500 + m * 12} 556L${500 + m * 4} 590Q${500 + m * 40} 640 ${500 + m * 98} 636Z`, linear([[0, '#a99cbe'], [0.35, '#5b4a70'], [1, '#241430']])) + fold(500 + m * 30, 590, 500 + m * 88, 634, 2, 6, '#1e1029');
  b += shape(mirror(500, [[0, 488], [9, 498], [16, 540], [19, 578], [0, 592]]), linear([[0, '#ffffff'], [0.5, '#c9bfda'], [1, '#7d6d92']])) + line('M500 496V586', '#3a2a4a', 4);
  for (let i = 0; i <= 18; i++) { const t = i / 18, x = 500 + Math.sin(t * Math.PI * 2) * 26, y = 586 + Math.sin(t * Math.PI) * 118; b += `<circle cx="${n(x)}" cy="${n(y)}" r="5.5" fill="#f0ecf8" stroke="#1e1029" stroke-width="2.5"/>`; }
  b += `<circle cx="500" cy="718" r="12" fill="#d41a40" stroke="#1e1029" stroke-width="3"/>`;
  // うつむいた顔。大半はベールの影に沈み、頬と鼻筋だけ月光を拾う
  b += shape('M456 372Q500 336 544 372L556 470Q500 540 444 470Z', '#160b20');
  for (const [y, w] of [[474, 34], [488, 42], [500, 46]]) b += line(`M${500 - w} ${y - 14}Q500 ${y + 16} ${500 + w} ${y - 14}`, '#5b4a70', 5);
  b += `<g transform="rotate(5 500 420)">` + shape(mirror(500, [[0, 374], [22, 380], [30, 404], [26, 432], [12, 456], [0, 461]]), linear([[0, '#2e1f3d'], [0.35, '#5b4a70'], [0.7, '#a99cbe'], [1, '#6a5980']]));
  b += shape('M470 398Q486 404 498 398L496 432Q484 440 474 434Z', '#4b3a60', soft) + shape('M502 400L508 432L497 434Z', '#c9bfda');
  for (const m of [-1, 1]) b += line(`M${500 + m * 8} 413Q${500 + m * 15} 419 ${500 + m * 23} 412`, '#160b20', 5);
  b += line('M493 446H507', '#3a1a34', 4) + '</g>';
  // ベール: 頭から肩へ、左右に分かれて肘の下まで落ちる
  for (const m of [-1, 1]) {
    const X = (x) => n(500 + m * x);
    const veil = `M${X(0)} 318C${X(40)} 318 ${X(60)} 346 ${X(64)} 388C${X(68)} 428 ${X(88)} 448 ${X(108)} 486C${X(132)} 536 ${X(130)} 640 ${X(156)} 770Q${X(146)} 788 ${X(136)} 776Q${X(126)} 792 ${X(116)} 778Q${X(108)} 786 ${X(102)} 770C${X(92)} 680 ${X(98)} 560 ${X(66)} 490C${X(44)} 456 ${X(40)} 430 ${X(41)} 398C${X(40)} 366 ${X(22)} 350 ${X(0)} 348Z`;
    b += shape(veil, linear(m > 0 ? [[0, '#6a5980'], [0.45, '#8f80a6'], [0.8, '#c9bfda'], [1, '#ffffff']] : [[0, '#ffffff'], [0.2, '#c9bfda'], [0.55, '#8f80a6'], [1, '#6a5980']], 0, 0, 1, 0));
    for (const [a, y, c, e, w, col] of [[52, 400, 100, 117, 7, '#3a2a4a'], [58, 410, 116, 138, 5, '#4b3a60'], [48, 420, 86, 106, 5, '#4b3a60']]) b += `<path d="M${X(a)} ${y}C${X(a + 10)} 460 ${X(c)} 500 ${X(c + 4)} 560T${X(e)} 782" fill="none" stroke="${col}" stroke-width="${w}" opacity=".85" ${soft}/>`;
    b += line(`M${X(0)} 319C${X(40)} 319 ${X(59)} 346 ${X(63)} 388C${X(67)} 428 ${X(87)} 448 ${X(107)} 486C${X(131)} 536 ${X(129)} 640 ${X(155)} 768`, '#ffffff', 5);
    b += line(`M${X(0)} 348C${X(22)} 350 ${X(40)} 366 ${X(41)} 398C${X(40)} 430 ${X(44)} 456 ${X(66)} 490C${X(98)} 560 ${X(92)} 680 ${X(102)} 768`, '#e0d8ec', 4);
  }

  // --- 薔薇 ---
  const rose = (x, y, r) => {
    const g = (c1, c2, c3) => radial([[0, c1], [0.6, c2], [1, c3]], 0.5, 0.7, 0.75);
    let s = '', a0 = rnd() * 6.3;
    const col = [g('#24030f', '#7a0c26', '#b8183a'), g('#30040f', '#9a1230', '#d92a4a'), g('#30040f', '#b01836', '#ee4a62'), g('#40060f', '#c42040', '#ff7a86')];
    [[5, 0.62, 0.62], [5, 0.42, 0.5], [4, 0.24, 0.38], [3, 0.1, 0.26]].forEach(([c, d, q], i) => {
      a0 += 0.6;
      for (let j = 0; j < c; j++) { const a = a0 + (j / c) * Math.PI * 2; s += `<ellipse cx="${n(x + Math.cos(a) * r * d)}" cy="${n(y + Math.sin(a) * r * d)}" rx="${n(r * q * 1.08)}" ry="${n(r * q * 0.86)}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(x + Math.cos(a) * r * d)} ${n(y + Math.sin(a) * r * d)})" fill="${col[i]}" stroke="#3a0512" stroke-width="${n(r * 0.045)}"/>`; }
    });
    return s + line(`M${n(x - r * 0.16)} ${n(y)}q${n(r * 0.14)} ${n(-r * 0.24)} ${n(r * 0.3)} ${n(-r * 0.02)}q${n(-r * 0.05)} ${n(r * 0.2)} ${n(-r * 0.2)} ${n(r * 0.1)}`, '#3a0512', r * 0.08);
  };
  const leaf = (x, y, a, l) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${shape(`M0 0Q${l * 0.5} ${-l * 0.42} ${l} 0Q${l * 0.5} ${l * 0.42} 0 0Z`, linear([[0, '#7f9a86'], [0.45, '#33493f'], [1, '#121b1a']]), 'stroke="#0d0a12" stroke-width="2.5"')}</g>`;

  // --- 錬鉄の門(左右に開く) ---
  const gate = () => {
    const iron = '#0d0713', lit = '#a493ba';
    let s = '';
    const bar = (d, w) => line(d, iron, w) + line(d, lit, w * 0.22, `transform="translate(${n(w * 0.26)} 0)"`);
    const top = (x) => 420 + ((x - 60) / 250) ** 2 * 170; // 内側へ下がる上辺
    for (let x = 100; x <= 310; x += 42) {
      const y = top(x);
      s += bar(`M${x} ${y - 40}V1000`, 11) + shape(`M${x} ${n(y - 92)}L${x + 14} ${n(y - 52)}L${x} ${n(y - 36)}L${x - 14} ${n(y - 52)}Z`, iron) + line(`M${x + 3} ${n(y - 80)}L${x + 10} ${n(y - 52)}`, lit, 3);
    }
    let rail = ''; for (let x = 60; x <= 316; x += 16) rail += (rail ? 'L' : 'M') + x + ' ' + n(top(x));
    s += bar(rail, 13) + bar('M60 650H316', 12) + bar('M60 860H316', 12);
    const spiral = (x, y, r, dir, rot) => { let d = ''; for (let i = 0; i <= 40; i++) { const t = i / 40, a = rot + dir * t * Math.PI * 3.4, q = r * (1 - t * 0.86); d += (d ? 'L' : 'M') + n(x + Math.cos(a) * q) + ' ' + n(y + Math.sin(a) * q); } return bar(d, 8); };
    for (const x of [121, 205, 289]) s += spiral(x, 690, 26, 1, -1.57) + spiral(x, 822, 26, -1, 1.57);
    // 石の門柱
    s += rect(linear([[0, '#1a0f24'], [0.6, '#4a3858'], [0.88, '#9484a8'], [1, '#e6e0f0']], 0, 0, 1, 0), -10, 380, 76, 630) + rect(linear([[0, '#d9d2e6'], [0.4, '#6a5980'], [1, '#22142e']]), -10, 352, 94, 32) + `<circle cx="34" cy="316" r="38" fill="${radial([[0, '#f0ecf8'], [0.5, '#7a698e'], [1, '#24142f']], 0.7, 0.3, 0.8)}"/>`;
    for (const y of [470, 560, 650, 740, 830]) s += line(`M-10 ${y}H64`, '#22142e', 5);
    // 蔓・葉・花
    const vine = 'M20 1000C150 930 40 850 130 780S250 720 190 640S60 600 110 520S190 470 150 420';
    s += line(vine, '#0d0a12', 15) + line(vine, '#4a5f4c', 5);
    const vine2 = 'M340 1000C250 930 330 860 270 800S330 690 285 630';
    s += line(vine2, '#0d0a12', 13) + line(vine2, '#4a5f4c', 4);
    for (const [x, y] of [[70, 930], [92, 840], [150, 768], [218, 712], [180, 630], [92, 580], [120, 500], [166, 450], [300, 900], [290, 836], [292, 700], [286, 640], [320, 960], [230, 930], [150, 940]]) for (let i = 0; i < 3; i++) s += leaf(x + between(-14, 14), y + between(-14, 14), between(0, 360), between(36, 54));
    for (const [x, y, r] of [[152, 428, 30], [104, 536, 38], [196, 650, 42], [290, 634, 28], [118, 776, 46], [276, 788, 38], [54, 660, 30], [44, 900, 50], [200, 872, 48], [330, 900, 40]]) s += rose(x, y, r);
    return s;
  };
  const g = (m) => `<g transform="scale(.86 1)">${m}</g>`;
  b += g(gate()) + flip(g(gate()));
  // 足もとの闇と散る花びら
  b += shape('M-10 1010V920Q250 896 500 910T1010 920V1010Z', linear([[0, '#0e0716', 0], [0.35, '#0b0512', 0.92], [1, '#07030c']]));
  for (let i = 0; i < 20; i++) { const x = between(330, 670), y = between(500, 900); if (Math.abs(x - 500) < 130 && y < 800) continue; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="8" ry="4.5" transform="rotate(${n(between(0, 180))} ${n(x)} ${n(y)})" fill="#c4163a"/>`; }
  return {
    body: b,
    logo: {
      font: 'zen-antique', warp: 'arch', join: 'round', box: { x: 80, y: 66, w: 840, h: 136 },
      fill: [[0, '#ffffff'], [0.45, '#cfc6e0'], [0.6, '#8674a0'], [1, '#efe9f8']],
      outlines: [{ color: '#0d0615', width: 18 }],
      shadow: { color: '#7a0f2a', dx: 5, dy: 7, width: 20 },
    },
    title: { font: 'pirata-one', x: 500, y: 964, size: 44, color: '#e9e2f4', outline: '#07030c' },
  };
};
