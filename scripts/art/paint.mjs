/**
 * 下絵のラスタ画像を、筆致を重ねて「塗り直す」レンダラー。
 * 太い筆から細い筆へ順に、下絵との差が大きい場所だけを塗り重ねる
 * (Hertzmann 1998 の painterly rendering に、筆の毛筋と絵具の厚みを足したもの)。
 */
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeNoise(seed) {
  const rnd = mulberry(seed);
  const N = 256;
  const g = Float32Array.from({ length: N * N }, rnd);
  const at = (x, y) => g[(y & 255) * N + (x & 255)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function boxBlur(src, w, h, r) {
  // 3回の箱ぼかしでガウスを近似
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  const k = 1 / (2 * r + 1);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += a[(y * w + Math.min(w - 1, Math.max(0, i))) * 3 + c];
      for (let x = 0; x < w; x++) {
        b[(y * w + x) * 3 + c] = s * k;
        s += a[(y * w + Math.min(w - 1, x + r + 1)) * 3 + c] - a[(y * w + Math.max(0, x - r)) * 3 + c];
      }
    }
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += b[(Math.min(h - 1, Math.max(0, i)) * w + x) * 3 + c];
      for (let y = 0; y < h; y++) {
        a[(y * w + x) * 3 + c] = s * k;
        s += b[(Math.min(h - 1, y + r + 1) * w + x) * 3 + c] - b[(Math.max(0, y - r) * w + x) * 3 + c];
      }
    }
  }
  return a;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/**
 * @param {Uint8Array|Buffer} rgb  w*h*3
 * @param {{seed:number, layers?:{r:number,t:number}[], jitter?:number, relief?:number, flow?:(x:number,y:number)=>number|null}} opt
 *   flow は平坦な場所の筆の向き(ラジアン)。null を返すとノイズ任せ。
 */
