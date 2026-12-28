/** 下絵(SVG)を描くための小道具。座標系は 1000 x 1000。 */
import { mulberry, makeNoise } from './paint.mjs';

export function kit(seed) {
  const rnd = mulberry(seed);
  const noise = makeNoise(seed + 1);
  let uid = 0;
  const defs = [];
  const n = (v) => Math.round(v * 10) / 10;
  const between = (a, b) => a + rnd() * (b - a);
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';

  /** 縦(または角度つき)グラデーション。stops: [[位置0-1, 色, 不透明度?], ...] → fill に使う url */
  const linear = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => {
    const id = `g${seed}_${uid++}`;
    defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  };
  const radial = (stops, cx = 0.5, cy = 0.5, r = 0.5) => {
    const id = `r${seed}_${uid++}`;
    defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`);
    return `url(#${id})`;
  };
  const blur = (s) => {
    const id = `b${seed}_${uid++}`;
    defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`);
    return `filter="url(#${id})"`;
  };
  const rect = (fill, x = 0, y = 0, w = 1000, h = 1000, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  /** 光のにじみ */
  const glow = (cx, cy, r, color, a = 1) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${radial([[0, color, a], [0.35, color, a * 0.55], [1, color, 0]])}"/>`;
  /** ノイズの稜線で下端まで塗る。rough が大きいほど険しい */
  const ridge = (baseY, amp, rough, fill, { off = rnd() * 100, jag = 0, extra = '' } = {}) => {
    const pts = [[-10, 1010]];
    for (let x = -10; x <= 1010; x += 8) {
      let v = 0, a = 1, f = rough / 1000, tot = 0;
      for (let o = 0; o < 5; o++) { v += (1 - Math.abs(noise(x * f + off, o * 9.7) * 2 - 1)) * a; tot += a; a *= 0.48; f *= 2.1; }
      pts.push([x, baseY - (v / tot - 0.5) * 2 * amp - (jag ? rnd() * jag : 0)]);
    }
    pts.push([1010, 1010]);
    return shape(poly(pts), fill, extra);
  };
  /** 積雲のかたまり。上を明るく下を暗く塗り分ける */
  const cloud = (cx, cy, w, h, light, mid, dark, count = 16) => {
    let s = '';
    for (const [col, oy, k] of [[dark, h * 0.18, 1], [mid, 0, 0.88], [light, -h * 0.2, 0.62]]) {
      for (let i = 0; i < count; i++) {
        const t = rnd() * 2 - 1, r = h * k * between(0.25, 0.55) * (1 - Math.abs(t) * 0.55);
        s += `<ellipse cx="${n(cx + t * w * 0.5)}" cy="${n(cy + oy + between(-0.25, 0.2) * h * (1 - Math.abs(t)))}" rx="${n(r * 1.35)}" ry="${n(r)}" fill="${col}"/>`;
      }
    }
    return s;
  };
  /** 一点から広がる光条 */
  const rays = (cx, cy, count, len, color, a = 0.3, from = 0, to = Math.PI * 2) => {
    let s = '';
    const f = radial([[0, color, a], [1, color, 0]]);
    for (let i = 0; i < count; i++) {
      const t = from + ((i + between(0.1, 0.9)) / count) * (to - from), hw = between(0.012, 0.05);
      const id = [[cx, cy], [cx + Math.cos(t - hw) * len, cy + Math.sin(t - hw) * len], [cx + Math.cos(t + hw) * len, cy + Math.sin(t + hw) * len]];
      s += `<path d="${poly(id)}" fill="${color}" fill-opacity="${n(a * between(0.3, 1) * 100) / 100}"/>`;
    }
    return `<g>${s}</g>`.replaceAll('fill="undefined"', `fill="${f}"`);
  };
  const stars = (count, color = '#fff', yMax = 600, rMax = 2.4) => {
    let s = '';
    for (let i = 0; i < count; i++) s += `<circle cx="${n(rnd() * 1000)}" cy="${n(rnd() * yMax)}" r="${n(between(0.7, rMax))}" fill="${color}" fill-opacity="${n(between(0.4, 1))}"/>`;
    return s;
  };
  /** ギザギザの稲妻(枝つき) */
  const bolt = (x1, y1, x2, y2, width, color, branch = 3) => {
    const pts = [[x1, y1]];
    const L = Math.hypot(x2 - x1, y2 - y1), k = Math.max(4, Math.round(L / 45));
    for (let i = 1; i < k; i++) pts.push([x1 + ((x2 - x1) * i) / k + between(-1, 1) * L * 0.05, y1 + ((y2 - y1) * i) / k + between(-1, 1) * L * 0.035]);
    pts.push([x2, y2]);
    let s = `<path d="M${pts.map((p) => p.map(n).join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="miter"/>`;
    if (branch > 0 && L > 120) for (let i = 0; i < branch; i++) {
      const p = pts[1 + Math.floor(rnd() * (pts.length - 2))];
      const a = Math.atan2(y2 - y1, x2 - x1) + between(-0.9, 0.9), l = L * between(0.2, 0.45);
      s += bolt(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, width * 0.5, color, branch - 2);
    }
    return s;
  };
  /** 針葉樹 */
  const pine = (x, y, h, fill) => {
    const pts = [[x, y - h]], k = 9;
    for (let i = 1; i <= k; i++) { const w = (h * 0.24 * i) / k; pts.push([x + w * between(0.8, 1.15), y - h + (h * i) / k], [x + w * 0.45, y - h + (h * (i - 0.1)) / k]); }
    pts.push([x, y]);
    for (let i = k; i >= 1; i--) { const w = (h * 0.24 * i) / k; pts.push([x - w * 0.45, y - h + (h * (i - 0.1)) / k], [x - w * between(0.8, 1.15), y - h + (h * i) / k]); }
    return shape(poly(pts), fill);
  };
  /** 左右対称の形: 右半分の点列(中心 x=0)を渡すと全体のパスを返す */
  const mirror = (cx, half) => poly([...half.map(([x, y]) => [cx + x, y]), ...half.toReversed().map(([x, y]) => [cx - x, y])]);
  const svg = (body, w = 1000, h = 1000) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 1.2}" height="${h * 1.2}"><defs>${defs.join('')}</defs>${body}</svg>`;

  return { rnd, noise, between, n, poly, linear, radial, blur, rect, shape, glow, ridge, cloud, rays, stars, bolt, pine, mirror, svg };
}
