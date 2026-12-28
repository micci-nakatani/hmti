// グラムメタル / 週末の主役: ネオンの大通りにそびえる口紅と、巻きつく毒蛇
export default (k) => {
  const { linear, radial, rect, glow, rays, shape, poly, between, n, rnd, blur, stars } = k;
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

  const H = 668; // 地平線
  let b = rect(linear([[0, '#190632'], [0.2, '#5a0f66'], [0.42, '#d61f7e'], [0.58, '#ff6a5e'], [0.67, '#ffc06a'], [1, '#2a0a3a']]));
  b += stars(80, '#ffe6f4', 260, 2.6);
  b += rays(480, 560, 30, 1100, '#ffd09a', 0.24, Math.PI, Math.PI * 2);
  b += glow(480, 560, 460, '#ffb45e', 0.9);
  b += `<circle cx="480" cy="540" r="236" fill="${linear([[0, '#fff4b0'], [0.5, '#ffb84a'], [1, '#ff4a6e']])}"/>`;
  // 横にたなびく夕雲
  for (let i = 0; i < 26; i++) { const y = between(270, 640), l = i % 3; b += `<ellipse cx="${n(rnd() * 1000)}" cy="${n(y)}" rx="${n(between(90, 230))}" ry="${n(between(4, 13))}" fill="${['#ff9a7a', '#a3186e', '#ffcf8a'][l]}" fill-opacity=".62"/>`; }

  // 大通りの両側に遠近をつけた街並み
  const neon = ['#25e6d8', '#ff3fa4', '#ffe15a'];
  const line = (d, c, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 3}" stroke-opacity=".5" stroke-linejoin="round" ${blur(7)}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w * 0.35}" stroke-linejoin="round"/>`;
  for (const m of [1, -1]) {
    // [外側x, 内側x, 屋根y(外側)] を奥から
    const X = (d) => 500 + m * d;
    [[150, 90, 610], [215, 145, 560], [300, 205, 590], [390, 285, 480], [520, 372, 520]].forEach(([o, i, top], q) => {
      const f = (d, y) => H + (y - H) * (d / o), base = (d) => H + d * 0.44; // 消失点(500,H)へ収束
      const d = poly([[X(i), f(i, top) + 0], [X(o), top], [X(o), base(o)], [X(i), base(i)]]);
      b += shape(d, linear([[0, ['#6a1a6e', '#4c1262', '#3a0c54', '#2c0a48', '#1c0636'][q]], [0.7, '#2a0a44'], [1, '#12042a']]), 'stroke="#12042a" stroke-width="3"');
      const rows = 3 + q, cols = 2 + (q > 1) + (q > 3);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (rnd() < 0.25) continue;
        const d0 = i + ((o - i) * (c + 0.25)) / cols, d1 = i + ((o - i) * (c + 0.72)) / cols, v0 = 0.1 + (r / rows) * 0.62, v1 = v0 + 0.32 / rows;
        const P = (dd, v) => [X(dd), f(dd, top) + (H - f(dd, top)) * v];
        b += shape(poly([P(d0, v0), P(d1, v0), P(d1, v1), P(d0, v1)]), ['#ffd36a', '#ff7ab8', '#6af0e4'][Math.floor(rnd() * 3)], 'fill-opacity=".9"');
      }
      b += line(`M${X(i)} ${n(f(i, top))}L${X(o)} ${top}`, neon[q % 3], 3 + q * 0.8);
      b += line(`M${X(i)} ${n(H + i * 0.1)}L${X(o)} ${n(H + o * 0.1)}`, neon[(q + 1) % 3], 3 + q * 0.8);
    });
  }
  // 看板: 星、稲妻、矢印(文字は入れない)
  const star = (cx, cy, r) => poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
  b += shape('M40 470H150V600H40Z', '#1c0636') + line('M40 470H150V600H40Z', neon[1], 6) + line(star(95, 536, 40), neon[2], 6);
  b += shape('M862 560H962V690H862Z', '#1c0636') + line('M862 560H962V690H862Z', neon[0], 6) + line('M922 574L888 630H910L898 676L940 616H916Z', neon[2], 6);

  // 濡れた路面
  b += shape(poly([[500, H - 4], [1000, H + 216], [1000, 1000], [0, 1000], [0, H + 216]]), linear([[0, '#ff8a6a'], [0.16, '#8a1a6a'], [0.45, '#3a0c4c'], [1, '#12042a']]));
  for (let i = 0; i < 46; i++) { const y = between(700, 900), hw = (y - H) * 2.1, x = 500 + between(-1, 1) * hw; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(between(18, 60))}" ry="${n(between(2.5, 5))}" fill="${x < 380 ? '#ff5fae' : x > 620 ? '#38e0d4' : '#ffc27a'}" fill-opacity=".6"/>`; }
  for (const m of [1, -1]) b += `<path d="M${500 + m * 12} ${H}L${500 + m * 460} 884" stroke="#ffe9c0" stroke-width="6" stroke-opacity=".85"/>`;
  // 椰子の並木
  const palm = (x, y, h, lean, c) => {
    const tx = x + lean, ty = y - h;
    let o = `<path d="M${x} ${y}Q${n(x + lean * 0.2)} ${n(y - h * 0.5)} ${tx} ${ty}" fill="none" stroke="${c}" stroke-width="${n(h * 0.05)}"/>`;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.02 + (i / 8) * 0.96) + (i % 2 ? 0.1 : 0), l = h * 0.44, ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.62 + l * 0.34, mx = tx + Math.cos(a) * l * 0.62, my = ty + Math.sin(a) * l * 0.85 - l * 0.08;
      o += shape(`M${tx} ${ty}Q${n(mx)} ${n(my)} ${n(ex)} ${n(ey)}Q${n(mx)} ${n(my + l * 0.26)} ${tx} ${n(ty + 5)}Z`, c);
    }
    return o;
  };
  for (const [x, y, h, l] of [[176, 812, 300, -22], [262, 772, 210, 14], [330, 744, 140, -6], [836, 812, 250, 16], [748, 772, 190, -10], [676, 744, 136, 6]]) b += palm(x, y, h, l, '#1a0532');

  // ---- 口紅 ----
  const cx = 440, ink = '#14021c';
  // 蛇: らせん → 首 → 頭。前半分だけ口紅の手前に描く
  const R = 172, S0 = -0.5 * Math.PI, S1 = 4.5 * Math.PI, helix = [];
  for (let i = 0; i <= 150; i++) { const s = S0 + ((S1 - S0) * i) / 150, u = i / 150; helix.push([cx + R * Math.sin(s), 850 - 330 * u + 30 * Math.cos(s), 17 + 25 * Math.min(1, u * 1.7), Math.cos(s)]); }
  const e = helix.at(-1);
  const tail = trace([[196, 760, 2], [172, 800, 7], [196, 842, 12], [helix[3][0] - 14, helix[3][1] + 4, 16], [helix[8][0], helix[8][1], helix[8][2]], [helix[11][0], helix[11][1], helix[11][2]]], 10);
  const neck = trace([[helix[136][0], helix[136][1], 42], [helix[142][0], helix[142][1], 42], [608, 526, 42], [634, 464, 41], [618, 400, 38], [630, 350, 36], [674, 328, 38]], 12);
  const runs = [];
  helix.forEach((p, i) => { const f = p[3] >= -0.02; if (!runs.length || runs.at(-1).front !== f) runs.push({ front: f, from: i }); runs.at(-1).to = i; });
  // 巻いた部分は、幅を垂直に取り、両端を丸く閉じる(筒を真横から見た形)
  const coil = (a, z, capA = true, capZ = true) => {
    const mid = helix.slice(a, z + 1).map(([x, y, w]) => [x, y, w, 1, 0]).toSorted((p, q) => p[0] - q[0]);
    const cap = (p, m) => [18, 36, 54, 70, 84].map((g) => { const t = (g * Math.PI) / 180; return [p[0] + m * 17 * Math.sin(t), p[1], p[2] * Math.cos(t), 1, 0]; });
    return [...(capA ? cap(mid[0], -1).toReversed() : []), ...mid, ...(capZ ? cap(mid.at(-1), 1) : [])];
  };
  const skin = (t, { front = true, phase = 0 } = {}) => {
    const d = strip(t);
    let o = shape(d, ink, `stroke="${ink}" stroke-width="14" stroke-linejoin="round"`);
    o += shape(d, front ? '#16b8b0' : '#0a5a6a') + shape(strip(t, 0.42, 1), front ? '#ffd9c0' : '#8a3a6a') + shape(strip(t, 0.72, 1), front ? '#ff6fae' : '#5a1450') + shape(strip(t, -1, -0.66), front ? '#0b6f80' : '#063a4a');
    for (let i = 3; i < t.length - 1; i += 3) { const [x, y, w, tx, ty] = t[i]; o += `<path d="M${n(x - ty * w * 0.44)} ${n(y + tx * w * 0.44)}L${n(x - ty * w + tx * 3)} ${n(y + tx * w + ty * 3)}" stroke="#a81a68" stroke-width="3.4"/>`; }
    for (let i = 4 - (phase % 4); i < t.length - 2; i += 7) {
      const [x, y, w, tx, ty] = t[i], c = [x + ty * w * 0.22, y - tx * w * 0.22], a = w * 0.62, q = w * 0.46;
      const dia = (z) => poly([[c[0] + tx * a * z, c[1] + ty * a * z], [c[0] - ty * q * z, c[1] + tx * q * z], [c[0] - tx * a * z, c[1] - ty * a * z], [c[0] + ty * q * z, c[1] - tx * q * z]]);
      o += shape(dia(1), front ? '#0a2a4a' : '#04202e') + (front ? shape(dia(0.5), '#ffe15a') : '');
    }
    if (front) o += `<path d="${spline(t.slice(1, -1).map(([x, y, w, tx, ty]) => [x + ty * w * 0.62, y - tx * w * 0.62]), false)}" fill="none" stroke="#c8fff4" stroke-width="5" stroke-opacity=".9"/>`;
    return o;
  };
  b += `<ellipse cx="${cx}" cy="908" rx="230" ry="20" fill="#0c0218" fill-opacity=".85" ${blur(8)}/>`;
  for (const r of runs) if (!r.front) b += skin(coil(r.from, r.to), { front: false });

  const metal = (a, c, d) => linear([[0, a], [0.1, c], [0.22, d], [0.34, '#fffdf0'], [0.42, d], [0.66, a], [0.86, c], [1, a]], 0, 0, 1, 0);
  const box = (hw, y0, y1, fill, r = 8) => rect(ink, cx - hw - 7, y0 - 7, hw * 2 + 14, y1 - y0 + 14, `rx="${r + 5}"`) + rect(fill, cx - hw, y0, hw * 2, y1 - y0, `rx="${r}"`);
  // 紅の本体。斜めに切った先端
  const L = cx - 88, Rr = cx + 88;
  const bullet = `M${L} 600V398C${L} 366 ${L + 20} 344 ${L + 44} 324L${Rr - 58} 262C${Rr - 28} 244 ${Rr} 252 ${Rr} 292V600Z`;
  b += shape(bullet, ink, `stroke="${ink}" stroke-width="16" stroke-linejoin="round"`);
  b += shape(bullet, linear([[0, '#7a0420'], [0.12, '#e0123c'], [0.28, '#ff5068'], [0.36, '#ff2a4c'], [0.62, '#b8062e'], [0.86, '#5c0220'], [1, '#e8305a']], 0, 0, 1, 0));
  const facet = `M${L + 5} 404C${L + 6} 370 ${L + 24} 350 ${L + 48} 330L${Rr - 56} 268C${Rr - 30} 252 ${Rr - 8} 258 ${Rr - 8} 290C${Rr - 10} 340 ${L + 90} 420 ${L + 34} 428C${L + 12} 430 ${L + 5} 422 ${L + 5} 404Z`;
  b += shape(facet, linear([[0, '#ffb0b8'], [0.45, '#ff4a66'], [1, '#d00f3a']], 1, 0, 0, 1));
  b += `<path d="M${L + 26} 452V590" stroke="#ffd0d8" stroke-width="13" stroke-linecap="round" stroke-opacity=".85"/>`;
  b += box(102, 590, 690, metal('#8a4a12', '#ffd35a', '#f2a52e')) + box(110, 676, 700, metal('#6a3408', '#ffe08a', '#d98a24'), 5);
  b += box(126, 704, 900, linear([[0, '#0a0214'], [0.1, '#ff3fa4'], [0.17, '#2a0a3a'], [0.3, '#f4dcff'], [0.36, '#5a2a6e'], [0.6, '#14041f'], [0.86, '#1a0a2e'], [0.95, '#25e6d8'], [1, '#0a0214']], 0, 0, 1, 0), 10);
  b += box(128, 872, 900, metal('#6a3408', '#ffe08a', '#d98a24'), 6);

  runs.filter((r) => r.front).forEach((r, i, a) => {
    const last = i === a.length - 1, body = coil(i ? r.from : 12, last ? 135 : r.to, i > 0, !last);
    b += skin([...(i ? [] : tail), ...body, ...(last ? neck : [])], { phase: i });
  });

  // ---- 頭(右向き、口をあけて威嚇) ----
  const G = [e[0] + 66, 328], sc = 1.2, rot = -0.2;
  const P = (x, y) => [G[0] + (x * Math.cos(rot) - y * Math.sin(rot)) * sc, G[1] + (x * Math.sin(rot) + y * Math.cos(rot)) * sc];
  const sp = (pts, c = true) => spline(pts.map(([x, y]) => P(x, y)), c);
  const upper = sp([[-34, -8], [-26, -40], [10, -62], [52, -66], [84, -58], [128, -52], [160, -36], [170, -14], [156, -4], [120, -6], [76, 4], [40, 22], [10, 34], [-20, 28]]);
  const lower = sp([[-28, 10], [10, 22], [42, 44], [84, 72], [122, 88], [140, 98], [130, 112], [92, 110], [46, 94], [4, 66], [-26, 38]]);
  const gape = sp([[14, 16], [60, 2], [120, -8], [150, -6], [128, 30], [126, 86], [84, 74], [40, 46]]);
  const st = `stroke="${ink}" stroke-width="14" stroke-linejoin="round"`;
  // 舌
  const tg = [P(60, 44), P(110, 44), P(150, 56), P(186, 48)], f1 = P(214, 30), f2 = P(218, 62);
  const tongue = `${spline(tg, false)}L${n(f1[0])} ${n(f1[1])}M${n(tg[3][0])} ${n(tg[3][1])}L${n(f2[0])} ${n(f2[1])}`;
  b += shape(lower, ink, st) + shape(gape, ink, st) + shape(upper, ink, st);
  b += shape(gape, radial([[0, '#ff4a86'], [0.6, '#b30f52'], [1, '#4a0530']]));
  b += `<path d="${tongue}" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="${tongue}" fill="none" stroke="#ff2a4c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += volume(lower, '#ffc4c0', '#c22a78', -4, 12, 8) + shape(sp([[-28, 10], [10, 22], [42, 44], [84, 72], [122, 88], [92, 88], [46, 68], [4, 46], [-24, 30]]), '#16b8b0');
  // 牙
  const fang = (x, y, w, h, l) => { const q = [P(x - w, y), P(x - w * 0.6 + l * 0.2, y + h * 0.6), P(x + l, y + h), P(x + w * 0.9 + l * 0.2, y + h * 0.5), P(x + w, y)].map((v) => v.map(n).join(' ')); return shape(`M${q[0]}Q${q[1]} ${q[2]}Q${q[3]} ${q[4]}Z`, '#fffbe8', `stroke="${ink}" stroke-width="4"`); };
  b += fang(112, -8, 9, 48, -12) + fang(138, -8, 10, 62, -14) + fang(112, 84, 6, -26, -4) + fang(128, 92, 6, -28, -4);
  b += volume(upper, linear([[0, '#5ff5e0'], [0.45, '#16b8b0'], [1, '#0b7f8c']]), '#0a4a62', -4, -26, 11, `<path d="${sp([[-16, -34], [14, -52], [52, -56], [86, -48], [126, -42], [152, -30]], false)}" fill="none" stroke="#e8fffa" stroke-width="7" ${blur(1.5)}/>`);
  b += shape(sp([[156, -4], [120, -6], [76, 4], [40, 22], [10, 34], [30, 16], [74, -8], [120, -18], [162, -16]]), '#ff8ac0');
  for (const [x, y, r] of [[-12, -18, 9], [6, -36, 9], [12, -6, 9], [30, -50, 7]]) { const p = P(x, y); b += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="#0a2a4a"/>`; }
  const nose = P(148, -26);
  b += `<circle cx="${n(nose[0])}" cy="${n(nose[1])}" r="5" fill="${ink}"/>`;
  // 目: 怒った眉の下に縦長の瞳
  const eye = P(70, -30);
  b += glow(eye[0], eye[1], 44, '#ffe15a', 0.8) + shape(sp([[46, -36], [66, -44], [96, -28], [80, -16], [58, -18]]), ink) + shape(sp([[52, -34], [68, -38], [90, -27], [78, -20], [60, -22]]), '#ffe94a');
  const e1 = P(73, -39), e2 = P(71, -20);
  b += `<path d="M${n(e1[0])} ${n(e1[1])}L${n(e2[0])} ${n(e2[1])}" stroke="${ink}" stroke-width="7"/>` + shape(sp([[34, -46], [62, -52], [104, -30], [100, -24], [64, -42], [40, -38]]), '#063a52');

  b += rect(linear([[0, '#0c0218', 0], [0.5, '#0c0218', 0.92], [1, '#0c0218']]), 0, 890, 1000, 110);
  // 星形のきらめき
  for (const [x, y, r] of [[L + 34, 372, 40], [cx - 80, 742, 30], [930, 430, 22], [96, 330, 24], [250, 262, 16]]) b += shape(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, '#fff', `stroke="#fff" stroke-width="3"`);
  return {
    body: b,
    logo: {
      font: 'rocknroll-one', join: 'round', warp: 'rise', box: { x: 90, y: 66, w: 820, h: 140 },
      fill: [[0, '#ffffff'], [0.35, '#8ff6ee'], [0.5, '#0f8f9c'], [0.54, '#ffd6ea'], [1, '#ff3f9c']],
      outlines: [{ color: '#190632', width: 24 }, { color: '#e0123c', width: 9 }],
      shadow: { color: '#0c0218', dx: 8, dy: 11, width: 26 },
    },
    title: { font: 'audiowide', x: 500, y: 960, size: 34, color: '#7ff4ea', outline: '#0c0218' },
  };
};
