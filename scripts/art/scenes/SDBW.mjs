// アヴァンギャルドメタル / 真夜中の発明家: 鶏の足で歩く、大口をあけたサーカステント
export default (k) => {
  const { linear, radial, rect, glow, ridge, shape, poly, between, n, rnd, blur } = k;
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

  // 渦巻く空: 対数らせんの腕を隙間なく並べる
  const C = [500, 455];
  let b = rect('#0c3a40');
  const arms = ['#0f4a4e', '#1f8a80', '#0a2f3a', '#c79a1e', '#13605f', '#0a2632', '#2fae9c', '#0d3f46', '#8f2a62', '#0a2b36', '#1a7772', '#0c343e'];
  const arm = (a0, a1, fill, r0 = 12) => {
    const A = [], B = [];
    for (let t = 0; t <= 9.4; t += 0.12) {
      const r = r0 * Math.exp(t * 0.46), wob = 0.1 * Math.sin(t * 2.3 + a0);
      A.push([C[0] + Math.cos(a0 + t + wob) * r, C[1] + Math.sin(a0 + t + wob) * r]);
      B.push([C[0] + Math.cos(a1 + t + wob) * r, C[1] + Math.sin(a1 + t + wob) * r]);
    }
    return shape(poly([...A, ...B.toReversed()]), fill);
  };
  arms.forEach((c, i) => { b += arm((i / 12) * Math.PI * 2, ((i + 1.04) / 12) * Math.PI * 2, c); });
  for (let i = 0; i < 12; i++) { const a = ((i + 0.3) / 12) * Math.PI * 2; b += arm(a, a + 0.05, i % 3 ? '#7fe0c4' : '#ffd95a'); }
  b += glow(C[0], C[1], 430, '#ffe27a', 0.95);
  b += rect(radial([[0, '#06161e', 0], [0.62, '#06161e', 0], [1, '#06161e', 0.85]], 0.5, 0.48, 0.72));
  b += rect(linear([[0, '#06161e', 0.8], [1, '#06161e', 0]]), 0, 0, 1000, 280);

  // 遠景: 傾いた観覧車と見世物小屋
  const far = '#082630';
  b += `<g stroke="${far}" fill="none" stroke-width="9"><circle cx="150" cy="700" r="108"/><circle cx="150" cy="700" r="84" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + 0.2; return `<path stroke-width="5" d="M150 700L${n(150 + Math.cos(a) * 108)} ${n(700 + Math.sin(a) * 108)}"/>`; }).join('')}<path d="M150 700L96 880M150 700L204 880" stroke-width="13"/></g>`;
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + 0.2, x = 150 + Math.cos(a) * 108, y = 700 + Math.sin(a) * 108; b += `<circle cx="${n(x)}" cy="${n(y + 6)}" r="13" fill="${i % 2 ? '#f0418c' : '#e2b02a'}" stroke="${far}" stroke-width="5"/>`; }
  for (const [x, y, w, l] of [[860, 720, 74, 18], [945, 770, 56, -12], [772, 800, 40, 8]])
    b += shape(`M${x - w} ${y + 50}Q${x + l - 10} ${y + 18} ${x + l} ${y - 60}Q${x + l + 10} ${y + 18} ${x + w} ${y + 50}L${x + w - 12} 900H${x - w + 12}Z`, linear([[0, '#c23a7a'], [0.3, '#7a2460'], [0.7, '#3a1a4a'], [1, '#12222e']]), 'stroke="#1c0820" stroke-width="7"') + shape(`M${x + l} ${y - 60}Q${x + l - 4} ${y + 18} ${x - w * 0.34} ${y + 54}V900H${x + w * 0.3}V${y + 54}Q${x + l + 4} ${y + 18} ${x + l} ${y - 60}Z`, linear([[0, '#d9a42a'], [0.5, '#7a5a24'], [1, '#12222e']])) + shape(`M${x + l} ${y - 60}V${y - 96}L${x + l + 34} ${y - 82}L${x + l} ${y - 70}`, '#f0418c') + shape(`M${x - 15} ${y + 126}V${y + 92}Q${x} ${y + 68} ${x + 15} ${y + 92}V${y + 126}Z`, '#fff0a0', 'stroke="#1c0820" stroke-width="5"');
  b += ridge(868, 26, 5, linear([[0, '#1f8a80'], [0.25, '#0d454c'], [1, '#07212a']]));
  b += `<ellipse cx="500" cy="905" rx="270" ry="20" fill="#04141b" fill-opacity=".8" ${blur(8)}/>`;

  // 鶏の足。もも(羽毛)→ 細い脛 → 三本指と蹴爪
  const ink = '#1c0820';
  const leg = (thigh, shank, toes) => {
    let o = '';
    const sh = trace(shank), sd = strip(sh);
    for (const pass of [0, 1]) for (const t of toes) {
      const tr = trace(t), d = strip(tr), e = tr.at(-1), claw = `M${n(e[0] - e[4] * 10)} ${n(e[1] + e[3] * 10)}Q${n(e[0] + e[3] * 26)} ${n(e[1] + e[4] * 26 - 4)} ${n(e[0] + e[3] * 38)} ${n(e[1] + e[4] * 38 + 16)}Q${n(e[0] + e[3] * 12)} ${n(e[1] + e[4] * 12 + 12)} ${n(e[0] + e[4] * 10)} ${n(e[1] - e[3] * 10)}Z`;
      o += pass ? volume(d, '#ffd84e', '#b06a10', 3, 11, 5) + shape(claw, '#fff3d6') : shape(d, ink, `stroke="${ink}" stroke-width="13" stroke-linejoin="round"`) + shape(claw, ink, `stroke="${ink}" stroke-width="10" stroke-linejoin="round"`);
    }
    o += shape(sd, ink, `stroke="${ink}" stroke-width="13" stroke-linejoin="round"`) + volume(sd, '#ffd84e', '#a85f10', 13, 2, 6);
    for (let i = 5; i < sh.length - 3; i += 4) { const [x, y, w, tx, ty] = sh[i]; o += `<path d="M${n(x - ty * w)} ${n(y + tx * w)}Q${n(x + tx * 8)} ${n(y + ty * 8)} ${n(x + ty * w)} ${n(y - tx * w)}" fill="none" stroke="#8a4a0c" stroke-width="4"/>`; }
    // 羽毛: 先のとがった房を下から上へ重ねる
    const th = trace(thigh, 10);
    for (let i = th.length - 1; i >= 0; i -= 4) { const [x, y, w, tx, ty] = th[i]; for (const f of [-0.85, 0.85, -0.3, 0.3]) { const px = x - ty * w * f, py = y + tx * w * f, L = 50 + w * 0.4; o += shape(`M${n(px - w * 0.42)} ${n(py - 12)}Q${n(px - w * 0.4 + tx * L * 0.5)} ${n(py + L * 0.6)} ${n(px + f * 12 + tx * L * 0.5)} ${n(py + L)}Q${n(px + w * 0.46)} ${n(py + L * 0.5)} ${n(px + w * 0.42)} ${n(py - 12)}Z`, f < -0.4 ? '#ff9cc4' : f > 0.4 ? '#8a1a5a' : f < 0 ? '#f0418c' : '#c42a72', 'stroke="#5a0f42" stroke-width="4"'); } }
    return o;
  };
  b += leg([[605, 630, 54], [648, 672, 44], [682, 716, 24]], [[684, 716, 19], [672, 772, 15], [640, 824, 17]], [[[642, 822, 14], [600, 836, 12], [574, 868, 9]], [[642, 824, 14], [640, 864, 12], [626, 896, 9]], [[644, 822, 14], [684, 846, 12], [696, 880, 9]]]);
  b += leg([[398, 630, 56], [362, 684, 46], [338, 732, 25]], [[336, 732, 20], [356, 800, 16], [388, 870, 19]], [[[388, 868, 16], [330, 880, 13], [274, 902, 10]], [[390, 870, 16], [394, 896, 14], [398, 908, 11]], [[388, 868, 16], [448, 880, 13], [506, 902, 10]]]);

  // テントの壁と屋根。縞は円筒の丸みに沿って詰まる
  const eave = (u) => 450 + 34 * Math.sqrt(1 - u * u), foot = (u) => 640 + 34 * Math.sqrt(1 - u * u);
  const K = 11, us = Array.from({ length: K + 1 }, (_, i) => Math.sin((i / K - 0.5) * Math.PI));
  const wallD = `M292 452L268 640Q500 716 732 640L708 452Z`;
  b += shape(wallD, ink, `stroke="${ink}" stroke-width="16" stroke-linejoin="round"`);
  for (let i = 0; i < K; i++) { const [a, c] = [us[i], us[i + 1]]; b += shape(`M${n(500 + a * 208)} ${n(eave(a) - 20)}L${n(500 + a * 232)} ${n(foot(a))}L${n(500 + c * 232)} ${n(foot(c))}L${n(500 + c * 208)} ${n(eave(c) - 20)}Z`, i % 2 ? '#f3cf52' : '#ff3d92'); }
  b += shape(wallD, linear([[0, '#ffe9a8', 0.35], [0.22, '#fff', 0], [0.62, '#3a0a44', 0.12], [1, '#24062e', 0.8]], 0, 0, 1, 0)) + shape(wallD, linear([[0, '#24062e', 0.75], [0.3, '#24062e', 0]]));

  // 入口の大口
  const lipO = 'M500 520C560 496 640 508 662 566C676 622 620 700 500 704C380 700 324 622 338 566C360 508 440 496 500 520Z';
  const lipI = 'M500 548C556 528 618 534 632 572C640 616 590 672 500 676C410 672 360 616 368 572C382 534 444 528 500 548Z';
  b += shape(lipO, ink, `stroke="${ink}" stroke-width="12"`) + volume(lipO, '#ff5a78', '#8f0f3c', 0, 14, 9, `<path d="M390 536Q440 512 486 532M514 532Q560 512 610 536" fill="none" stroke="#ffd0d8" stroke-width="8" stroke-linecap="round" ${blur(2)}/>`);
  b += shape(lipI, radial([[0, '#5a0c3c'], [0.7, '#2a0626'], [1, '#12030f']]), `stroke="${ink}" stroke-width="7"`);
  // 奥で光る11人ぶんの目
  for (const [x, y] of [[432, 598], [468, 590], [504, 594], [540, 589], [574, 600], [448, 618], [486, 613], [522, 616], [558, 620], [420, 622], [586, 624]]) for (const e of [-6, 6]) b += `<circle cx="${x + e}" cy="${y}" r="4.6" fill="#fff27a"/>`;
  // 舌の絨毯
  const tongue = 'M436 662C450 632 550 632 564 662C570 706 566 760 556 800C548 838 512 846 500 822C488 846 452 838 444 800C434 760 430 706 436 662Z';
  b += shape(tongue, ink, `stroke="${ink}" stroke-width="12"`) + volume(tongue, linear([[0, '#a81c50'], [0.25, '#ff6f9c'], [1, '#ffa0b4']]), '#c22a62', 34, 0, 13, '<path d="M500 650Q504 740 500 822" fill="none" stroke="#9a1748" stroke-width="8"/>');
  // 牙
  const tooth = (x, y, w, h) => shape(`M${x - w} ${y}Q${x - w * 0.3} ${y + h * 0.6} ${x} ${y + h}Q${x + w * 0.5} ${y + h * 0.5} ${x + w} ${y}Z`, linear([[0, h > 0 ? '#d9b860' : '#fffbe6'], [1, h > 0 ? '#fffbe6' : '#d9b860']]), `stroke="${ink}" stroke-width="4"`);
  for (const m of [1, -1]) for (const [dx, y, w, h] of [[17, 541, 16, 38], [50, 534, 17, 56], [84, 535, 15, 40], [112, 546, 12, 32]]) b += tooth(500 + m * dx, y, w, h);
  for (const m of [1, -1]) for (const [dx, y, w, h] of [[82, 662, 14, -36], [110, 640, 12, -30]]) b += tooth(500 + m * dx, y, w, h);

  // 屋根
  const roof = (u, w = 240) => `Q${n(500 + u * w * 0.28)} ${n(404)} ${n(500 + u * w)} ${n(eave(u))}`;
  const roofD = `M500 316${roof(-1)}Q500 ${n(eave(0) + 34)} 740 ${n(eave(1))}Q${500 + 67} 404 500 316Z`;
  b += shape(roofD, ink, `stroke="${ink}" stroke-width="16" stroke-linejoin="round"`);
  for (let i = 0; i < K; i++) { const [a, c] = [us[i], us[i + 1]]; b += shape(`M500 316${roof(a)}L${n(500 + c * 240)} ${n(eave(c))}Q${n(500 + c * 240 * 0.28)} 404 500 316Z`, i % 2 ? '#ff3d92' : '#ffdb5e'); }
  b += shape(roofD, linear([[0, '#fff4c0', 0.45], [0.3, '#fff', 0], [0.62, '#3a0a44', 0.12], [1, '#24062e', 0.8]], 0, 0, 1, 0));
  // 軒の垂れ飾り
  for (let i = 0; i < K; i++) {
    const [a, c] = [us[i], us[i + 1]], x0 = 500 + a * 244, x1 = 500 + c * 244, y0 = eave(a) - 3, y1 = eave(c) - 3, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    b += shape(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}L${n(x1)} ${n(y1 + 14)}Q${n(mx)} ${n(my + 40)} ${n(x0)} ${n(y0 + 14)}Z`, i % 2 ? '#1a7f78' : '#3fd0b4', `stroke="${ink}" stroke-width="5" stroke-linejoin="round"`);
    if (x1 - x0 > 26) b += `<circle cx="${n(mx)}" cy="${n(my + 30)}" r="7" fill="#ffe27a" stroke="${ink}" stroke-width="3"/>`;
  }

  // 頂の目玉
  b += shape('M476 336Q470 318 480 300H520Q530 318 524 336Z', '#3fd0b4', `stroke="${ink}" stroke-width="7"`);
  const E = [500, 262];
  b += glow(E[0], E[1], 130, '#fff2a8', 0.8);
  b += `<circle cx="${E[0]}" cy="${E[1]}" r="59" fill="${ink}"/>` + `<circle cx="${E[0]}" cy="${E[1]}" r="52" fill="${radial([[0, '#ffffff'], [0.6, '#fdf3dc'], [0.88, '#e39aa0'], [1, '#8f3358']], 0.4, 0.36, 0.68)}"/>`;
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, r = 30, x = E[0] + Math.cos(a) * 50, y = E[1] + Math.sin(a) * 50; b += `<path d="M${n(x)} ${n(y)}Q${n(E[0] + Math.cos(a + 0.24) * 42)} ${n(E[1] + Math.sin(a + 0.24) * 42)} ${n(E[0] + Math.cos(a) * r)} ${n(E[1] + Math.sin(a) * r)}" fill="none" stroke="#d92f55" stroke-width="3.4"/>`; }
  b += `<circle cx="497" cy="266" r="29" fill="#0a3a3e"/><circle cx="497" cy="266" r="25" fill="${radial([[0, '#d8ff7a'], [0.5, '#2fc4a8'], [1, '#0c5c60']])}"/><ellipse cx="497" cy="266" rx="8" ry="19" fill="#14040f"/><circle cx="486" cy="252" r="7" fill="#fff"/>`;

  b += rect(linear([[0, '#04141b', 0], [0.55, '#04141b', 0.92], [1, '#04141b']]), 0, 890, 1000, 110);
  return {
    body: b,
    logo: {
      font: 'potta-one', warp: 'wave', box: { x: 60, y: 56, w: 880, h: 130 },
      fill: [[0, '#fff6a8'], [0.5, '#ffd02e'], [0.52, '#ff5a9c'], [1, '#ff9ec4']],
      outlines: [{ color: '#14040f', width: 28 }, { color: '#2fc4a8', width: 12 }, { color: '#14040f', width: 5 }],
      shadow: { color: '#04141b', dx: 8, dy: 10, width: 26 },
    },
    title: { font: 'caesar-dressing', x: 500, y: 964, size: 34, color: '#ffd95a', outline: '#04141b' },
  };
};
