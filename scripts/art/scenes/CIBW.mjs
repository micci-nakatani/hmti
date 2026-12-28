// デスメタル / 沈黙の解体屋: 地面そのものが巨大な頭骨の口。歯は墓石、喉の奥が赤く光る地下納骨堂の入口
import { sculpt } from '../sculpt.mjs';

// 頭骨と地面は立体(距離関数)として組み、光を当てた結果を <image> として下絵に貼る(CIHM と同じしくみ)。

export default async (k) => {
  const { linear, radial, rect, glow, shape, poly, blur, between, n, rnd, noise } = k;

  // ---- 立体の部品 ----
  const smin = (a, b, q) => { const h = Math.max(q - Math.abs(a - b), 0) / q; return Math.min(a, b) - h * h * q * 0.25; };
  const smax = (a, b, q) => -smin(-a, -b, q);
  const ell = (x, y, z, a, b, c) => (Math.hypot(x / a, y / b, z / c) - 1) * Math.min(a, b, c) * 0.95;
  const bx = (x, y, z, a, b, c, r) => Math.hypot(Math.max(Math.abs(x) - a + r, 0), Math.max(Math.abs(y) - b + r, 0), Math.max(Math.abs(z) - c + r, 0)) - r;
  const cap = (x, y, z, ax, ay, az, qx, qy, qz, r1, r2) => {
    const ux = qx - ax, uy = qy - ay, uz = qz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)));
    return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - r1 - (r2 - r1) * t;
  };
  const n3 = (x, y, z, f) => (noise(x * f + z * f * 0.63 + 40, y * f + 11) + noise(z * f + 70, y * f * 0.8 - x * f * 0.5 + 31)) * 0.5;

  // 墓石の歯: 角度 th の位置に立つ、先が丸い石板。dir=1 上向き(下の歯) / -1 下向き(上の歯)
  const slab = (x, y, z, [th, w, y0, h, R, z0, lean], dir) => {
    const px = Math.sin(th) * R, pz = z0 + Math.cos(th) * R * 0.85, c = Math.cos(th * 0.8), s = Math.sin(th * 0.8);
    let u = (x - px) * c - (z - pz) * s;
    const q = (x - px) * s + (z - pz) * c, v = (y - y0) * dir;
    u -= v * lean;
    const e = v > h - w ? Math.hypot(u, v - h + w) - w : Math.abs(u) - w;
    return Math.max(e, Math.abs(q) - 0.13, -v - (Math.abs(th) < 0.3 ? 0.06 : 0.7)) * 0.85;
  };
  const upper = [], lower = [];
  for (const m of [-1, 1]) [0.17, 0.5, 0.84, 1.2].forEach((t, i) => {
    upper.push([m * t, 0.29 - i * 0.012, 2.62 + i * 0.03, 0.9 - i * 0.07 + between(-0.06, 0.06), 1.74, 0.2, between(-0.04, 0.04)]);
    lower.push([m * (t + 0.2), 0.31, 0.1, 1.02 - i * 0.05 + between(-0.12, 0.1), 2.35, 0.55, between(-0.12, 0.12)]);
  });
  // 墓碑銘のように彫った横筋。0..1
  const carved = (x, y, z) => {
    for (const [list, dir] of [[upper, -1], [lower, 1]]) for (const t of list) {
      if (slab(x, y, z, t, dir) > 0.04) continue;
      const c = Math.cos(t[0] * 0.8), s = Math.sin(t[0] * 0.8), u = (x - Math.sin(t[0]) * t[4]) * c - (z - t[5] - Math.cos(t[0]) * t[4] * 0.85) * s, v = (y - t[2]) * dir;
      for (const [o, w] of [[0.24, 0.17], [0.38, 0.13], [0.52, 0.16]]) if (Math.abs(v - (t[3] - o)) < 0.028 && Math.abs(u - v * t[6]) < w) return 1;
    }
    return 0;
  };
  const teeth = (x, y, z) => {
    if (y > 3.2 || y < -0.8 || Math.abs(x) > 3.2) return 0.5 + Math.max(0, y - 3.2, Math.abs(x) - 3.2);
    let d = 9;
    for (const t of upper) d = Math.min(d, slab(x, y, z, t, -1));
    for (const t of lower) d = Math.min(d, slab(x, y, z, t, 1));
    return d + 0.03 * (n3(x, y, z, 6) - 0.5);
  };
  const ground = (x, y, z) => {
    const side = Math.max(0, Math.abs(x) - 2.3), h = 0.05 + (noise(x * 0.9 + 20, z * 0.9 + 20) - 0.5) * 0.5 + (noise(x * 3 + 5, z * 3) - 0.5) * 0.16 + Math.min(1.7, side * 0.62) * Math.max(0, 1 - Math.max(0, z - 0.2) * 0.36) - Math.max(0, side - 2.2) * 0.4 - Math.max(0, -z - 2) * 0.8;
    // 口の前の小道と、喉へ落ちる斜面
    return (y - h + Math.exp(-x * x * 2.2) * (0.16 + Math.max(0, 1.6 - z) * 0.5)) * 0.62;
  };
  const skull = (x, y, z) => {
    const s = Math.abs(x);
    let d = ell(x, y - 4.85, z + 0.7, 2.85, 1.95, 2.5);
    d = smin(d, ell(x, y - 5.0, z - 0.3, 2.1, 1.25, 1.6), 0.4);
    d = smin(d, bx(x, y - 3.1, z - 0.72, 1.86, 0.76, 1.16, 0.55), 0.45);
    d = smin(d, cap(s, y, z, 0.25, 4.42, 1.72, 2.25, 4.62, 0.95, 0.36, 0.42), 0.3);
    d = smin(d, cap(s, y, z, 1.25, 3.12, 1.62, 2.72, 3.55, 0.2, 0.42, 0.36), 0.25);
    d = smin(d, cap(s, y, z, 2.62, 3.5, -0.1, 2.75, 0.2, 0.3, 0.42, 0.5), 0.35);
    d = smax(d, -ell(s - 1.14, y - 3.92 - (s - 1.14) * 0.16, z - 2.0, 0.8, 0.62, 1.5), 0.12);
    d = smax(d, -ell(s - 0.2 - (3.1 - y) * 0.12, y - 3.2, z - 2.1, 0.23, 0.5, 0.9), 0.06);
    // 割れ目
    const c = Math.abs(n3(x, y, z, 0.9) - 0.5), c2 = Math.abs(x - 0.9 - (noise(y * 2.2, 5) - 0.5) * 1.1 - (y - 5) * 0.3);
    if (d < 0.3) d += 0.12 * (n3(x, y, z, 2.2) - 0.5) + 0.05 * (n3(x, y, z, 7) - 0.5) + (c < 0.012 ? (0.012 - c) * 5 : 0) + (y > 4.9 && c2 < 0.05 ? (0.05 - c2) * 1.8 : 0);
    return d;
  };
  const map = (x, y, z) => Math.min(smin(skull(x, y, z), ground(x, y, z), 0.5), teeth(x, y, z));
  const shade = ({ x, y, z, nx, ny, nz, dif, ao, rim }) => {
    const g = n3(x, y, z, 5), g2 = n3(x, y, z, 1.3), isTooth = teeth(x, y, z) < 0.03, sk = skull(x, y, z), gr = ground(x, y, z);
    let c;
    if (isTooth) {
      const v = Math.max(0, Math.min(1, (g2 - 0.45) * 3));
      c = [156, 152, 118].map((a, i) => (a + ([104, 116, 62][i] - a) * v) * (0.72 + g * 0.55) * (1 - 0.62 * carved(x, y, z)));
    } else {
      // 骨は高いところほど腐葉土と苔をかぶる
      const soil = Math.max(0, Math.min(1, sk > gr - 0.05 ? 1 : (ny * 0.95 + g2 * 1.5 - 1.12) * 2.6)), moss = Math.max(0, Math.min(1, (g2 * 1.5 + g * 0.8 - 1.2) * 2));
      c = [176, 146, 98].map((a, i) => { const e = [98, 62, 34][i] + ([96, 102, 36][i] - [98, 62, 34][i]) * moss; return (a + (e - a) * soil) * (0.62 + g * 0.72); });
    }
    // 喉の奥の赤い光
    const lx = -x, ly = 1.2 - y, lz = -0.6 - z, l = Math.hypot(lx, ly, lz), red = Math.max(0, (nx * lx + ny * ly + nz * lz) / l * 0.8 + 0.25) * (y < 3.1 ? 1 : 0) * Math.max(0, 1 - (Math.max(0, z - 1.7) * 0.32)) * 4.6 / (0.8 + l * l) * (0.35 + ao * 0.65);
    const socket = Math.max(0, 1 - Math.hypot((Math.abs(x) - 1.14) / 0.75, (y - 3.92) / 0.6)) * Math.max(0, 1.6 - z);
    const D = [1.45, 1.38, 0.95], A = [0.3, 0.34, 0.2], R = [190, 206, 96], E = [255, 52, 18];
    return c.map((a, i) => a * (dif * D[i] + (0.75 + 0.45 * ny) * A[i] * ao) + rim * R[i] * 0.55 * ao * Math.max(0, ny + 0.45) + red * E[i] * (0.45 + a / 330) + socket * [120, 16, 6][i]);
  };

  const taper = (pts, w0, w1) => {
    const c = [], L = pts.length, at = (i) => pts[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < 8; j++) { const [a, p, q, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = j / 8, f = (m) => 0.5 * (2 * p[m] + (q[m] - a[m]) * t + (2 * a[m] - 5 * p[m] + 4 * q[m] - d[m]) * t * t + (3 * p[m] - a[m] - 3 * q[m] + d[m]) * t ** 3); c.push([f(0), f(1)]); }
    c.push(pts.at(-1));
    const l = [], r = [];
    c.forEach(([x, y], i) => { const p = c[Math.max(0, i - 1)], q = c[Math.min(c.length - 1, i + 1)], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = (w0 + (w1 - w0) * (i / (c.length - 1))) * (0.85 + 0.3 * noise(i * 0.4, x * 0.01)); l.push([x - ((q[1] - p[1]) / m) * w, y + ((q[0] - p[0]) / m) * w]); r.push([x + ((q[1] - p[1]) / m) * w, y - ((q[0] - p[0]) / m) * w]); });
    return poly([...l, ...r.toReversed()]);
  };

  // ---- 空: 病んだ月と濁った雲 ----
  let b = rect(linear([[0, '#0f1408'], [0.22, '#343b14'], [0.45, '#8a8c2c'], [0.62, '#c3b84a'], [1, '#3a2a14']]));
  b += glow(500, 360, 520, '#dfe06a', 0.85) + `<circle cx="500" cy="352" r="236" fill="${radial([[0, '#f6f3a6'], [0.7, '#e3dc72'], [1, '#b9b444']])}"/>`;
  for (const [x, y, r] of [[330, 300, 30], [660, 280, 38], [690, 380, 22], [318, 390, 20]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8a23c" fill-opacity=".5" ${blur(4)}/>`;
  b += `<g ${blur(9)}>`;
  for (let i = 0; i < 64; i++) { const y = between(10, 520), x = i % 2 ? between(-40, 330) : between(670, 1040), w = between(70, 170); b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(w * 0.17)}" fill="${['#141a0a', '#2a3112', '#6d7024', '#a9a23a'][Math.floor(Math.min(3.9, Math.max(0, (y / 520) * 3 + between(-0.8, 1))))]}" fill-opacity=".62"/>`; }
  b += '</g>';
  // 奥の枯れ木と墓標
  const branch = (x, y, a, l, w, col, depth) => {
    const pts = [[x, y]]; let px = x, py = y, t = a;
    for (let i = 0; i < 4; i++) { t += between(-0.42, 0.42); px += Math.cos(t) * l / 4; py += Math.sin(t) * l / 4; pts.push([px, py]); }
    let s = shape(taper(pts, w, depth ? w * 0.5 : 1), col);
    if (depth) for (let i = 0; i < 3; i++) { const p = pts[2 + (i % 3)]; s += branch(p[0], p[1], t + (i - 1) * between(0.45, 0.85), l * between(0.55, 0.78), w * 0.5, col, depth - 1); }
    return s;
  };
  for (const [x, l, w] of [[206, 92, 9], [300, 60, 6], [806, 96, 9], [708, 60, 6]]) b += branch(x, 640, -Math.PI / 2, l * 2, w, '#4a4a1a', 2);
  b += `<g ${blur(14)}>` + [[120, 620], [880, 610], [260, 650], [740, 650]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="190" ry="34" fill="#c9c25a" fill-opacity=".55"/>`).join('') + '</g>';
  // 手前の幹: 左右からのしかかる
  b += branch(58, 700, -1.35, 330, 38, '#1c140a', 3) + branch(944, 700, -1.8, 330, 38, '#1c140a', 3);

  // 喉: 納骨堂の迫持が奥へ重なり、階段が赤い光へ下りる
  const arch = (w, top, col) => shape(`M${500 - w} 910V${top + w * 0.72}Q${500 - w} ${top + w * 0.1} 500 ${top}Q${500 + w} ${top + w * 0.1} ${500 + w} ${top + w * 0.72}V910Z`, col);
  b += rect('#0c0302', 260, 610, 480, 300);
  const arches = [[214, 634, '#3a0d07'], [190, 652, '#160504'], [180, 660, '#5e160b'], [156, 676, '#240705'], [146, 684, '#86210e'], [124, 700, '#380b06'], [115, 707, '#b43414'], [94, 722, '#54110a'], [86, 728, '#e0561f'], [68, 742, '#7a1c0c']];
  for (const [w, t, c] of arches) b += arch(w, t, linear([[0, c], [0.5, c], [1, '#1c0504']]));
  b += glow(500, 790, 170, '#ff4a1c', 0.55) + arch(60, 748, radial([[0, '#fff3b0'], [0.45, '#ffc04a'], [1, '#f0601c']], 0.5, 0.35, 0.6));
  for (let i = 0; i < 7; i++) { const w = 52 + i * 24, y = 800 + i * 13; b += rect(['#ffcf7a', '#ff9a48', '#f06a2a', '#c93c18', '#9c260f', '#74180b', '#4e0f08'][i], 500 - w, y, w * 2, 5) + rect('#240604', 500 - w, y + 5, w * 2, 8); }

  b += await sculpt({ map, shade, cam: [0, 2.7, 19], look: [0, 3.75, 0], zoom: 97, box: { x: 0, y: 200, w: 1000, h: 800 }, res: 0.6, light: [-0.55, 0.8, 0.42] });

  // ---- 頭骨をつかむ、ねじれた根 ----
  const root = (pts, w) => {
    const up = pts.map(([x, y]) => [x - w * 0.22, y - w * 0.36]);
    let s = shape(taper(pts.map(([x, y]) => [x + 5, y + 9]), w * 1.1, 3), '#0d0703', 'fill-opacity=".6"') + shape(taper(pts, w, 1.5), '#2c1a0c') + shape(taper(up, w * 0.5, 0.8), '#6a4a22') + shape(taper(up.map(([x, y]) => [x - w * 0.08, y - w * 0.22]), w * 0.16, 0.6), '#b8a84a');
    return s;
  };
  for (const m of [-1, 1]) {
    const X = (p) => p.map(([x, y]) => [500 + m * (x + (m > 0 ? 6 : 0)), y + (m > 0 ? 8 : 0)]);
    b += root(X([[560, 700], [480, 646], [400, 600], [330, 520], [292, 430], [236, 372], [166, 356], [120, 384], [84, 372]]), 22);
    b += root(X([[296, 440], [262, 440], [236, 470], [240, 520], [214, 560]]), 11) + root(X([[176, 356], [140, 330], [96, 330], [60, 306]]), 10);
    b += root(X([[560, 716], [500, 700], [430, 690], [372, 720], [322, 716], [286, 760], [262, 750]]), 20) + root(X([[372, 720], [350, 770], [366, 820], [340, 860]]), 11);
    b += root(X([[400, 600], [352, 610], [318, 590], [290, 620]]), 11);
    b += root(X([[560, 790], [510, 800], [440, 830], [380, 815], [320, 850], [270, 846]]), 17);
  }
  // 地を這う霧と舞う灰
  b += `<g ${blur(13)}>` + [[90, 880, 170], [910, 880, 170], [250, 915, 130], [750, 915, 130]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="20" fill="#a9a83c" fill-opacity=".34"/>`).join('') + '</g>';
  for (let i = 0; i < 46; i++) { const a = between(-1, 1); b += `<circle cx="${n(500 + a * 210)}" cy="${n(between(560, 860))}" r="${n(between(1.6, 3.4))}" fill="#ff9a48" fill-opacity="${n(between(0.5, 1))}"/>`; }
  b += rect(linear([[0, '#0b0703', 0], [0.5, '#0b0703', 0.86], [1, '#060301']]), 0, 890, 1000, 110);

  return {
    body: b,
    logo: {
      font: 'yuji-boku', warp: 'bow', box: { x: 80, y: 46, w: 840, h: 150 },
      fill: [[0, '#f3f0a0'], [0.4, '#b9bf3a'], [0.62, '#6f7a1c'], [1, '#d8d65a']],
      outlines: [{ color: '#120c04', width: 26 }, { color: '#5a2c12', width: 8 }],
      shadow: { color: '#0b0703', dx: 5, dy: 10, width: 28 },
    },
    title: { font: 'metal-mania', x: 500, y: 966, size: 38, color: '#dcd66a', outline: '#0b0703' },
  };
};