export function paint(rgb, w, h, opt) {
  const rnd = mulberry(opt.seed);
  const noise = makeNoise(opt.seed + 7);
  const layers = opt.layers ?? [
    { r: 26, t: 0 }, { r: 12, t: 14 }, { r: 6, t: 15 }, { r: 3, t: 17 }, { r: 1.6, t: 24 },
  ];
  const jitter = opt.jitter ?? 13;
  const src = Float32Array.from(rgb);
  const canvas = new Float32Array(w * h * 3);
  const height = new Float32Array(w * h);
  const stamp = new Int32Array(w * h);
  let id = 0;

  for (let li = 0; li < layers.length; li++) {
    const { r, t } = layers[li];
    const ref = r > 2 ? boxBlur(src, w, h, Math.max(1, Math.round(r * 0.45))) : src;
    const lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) lum[i] = ref[i * 3] * 0.3 + ref[i * 3 + 1] * 0.59 + ref[i * 3 + 2] * 0.11;
    const step = Math.max(2, Math.round(r * (li === 0 ? 0.8 : 1)));
    const cells = [];
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      let best = -1, bx = x, by = y, sum = 0, n = 0;
      for (let yy = y; yy < Math.min(h, y + step); yy++) for (let xx = x; xx < Math.min(w, x + step); xx++) {
        const p = (yy * w + xx) * 3;
        const e = li === 0 ? 255 + rnd() : Math.hypot(canvas[p] - ref[p], canvas[p + 1] - ref[p + 1], canvas[p + 2] - ref[p + 2]);
        sum += e; n++;
        if (e > best) { best = e; bx = xx; by = yy; }
      }
      if (sum / n > t) cells.push([bx, by]);
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    for (const [sx, sy] of cells) stroke(sx, sy, r, ref, lum, li);
  }

  function stroke(sx, sy, r, ref, lum, li) {
    id++;
    const p0 = (sy * w + sx) * 3;
    const j = (rnd() - 0.5) * jitter * (li < 2 ? 1.5 : 0.9), jw = (rnd() - 0.5) * jitter * 0.6;
    const cr = ref[p0] + j + jw, cg = ref[p0 + 1] + j, cb = ref[p0 + 2] + j - jw;
    const pts = [[sx, sy]];
    let x = sx, y = sy, dx = 0, dy = 0;
    const maxLen = li === 0 ? 7 : li < 3 ? 9 : 7;
    for (let k = 0; k < maxLen; k++) {
      const xi = clamp(Math.round(x), 1, w - 2), yi = clamp(Math.round(y), 1, h - 2), q = yi * w + xi;
      if (k > 1) {
        const p = q * 3;
        const dRef = Math.abs(ref[p] - canvas[p]) + Math.abs(ref[p + 1] - canvas[p + 1]) + Math.abs(ref[p + 2] - canvas[p + 2]);
        const dCol = Math.abs(ref[p] - cr) + Math.abs(ref[p + 1] - cg) + Math.abs(ref[p + 2] - cb);
        if (li > 0 && dRef < dCol) break;
        if (li === 0 && dCol > 110) break;
      }
      const gx = lum[q + 1] - lum[q - 1], gy = lum[q + w] - lum[q - w];
      let nx, ny;
      if (gx * gx + gy * gy > 1.2) { nx = -gy; ny = gx; }
      else {
        const f = opt.flow?.(xi / w, yi / h);
        const a = f ?? noise(xi / 170, yi / 170) * Math.PI * 3;
        nx = Math.cos(a); ny = Math.sin(a);
      }
      if (k > 0 && nx * dx + ny * dy < 0) { nx = -nx; ny = -ny; }
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      if (k > 0) { nx = nx * 0.6 + dx * 0.4; ny = ny * 0.6 + dy * 0.4; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; }
      dx = nx; dy = ny;
      x += dx * r; y += dy * r;
      if (x < -r || y < -r || x > w + r || y > h + r) break;
      pts.push([x, y]);
    }
    if (pts.length < 2) pts.push([sx + r * 0.7, sy + r * 0.3]);
    const seed = rnd() * 1000, total = pts.length - 1;
    for (let s = 0; s < total; s++) {
      const [ax, ay] = pts[s], [bx, by] = pts[s + 1];
      const vx = bx - ax, vy = by - ay, vv = vx * vx + vy * vy || 1, vl = Math.sqrt(vv);
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + r));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + r));
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const i = yy * w + xx;
        if (stamp[i] === id) continue;
        const u = clamp(((xx - ax) * vx + (yy - ay) * vy) / vv, 0, 1);
        const ex = xx - (ax + vx * u), ey = yy - (ay + vy * u);
        const d = Math.hypot(ex, ey);
        if (d > r) continue;
        const side = (ex * -vy + ey * vx) / vl; // 筆の横方向の位置
        const along = (s + u) / total;
        const br = noise(side * 0.75 + seed, along * 2.2 + seed); // 毛筋
        const edge = clamp((r - d) / Math.max(1, r * 0.22), 0, 1);
        const dry = along > 0.7 ? clamp(1 - (along - 0.7) * 2.6 * (1 - br), 0, 1) : 1; // かすれ
        const al = edge * dry * (li === 0 ? 1 : 0.9);
        if (al < 0.04) continue;
        stamp[i] = id;
        const p = i * 3, sh = (br - 0.5) * (r > 4 ? 16 : 8);
        canvas[p] += (cr + sh - canvas[p]) * al;
        canvas[p + 1] += (cg + sh - canvas[p + 1]) * al;
        canvas[p + 2] += (cb + sh - canvas[p + 2]) * al;
        const thick = (0.35 + br * 0.9) * Math.min(1, 0.45 + r / 14) * (d > r * 0.72 ? 1.25 : 1);
        height[i] += (thick - height[i]) * al;
      }
    }
  }

  // 絵具の盛り上がりに左上から光を当てる
  const relief = opt.relief ?? 26;
  const out = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const hx = height[y * w + Math.min(w - 1, x + 1)] - height[y * w + Math.max(0, x - 1)];
    const hy = height[Math.min(h - 1, y + 1) * w + x] - height[Math.max(0, y - 1) * w + x];
    const weave = (((x + (y >> 1)) & 3) === 0 ? 1.5 : 0) + (((y + (x >> 1)) & 3) === 0 ? 1.5 : 0) - 0.75; // 画布
    const L = clamp(-(hx + hy) * relief, -30, 34) + weave;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = clamp(canvas[i * 3 + c] + L, 0, 255);
  }
  return out;
}
