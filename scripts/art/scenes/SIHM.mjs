// 正統派ヘヴィメタル / 鋼鉄の兄貴分: 溶鉱炉を背に、金床へ打ちおろされる鋼の籠手
export default (k) => {
  const { linear, radial, rect, glow, rays, shape, poly, mirror, between, n, rnd, blur, bolt } = k;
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
  // 接線を足す: [x, y, 半幅] の列 → [x, y, 半幅, 接線x, 接線y]
  const tangents = (out) => out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0], p[1], p[2], (b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  // 制御点 [x, y, 半幅] を通る中心線を細かく刻む
  const trace = (ctrl, per = 14) => {
    const at = (i) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))], out = [];
    for (let i = 0; i < ctrl.length - 1; i++) for (let j = 0; j < per + (i === ctrl.length - 2 ? 1 : 0); j++) {
      const t = j / per, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3)));
    }
    return tangents(out);
  };
  // 中心線に沿った帯。f0..f1 は幅方向の範囲(-1..1)
  const strip = (t, f0 = -1, f1 = 1) => poly([...t.map(([x, y, w, tx, ty]) => [x - ty * w * f0, y + tx * w * f0]), ...t.toReversed().map(([x, y, w, tx, ty]) => [x - ty * w * f1, y + tx * w * f1])]);
  // 形の内側だけに、ずらしてぼかした影を落として丸みを出す
  const volume = (d, light, dark, dx, dy, s, more = '') => {
    const id = `cx${cid++}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${shape(d, light)}<g transform="translate(${dx} ${dy})">${shape(d, dark, blur(s))}</g>${more}</g>`;
  };

  const F = [500, 620]; // 炉の中心
  let b = rect(linear([[0, '#0b121d'], [0.5, '#1c2838'], [1, '#0d1019']]));
  // 煉瓦の壁
  for (let r = 0; r < 18; r++) for (let c = -1; c < 11; c++) {
    const x = c * 100 + (r % 2) * 50, y = r * 52, d = Math.hypot(x + 48 - F[0], y + 24 - F[1]), v = between(-0.06, 0.06);
    const t = Math.max(0, Math.min(1, 1 - (d - 380) / 260 + v));
    const mix = (p, q) => Math.round(p + (q - p) * t * 0.75);
    b += rect(`rgb(${mix(34, 176)},${mix(47, 70)},${mix(66, 34)})`, x + 3, y + 3, 94, 46, 'rx="5"');
  }
  b += rect(linear([[0, '#070b13', 0.9], [0.3, '#070b13', 0.35], [0.5, '#070b13', 0]]));
  // 炉口
  const mouth = (r) => `M${F[0] - r} 1000V${F[1]}A${r} ${r} 0 0 1 ${F[0] + r} ${F[1]}V1000Z`;
  b += shape(mouth(412), '#0b1019');
  for (let i = 0; i < 17; i++) { const a0 = Math.PI * (1 + i / 17) + 0.012, a1 = Math.PI * (1 + (i + 1) / 17) - 0.012, P = (a, r) => [F[0] + Math.cos(a) * r, F[1] + Math.sin(a) * r]; b += shape(poly([P(a0, 344), P(a0, 406), P((a0 + a1) / 2, 409), P(a1, 406), P(a1, 344)]), radial([[0, '#ffb04a'], [1, '#4a5568']], 0.5, 0.6, 0.9)); }
  for (const m of [1, -1]) for (let i = 0; i < 6; i++) b += rect(linear([[0, '#4a3a40'], [1, '#e8762a']], m > 0 ? 1 : 0, 0, m > 0 ? 0 : 1, 0), m > 0 ? F[0] + 346 : F[0] - 408, F[1] + 4 + i * 56, 62, 50);
  b += shape(mouth(338), radial([[0, '#fff8d0'], [0.22, '#ffd35a'], [0.48, '#ff8420'], [0.75, '#d5300e'], [1, '#5c0f0a']], 0.5, 0.5, 0.62));
  b += rays(500, 640, 40, 620, '#fff0a8', 0.3, Math.PI, Math.PI * 2);
  // 炉の中の炎
  for (const [c, h, w] of [['#e8480f', 330, 90], ['#ff9a26', 240, 70], ['#ffd85c', 150, 54]]) for (let i = 0; i < 9; i++) {
    const x = 196 + i * 76, hh = h * between(0.65, 1.1) * (0.75 + Math.abs(i - 4) * 0.08), l = (i % 2 ? 1 : -1) * between(5, 13);
    b += shape(strip(trace([[x, 910, w * 0.62], [x - l, 900 - hh * 0.32, w * 0.6], [x + l * 0.8, 900 - hh * 0.64, w * 0.3], [x + l * 0.1, 900 - hh * 0.85, w * 0.12], [x + l * 1.3, 900 - hh, 0.5]])), c, 'fill-opacity=".95"');
  }
  // 両脇の鎖
  for (const m of [1, -1]) for (let i = 0; i < 17; i++) {
    const x = 500 + m * (452 + Math.sin(i * 0.4) * 5), y = 226 + i * 42;
    b += i % 2 ? rect('#0a0e16', x - 6, y - 12, 12, 52, 'rx="6"') + rect('#c86a34', m > 0 ? x - 5 : x + 1, y - 8, 4, 44) : `<rect x="${x - 15}" y="${y - 8}" width="30" height="46" rx="14" fill="none" stroke="#0a0e16" stroke-width="13"/><rect x="${x - 15}" y="${y - 8}" width="30" height="46" rx="14" fill="none" stroke="#7288a4" stroke-width="5"/>`;
  }

  // 打点から走る稲妻
  const arc = (x, y) => `<path d="M500 640L${x} ${y}" stroke="#7fc8ff" stroke-width="44" stroke-opacity=".4" ${blur(20)}/>`;
  for (const [x, y] of [[-12, 236], [1012, 236], [150, 560], [850, 560]]) { b += arc(x, y); const g = bolt(500, 640, x, y, y < 400 ? 15 : 9, '#7cc0ff', 0); b += g + g.replace('#7cc0ff', '#ffffff').replace(/stroke-width="\d+"/, `stroke-width="${y < 400 ? 7 : 4}"`); }

  // 金床
  const ink = '#070a12';
  const anvil = 'M286 640H842Q856 640 856 654V700Q856 712 842 713L770 716C706 726 662 758 654 792C652 832 700 850 768 862Q780 866 780 878V912H220V878Q220 866 232 862C300 850 348 832 346 792C338 758 316 736 280 726C190 716 104 690 58 650Q54 640 70 640Q180 652 286 640Z';
  b += `<ellipse cx="500" cy="912" rx="350" ry="26" fill="#05070d" fill-opacity=".85" ${blur(8)}/>`;
  b += shape(anvil, ink, `stroke="${ink}" stroke-width="15" stroke-linejoin="round"`);
  b += volume(anvil, linear([[0, '#dfeaf5'], [0.12, '#8fa6bf'], [0.3, '#5a7089'], [0.62, '#33445a'], [1, '#52677f']]), '#101826', 0, 26, 18,
    shape('M58 640H856V660H58Z', linear([[0, '#a9bdd2'], [0.3, '#ffd98a'], [0.52, '#fffbe6'], [0.75, '#ffb55a'], [1, '#a9bdd2']], 0, 0, 1, 0)) +
    `<path d="M656 792C652 832 700 850 780 866M344 792C348 832 300 850 220 866" fill="none" stroke="#ff8a36" stroke-width="10" ${blur(3)}/><path d="M852 700Q856 712 770 716C706 726 662 758 654 792M346 792C338 758 316 736 280 726C190 716 104 690 58 650" fill="none" stroke="#ff7a2a" stroke-width="13" ${blur(4)}/>` +
    shape('M220 884H780V890H220Z', '#0c1320') + rect('#0c1320', 752, 640, 34, 9));
  // 金床に刻まれた盾の印
  b += shape('M500 762L536 774V806Q534 836 500 852Q466 836 464 806V774Z', '#141d2b', 'stroke="#8fa6bf" stroke-width="6"') + shape('M506 778L482 814H498L492 838L520 802H504Z', '#ffb648');

  // 籠手。上から打ちおろす拳
  const steel = (hot = '#ff8c3a') => linear([[0, '#0f1826'], [0.1, hot], [0.2, '#3a4c64'], [0.42, '#eef5fc'], [0.52, '#a8bcd2'], [0.72, '#3a4c64'], [0.9, '#182334'], [1, hot]], 0, 0, 1, 0);
  const plate = (d, fill, more = '') => shape(d, ink, `stroke="${ink}" stroke-width="13" stroke-linejoin="round"`) + volume(d, fill, 'none', 0, 0, 1, more);
  // 前腕の板
  for (let i = 0; i < 5; i++) { const y = -20 + i * 66, w = 96 + i * 7; b += plate(`M${500 - w} ${y}H${500 + w}L${500 + w + 6} ${y + 60}Q500 ${y + 104} ${500 - w - 6} ${y + 60}Z`, steel()); }
  b += rect(linear([[0, '#070b13', 0.95], [0.6, '#070b13', 0.55], [1, '#070b13', 0]]), 380, 0, 240, 330);
  // 手の甲の土台
  b += plate('M366 390Q352 480 356 570Q400 610 500 610Q600 610 644 570Q648 480 634 390Z', linear([[0, '#1d2a3c'], [1, '#3a2a2c']]));
  // 指
  for (let i = 0; i < 4; i++) {
    const x = 500 + (i - 1.5) * 72, w = 34, y = [628, 640, 640, 630][i];
    b += plate(`M${x - w + 3} 400H${x + w - 3}L${x + w} 556Q${x} 586 ${x - w} 556Z`, steel());
    b += plate(`M${x - w - 1} 552Q${x} 522 ${x + w + 1} 552L${x + w - 2} ${y - 30}Q${x + w - 6} ${y} ${x} ${y}Q${x - w + 6} ${y} ${x - w + 2} ${y - 30}Z`, steel(), rect(linear([[0, '#ffd98a', 0], [1, '#ffe6a0', 0.95]]), x - w - 4, y - 46, w * 2 + 8, 50));
    b += shape(`M${x - 13} 566L${x} 548L${x + 13} 566L${x} 600Z`, '#f4c65a', `stroke="${ink}" stroke-width="5"`);
  }
  // 親指: 指の上を斜めに押さえる
  const th = trace([[650, 392, 36], [660, 446, 38], [612, 486, 37], [540, 494, 34], [476, 486, 31], [450, 482, 22], [440, 480, 4]], 10);
  for (const [a, z] of [[0, 20], [17, 34], [31, 61]]) {
    const s = th.slice(a, z), d = strip(s);
    b += shape(d, ink, `stroke="${ink}" stroke-width="13" stroke-linejoin="round"`) + volume(d, linear([[0, '#ffffff'], [0.4, '#b4c6d8'], [1, '#e08a4a']]), '#2a3a50', 0, 46, 10) + `<path d="${spline(s.slice(1, -1).map(([x, y, w, tx, ty]) => [x + ty * w * 0.5, y - tx * w * 0.5]), false)}" fill="none" stroke="#fff" stroke-width="6" stroke-opacity=".85"/>`;
  }
  b += '<g transform="translate(0 -46)">';
  // 袖口: 上へひらく鐘形
  const cuff = 'M356 446Q500 486 644 446Q650 402 676 352Q690 322 700 300Q500 356 300 300Q310 322 324 352Q350 402 356 446Z';
  b += plate(cuff, steel(), `<path d="M400 330L424 458M600 330L576 458M500 340V474" stroke="#101a29" stroke-width="7" stroke-opacity=".8"/>`);
  b += shape('M296 292Q500 350 704 292L692 324Q500 380 308 324Z', linear([[0, '#7a3f12'], [0.4, '#fff0ac'], [0.55, '#f0b23c'], [1, '#8a4312']], 0, 0, 1, 0), `stroke="${ink}" stroke-width="7" stroke-linejoin="round"`);
  for (const u of [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82]) b += `<circle cx="${n(500 + u * 200)}" cy="${n(337 - u * u * 28)}" r="8" fill="#5a2c0c"/><circle cx="${n(498 + u * 200)}" cy="${n(335 - u * u * 28)}" r="4.5" fill="#fff6d0"/>`;
  b += shape('M352 436Q500 478 648 436L644 460Q500 502 356 460Z', linear([[0, '#7a3f12'], [0.4, '#fff0ac'], [0.55, '#f0b23c'], [1, '#8a4312']], 0, 0, 1, 0), `stroke="${ink}" stroke-width="6" stroke-linejoin="round"`);
  b += '</g>';

  // 衝撃の閃光と火花
  b += `<ellipse cx="500" cy="642" rx="300" ry="17" fill="#fff2b0" ${blur(9)}/><ellipse cx="500" cy="642" rx="190" ry="8" fill="#ffffff"/>`;
  b += glow(350, 640, 90, '#fff0a8', 0.9) + glow(650, 640, 90, '#fff0a8', 0.9);
  for (let i = 0; i < 120; i++) {
    const s = rnd() > 0.5 ? 1 : -1, a = between(-0.8, 0.32), r0 = between(190, 250), r1 = r0 + between(14, 70), R = between(0, 220), q = (r) => [500 + s * Math.cos(a) * (r + R), 636 + Math.sin(a) * (r + R) * 0.92 + ((r + R) / 460) ** 2 * 60];
    const [x0, y0] = q(r0), [x1, y1] = q(r1);
    b += `<path d="M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}" stroke="${['#fffbe0', '#ffd75e', '#ff9a2e'][i % 3]}" stroke-width="${n(between(2.5, 6))}" stroke-linecap="round"/>`;
  }
  b += rect(linear([[0, '#06080f', 0], [0.5, '#06080f', 0.95], [1, '#06080f']]), 0, 880, 1000, 120);
  return {
    body: b,
    logo: {
      font: 'dela-gothic-one', warp: 'fang', box: { x: 75, y: 46, w: 850, h: 126 },
      fill: [[0, '#ffffff'], [0.3, '#a9c0d8'], [0.46, '#3c5270'], [0.52, '#ffe2a0'], [0.72, '#ff7a24'], [1, '#c4220c']],
      outlines: [{ color: '#070a12', width: 30 }, { color: '#cfdbe8', width: 13 }, { color: '#070a12', width: 6 }],
      shadow: { color: '#020308', dx: 7, dy: 11, width: 28 },
    },
    title: { font: 'germania-one', x: 500, y: 962, size: 38, color: '#dbe6f2', outline: '#06080f' },
  };
};
