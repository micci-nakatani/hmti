import sharp from 'sharp';

/**
 * 立体(距離関数)に光を当てて <image> にする。岩や骨のように、面の陰影が要る主役に使う。
 * map(x,y,z) は表面までの距離、shade(...) は [r,g,b] を返す。箱 box は下絵の座標(0..1000)。
 */
export async function sculpt({ map, shade, cam, look, zoom, box, res = 0.7, light }) {
  const W = Math.round(box.w * res), H = Math.round(box.h * res), out = Buffer.alloc(W * H * 4);
  const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(look.map((c, i) => c - cam[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), L = norm(light);
  const dist = Math.hypot(...look.map((c, i) => c - cam[i]));
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const sx = (box.x + px / res - 500) / zoom / dist, sy = (500 - box.y - py / res) / zoom / dist;
    const dx0 = f[0] + r[0] * sx + u[0] * sy, dy0 = f[1] + r[1] * sx + u[1] * sy, dz0 = f[2] + r[2] * sx + u[2] * sy, m = Math.hypot(dx0, dy0, dz0);
    const dx = dx0 / m, dy = dy0 / m, dz = dz0 / m;
    let t = dist - 7, hit = false, x = 0, y = 0, z = 0;
    for (let i = 0; i < 90 && t < dist + 7; i++) {
      x = cam[0] + dx * t; y = cam[1] + dy * t; z = cam[2] + dz * t;
      const d = map(x, y, z);
      if (d < 0.012) { hit = true; break; }
      t += d * 0.8;
    }
    if (!hit) continue;
    const e = 0.02, a = map(x + e, y - e, z - e), b = map(x - e, y - e, z + e), c = map(x - e, y + e, z - e), d = map(x + e, y + e, z + e);
    let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let sh = 1;
    for (let s = 0.12, i = 0; i < 18 && s < 6; i++) { const h = map(x + nx * 0.05 + L[0] * s, y + ny * 0.05 + L[1] * s, z + nz * 0.05 + L[2] * s); sh = Math.min(sh, 7 * h / s); if (sh < 0.02) break; s += Math.max(0.1, h); }
    let ao = 0;
    for (let i = 1; i <= 4; i++) ao += (i * 0.16 - map(x + nx * i * 0.16, y + ny * i * 0.16, z + nz * i * 0.16)) / 2 ** i;
    const col = shade({ x, y, z, nx, ny, nz, dif: Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) * Math.max(0, sh), ao: Math.max(0, 1 - ao * 1.5), rim: (1 + nx * dx + ny * dy + nz * dz) ** 3 });
    const o = (py * W + px) * 4;
    for (let i = 0; i < 3; i++) out[o + i] = Math.max(0, Math.min(255, col[i]));
    out[o + 3] = 255;
  }
  const png = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  return `<image x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" preserveAspectRatio="none" href="data:image/png;base64,${png.toString('base64')}"/>`;
}
