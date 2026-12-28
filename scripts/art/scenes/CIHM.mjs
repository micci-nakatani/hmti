// ドゥームメタル / 動かざる守護者: 霧の谷に膝をつき、背中の巨大な鐘を支えつづける石の巨人
import { sculpt } from '../sculpt.mjs';

// 巨人は立体(距離関数)として組み、光を当てた結果を <image> として下絵に貼る。

export default async (k) => {
  const { linear, radial, rect, glow, shape, poly, blur, between, n, rnd, noise, ridge } = k;

  // ---- 立体の部品 ----
  const smin = (a, b, q) => { const h = Math.max(q - Math.abs(a - b), 0) / q; return Math.min(a, b) - h * h * q * 0.25; };
  const ell = (x, y, z, a, b, c) => { const q = Math.hypot(x / a, y / b, z / c); return (q - 1) * Math.min(a, b, c) * 0.95; };
  const bx = (x, y, z, a, b, c, r) => { const u = Math.max(Math.abs(x) - a + r, 0), v = Math.max(Math.abs(y) - b + r, 0), w = Math.max(Math.abs(z) - c + r, 0); return Math.hypot(u, v, w) - r; };
  const cap = (x, y, z, ax, ay, az, bx_, by, bz, r1, r2) => {
    const ux = bx_ - ax, uy = by - ay, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)));
    return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - r1 - (r2 - r1) * t;
  };
  const n3 = (x, y, z, f) => (noise(x * f + z * f * 0.63 + 40, y * f + 11) + noise(z * f + 70, y * f * 0.8 - x * f * 0.5 + 31)) * 0.5;
  const TILT = -0.1, ct = Math.cos(TILT), st = Math.sin(TILT);
  const bellAt = (x, y, z) => { const u = x, v = y - 3.55; return [u * ct + v * st, v * ct - u * st, z + 0.95]; };
  const bell = (x, y, z) => {
    const [u, v, w] = bellAt(x, y, z), t = v / 2.75, q = Math.hypot(u, w);
    const tc = Math.max(0, Math.min(1, t));
    let r = 1.32 + 1.36 * Math.exp(-tc * 5.2) + 0.12 * Math.cos(tc * 3);
    if (tc > 0.74) r *= Math.sqrt(Math.max(0, 1 - ((tc - 0.74) / 0.27) ** 2));
    if (Math.abs(tc - 0.05) < 0.022 || Math.abs(tc - 0.25) < 0.014 || Math.abs(tc - 0.31) < 0.014 || Math.abs(tc - 0.7) < 0.018) r += 0.075;
    const side = (q - r) * 0.62, body = Math.max(side, -v, v - 2.8);
    // 吊り手
    const loop = Math.hypot(Math.hypot(u, v - 2.86) - 0.36, w) - 0.13;
    return Math.min(body, loop);
  };
  // 折り目のある三角波を重ねて、割れた岩の平らな面をつくる
  const tri = (v) => Math.abs(v - Math.floor(v) - 0.5) * 2;
  const chip = (x, y, z, f) => {
    const q = noise(x * 1.3 + 9, y * 1.3 + z) * 0.9;
    return tri((x * 0.8 + y * 0.55 + z * 0.2) * f + q) + tri((y * 0.85 - x * 0.45 + z * 0.35) * f * 1.13 + q) + tri((z * 0.8 + x * 0.3 - y * 0.5) * f * 0.94 - q) - 1.5;
  };
  const giant = (x, y, z) => {
    const s = Math.abs(x), m = x < 0 ? -1 : 1;
    let d = ell(x, y - 2.15, z - 0.1, 1.8, 1.1, 1.05);
    d = smin(d, ell(x, y - 3.0, z + 0.15, 1.6, 0.62, 0.85), 0.2);
    d = smin(d, ell(s - 0.72, y - 2.3, z - 0.75, 0.82, 0.56, 0.5), 0.1);
    d = smin(d, ell(x, y - 1.2, z - 0.1, 1.15, 0.9, 0.85), 0.2);
    d = smin(d, ell(s - 1.78, y - 2.88, z - 0.25, 0.86, 0.78, 0.82), 0.1);
    // 腕: 肘を外へ張り、鐘の縁をつかむ
    d = smin(d, cap(s, y, z, 1.95, 2.8, 0.35, 2.98, 2.18, 0.85, 0.6, 0.5), 0.08);
    d = smin(d, cap(s, y, z, 2.98, 2.2, 0.85, 2.6, 3.2 + m * 0.24, 0.55, 0.56, 0.4), 0.06);
    d = smin(d, bx(s - 2.56, y - 3.45 - m * 0.25, z - 0.5, 0.42, 0.32, 0.3, 0.1), 0.06);
    for (let i = 0; i < 4; i++) d = Math.min(d, cap(s, y, z, 2.25 + i * 0.21, 3.68 + m * 0.25, 0.6, 2.16 + i * 0.2, 4.0 + m * 0.25, 0.3, 0.115, 0.1));
    // 脚: 画面右は膝を立て、左は膝をつく
    if (x > -0.4) {
      d = smin(d, cap(x, y, z, 0.6, 1.0, 0.3, 1.55, 1.7, 1.9, 0.76, 0.62), 0.12);
      d = smin(d, cap(x, y, z, 1.55, 1.62, 1.95, 1.72, 0.4, 1.6, 0.6, 0.48), 0.06);
      d = smin(d, bx(x - 1.76, y - 0.16, z - 2.05, 0.52, 0.3, 0.82, 0.14), 0.08);
    }
    if (x < 0.4) {
      d = smin(d, cap(x, y, z, -0.6, 1.0, 0.3, -1.65, 0.62, 1.7, 0.8, 0.68), 0.12);
      d = smin(d, cap(x, y, z, -1.65, 0.55, 1.6, -2.3, 0.35, -0.9, 0.62, 0.48), 0.08);
    }
    return d > 0.35 ? d - 0.1 : d + 0.07 * chip(x, y, z, 1.25) + 0.03 * chip(z + 3, x, y, 2.9) + 0.06 * (n3(x, y, z, 6) - 0.5);
  };
  const HA = 0.5, hc = Math.cos(HA), hs = Math.sin(HA);
  const head = (x0, y, z) => {
    // うつむいた頭
    const q = 0.86, x = x0 / q, v = (y - 2.82) / q, w = (z - 1.5) / q, Y = v * hc + w * hs, Z = w * hc - v * hs, s = Math.abs(x);
    let d = ell(x, Y - 0.22, Z + 0.06, 0.66, 0.72, 0.7);
    d = smin(d, bx(x, Y + 0.42, Z - 0.16, 0.46 + Y * 0.1, 0.42, 0.48, 0.16), 0.12);
    d = Math.max(d, -ell(s - 0.27, Y + 0.0, Z - 0.66, 0.2, 0.15, 0.3));
    d = smin(d, bx(x, Y - 0.17 - s * 0.16, Z - 0.56, 0.58, 0.12, 0.2, 0.05), 0.04);
    d = smin(d, bx(x, Y + 0.14, Z - 0.66, 0.11 - Y * 0.1, 0.27, 0.17, 0.04), 0.04);
    d = Math.max(d, -bx(x, Y + 0.56, Z - 0.68, 0.28, 0.035, 0.2, 0.01));
    return (d + 0.035 * chip(x, y, z, 1.9) + 0.04 * (n3(x, y, z, 6) - 0.5)) * q;
  };
  const map = (x, y, z) => Math.min(bell(x, y, z), giant(x, y, z), z > 0 ? head(x, y, z) : 9);
  const shade = ({ x, y, z, nx, ny, nz, dif, ao, rim }) => {
    const isBell = bell(x, y, z) < 0.03, g = n3(x, y, z, 4), g2 = n3(x, y, z, 1.4);
    let c;
    if (isBell) {
      const [u, v, w] = bellAt(x, y, z), run = noise(Math.atan2(w, u) * 9 + 60, v * 0.7);
      c = [104, 88, 58].map((a, i) => a + ([84, 104, 84][i] - a) * Math.max(0, Math.min(1, (run - 0.3) * 1.7)));
    } else {
      const moss = Math.max(0, Math.min(1, (ny * 0.8 + g2 * 1.9 - 1.18) * 2.4));
      c = [128, 126, 112].map((a, i) => (a + ([72, 80, 44][i] - a) * moss) * (0.72 + g * 0.6));
    }
    const amb = (0.2 + 0.16 * ny) * ao, back = rim * (0.55 + 0.45 * Math.max(0, ny + 0.3)) * ao;
    // 足元の村からの、ごく弱い照り返し
    const warm = Math.max(0, 0.45 * nz - 0.55 * ny + 0.2) * Math.exp(-y * 0.85) * ao * 0.9;
    const spec = isBell ? dif ** 10 * 60 : 0, fog = Math.max(0, 1 - y / 0.9) * 0.3;
    const L = [1.5, 1.52, 1.3], A = [1.25, 1.45, 1.2], R = [188, 202, 168], F = [92, 104, 84], V = [255, 150, 60];
    return c.map((a, i) => { const q = a * (dif * L[i] + amb * A[i]) + back * R[i] * 0.8 + spec + warm * V[i] * 0.55; return q * (1 - fog) + F[i] * fog; });
  };

  // ---- 背景 ----
  let b = rect(linear([[0, '#20261d'], [0.22, '#4d5744'], [0.5, '#98a083'], [0.7, '#7c8566'], [1, '#2a2c1e']]));
  b += `<g ${blur(10)}>`;
  for (let i = 0; i < 70; i++) { const y = between(-20, 420), x = rnd() * 1040 - 20, w = between(90, 210), t = y / 420; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w)}" ry="${n(w * 0.2)}" fill="${['#161b15', '#39422f', '#707a5e', '#aab28f'][Math.floor(Math.min(3.9, Math.max(0, t * 3.2 + between(-0.9, 0.9))))]}" fill-opacity=".6"/>`; }
  b += '</g>' + glow(430, 400, 480, '#e3e6c4', 0.85);
  // 谷の両壁。奥ほど霧に溶ける
  const wall = (m, x0, top, c1, c2, amp) => {
    const p = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([500 + m * (510 - t * x0), top + t ** 1.35 * (860 - top) + (noise(t * 9 + x0, m + 3) - 0.5) * amp + (noise(t * 30, x0) - 0.5) * amp * 0.4]); }
    let s = shape(poly([[500 + m * 510, 1010], ...p, [500 + m * (510 - x0), 1010]]), linear([[0, c1], [0.75, c2], [1, c2]]));
    for (let i = 2; i < 38; i += 2) { const [x, y] = p[i], l = between(60, 170); s += shape(poly([[x, y + 4], [x + m * between(4, 14), y + l * 0.5], [x + m * between(10, 34), y + l], [x + m * 16, y + l * 0.4]]), rnd() < 0.5 ? '#c3c9a4' : '#20261a', 'fill-opacity=".22"'); }
    return s;
  };
  const fog = (y, h, a, c = '#c3caa8') => `<g ${blur(18)}>` + Array.from({ length: 9 }, (_, i) => `<ellipse cx="${n(i * 125 + between(-40, 40))}" cy="${n(y + between(-h, h) * 0.4)}" rx="${n(between(110, 190))}" ry="${n(h * between(0.6, 1))}" fill="${c}" fill-opacity="${a}"/>`).join('') + '</g>';
  b += wall(-1, 400, 330, '#929b7b', '#a3ab88', 90) + wall(1, 420, 300, '#8a9373', '#a3ab88', 90) + fog(700, 60, 0.5);
  b += wall(-1, 300, 400, '#5d6749', '#7f8868', 120) + wall(1, 290, 430, '#556044', '#7f8868', 120) + fog(790, 46, 0.5);
  b += wall(-1, 200, 520, '#38412c', '#4d573c', 110) + wall(1, 190, 500, '#333c28', '#4d573c', 110);
  for (const [x, y, w] of [[170, 300, 15], [214, 274, 11], [132, 338, 9], [856, 330, 13], [812, 296, 9], [250, 330, 8]]) b += `<path d="M${x - w} ${y - w * 0.4}Q${x - w * 0.4} ${y - w * 0.7} ${x} ${y}Q${x + w * 0.5} ${y - w * 0.8} ${x + w} ${y - w * 0.3}" fill="none" stroke="#161b15" stroke-width="4"/>`;
  b += `<g ${blur(12)}><ellipse cx="500" cy="892" rx="330" ry="30" fill="#12150d" fill-opacity=".8"/></g>`;

  b += await sculpt({ map, shade, cam: [0, 1.3, 19], look: [0, 4.0, 0], zoom: 97, box: { x: 120, y: 200, w: 760, h: 730 }, light: [-0.66, 0.72, 0.36] });

  // ---- 手前: 丘と村 ----
  b += fog(892, 16, 0.22, '#b3ba96');
  const hill = [];
  for (let x = -10; x <= 1010; x += 14) hill.push([x, 906 - Math.max(0, Math.abs(x - 500) - 150) ** 1.4 * 0.0125 + (noise(x / 70, 4) - 0.5) * 26]);
  const hy = (x) => hill[Math.max(0, Math.min(hill.length - 1, Math.round((x + 10) / 14)))][1];
  b += shape(poly([...hill, [1010, 1010], [-10, 1010]]), linear([[0, '#333a22'], [0.35, '#191c11'], [1, '#080a06']]));
  const house = (x, s, dy = 0) => {
    const y = hy(x) + 5 + dy, w = 24 * s, h = 17 * s, r = 17 * s;
    let q = glow(x, y - h * 0.4, 40 * s, '#ff9a3a', 0.42) + shape(poly([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]]), '#15140d');
    q += shape(poly([[x - w * 0.64, y - h + 2], [x - w * 0.3, y - h - r], [x + w * 0.34, y - h - r], [x + w * 0.64, y - h + 2]]), linear([[0, '#4a4a30'], [1, '#1b1b11']]));
    q += rect('#ffb84a', x - w * 0.3, y - h * 0.74, 6.5 * s, 8 * s) + (rnd() < 0.75 ? rect('#ff9a30', x + w * 0.1, y - h * 0.74, 6.5 * s, 8 * s) : '');
    return q;
  };
  const church = (x) => { const y = hy(x) + 6; return glow(x, y - 30, 70, '#ff9a3a', 0.4) + shape(poly([[x - 11, y], [x - 11, y - 58], [x, y - 104], [x + 11, y - 58], [x + 11, y]]), '#14130c') + shape(poly([[x + 8, y], [x + 8, y - 30], [x + 16, y - 44], [x + 52, y - 44], [x + 58, y - 28], [x + 58, y]]), '#1b1a10') + rect('#ffc45a', x - 4.5, y - 52, 9, 15) + [20, 34, 46].map((d) => rect('#ffae40', x + d, y - 24, 6, 13)).join(''); };
  // 村は左右の斜面に寄り集まる。奥の列 → 教会 → 手前の列
  const row = (list) => list.map(([x, s, dy]) => house(x, s, dy)).join('');
  b += row([[38, 0.9, -2], [70, 1.0, 0], [128, 0.85, -2], [160, 1.0, 0], [276, 0.9, 0], [776, 0.85, 0], [812, 1.0, 0], [886, 0.9, -2], [918, 1.05, 0], [966, 0.9, 0]]);
  b += church(204) + row([[24, 1.35, 26], [92, 1.45, 24], [142, 1.2, 28], [300, 1.1, 14], [342, 0.95, 10], [708, 0.95, 10], [748, 1.25, 20], [842, 1.45, 26], [900, 1.2, 30], [950, 1.5, 28]]);
  b += rect(linear([[0, '#080a06', 0], [0.55, '#080a06', 0.8], [1, '#040503']]), 0, 905, 1000, 95);

  return {
    body: b,
    logo: {
      font: 'zen-antique', warp: 'bulge', box: { x: 70, y: 52, w: 860, h: 130 },
      fill: [[0, '#dfe0c6'], [0.35, '#a9ab8c'], [0.55, '#7c7f62'], [0.75, '#5a5a3c'], [1, '#8d8a5c']],
      outlines: [{ color: '#12150d', width: 26 }, { color: '#5e6b34', width: 7 }],
      shadow: { color: '#0c0f08', dx: 6, dy: 12, width: 26 },
    },
    title: { font: 'germania-one', x: 500, y: 968, size: 36, color: '#dcdcbc', outline: '#080a06' },
  };
};
