// トップページの見開き絵: レコード盤の月が、アンプの神殿と観衆の上に昇る
export default (k) => {
  const { linear, radial, glow, rays, cloud, bolt, shape, poly, between, n, rnd, noise } = k;
  const W = 1600, cx = 800, cy = 430;
  const full = (fill) => `<rect width="${W}" height="1000" fill="${fill}"/>`;
  let b = full(linear([[0, '#062a35'], [0.35, '#0f5a5e'], [0.6, '#3f9a80'], [0.78, '#f0b43c'], [1, '#d5482a']]));
  b += rays(cx, cy, 40, 1300, '#ffe08a', 0.2);
  b += glow(cx, cy, 640, '#ffd65c', 0.95);
  // 盤の月
  b += `<circle cx="${cx}" cy="${cy}" r="352" fill="${radial([[0, '#fff3b8'], [0.6, '#ffd24a'], [1, '#f19a28']], 0.4, 0.35, 0.7)}"/>`;
  for (let r = 150; r < 346; r += 11) b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${r % 3 ? '#d9791f' : '#b9551c'}" stroke-width="${r % 5 === 0 ? 5 : 3}" stroke-opacity=".75"/>`;
  for (const a of [-0.75, 2.4]) b += `<path d="${poly([[cx, cy], [cx + Math.cos(a - 0.2) * 346, cy + Math.sin(a - 0.2) * 346], [cx + Math.cos(a + 0.2) * 346, cy + Math.sin(a + 0.2) * 346]])}" fill="#fffbe0" fill-opacity=".5"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="122" fill="${radial([[0, '#e8452c'], [1, '#9c1626']])}"/><circle cx="${cx}" cy="${cy}" r="13" fill="#3a0a1c"/>`;
  // 雲
  const wide = (x, y, w, h, c) => cloud(x, y, w, h, ...c, 24);
  const warm = ['#ffcf74', '#c96a3c', '#17545a'], cold = ['#5fae98', '#1d6a68', '#083640'];
  b += wide(120, 250, 620, 190, cold) + wide(1490, 230, 620, 200, cold) + wide(210, 560, 640, 150, warm) + wide(1400, 570, 640, 150, warm);
  for (const [x1, x2] of [[215, 300], [1395, 1320]]) b += bolt(x1, 270, x2, 640, 17, '#a8f0d8', 3) + bolt(x1, 270, x2, 640, 6, '#ffffff', 0);
  // アンプの神殿
  const amp = (x, y, w, h, lit) => {
    const s = lit; // 光の当たる側: 1 = 右
    let a = shape(poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), linear([[0, s > 0 ? '#0a1a26' : '#e58a35'], [0.09, '#16303c'], [0.91, '#16303c'], [1, s > 0 ? '#e58a35' : '#0a1a26']], 0, 0, 1, 0));
    a += `<rect x="${x + w * 0.08}" y="${y + h * 0.07}" width="${w * 0.84}" height="${h * 0.86}" fill="#0b1b25"/>`;
    const r = w * 0.185;
    for (const ix of [0.29, 0.71]) for (const iy of [0.29, 0.71]) {
      const px = x + w * ix, py = y + h * iy;
      a += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r)}" fill="${linear([[0, '#4d8f86'], [0.5, '#1a4149'], [1, '#07131b']], s > 0 ? 1 : 0, 0, s > 0 ? 0 : 1, 1)}"/><circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.72)}" fill="#0a1720"/><circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.3)}" fill="#c4602c"/>`;
    }
    return a;
  };
  const head = (x, y, w, h) => {
    let a = shape(poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), '#11242f') + `<rect x="${x + w * 0.06}" y="${y + h * 0.5}" width="${w * 0.88}" height="${h * 0.36}" fill="#e5a93a"/>`;
    for (let i = 0; i < 6; i++) a += `<circle cx="${n(x + w * (0.16 + i * 0.136))}" cy="${n(y + h * 0.68)}" r="${n(h * 0.11)}" fill="#2a0d14"/>`;
    return a;
  };
  const stack = (x, w, top, lit) => { let a = head(x + 4, top - w * 0.3, w - 8, w * 0.3); for (let y = top; y < 1000; y += w) a += amp(x, y, w, w, lit); return a; };
  for (const [d, w, top] of [[330, 130, 700], [455, 160, 600], [610, 190, 480]]) b += stack(cx - d - w / 2, w, top, 1) + stack(cx + d - w / 2, w, top, -1);
  // 観衆: 逆光の頭と、突きあげた腕
  b += glow(cx, 860, 420, '#ffcf5a', 0.9);
  const arm = (x, y, h, tilt, fill, horns) => {
    const w = h * 0.15, tx = x + tilt;
    let a = `<path d="M${n(x)} ${y + 80}L${n(tx)} ${n(y - h)}" stroke="${fill}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
    const f = w * 0.9, hy = y - h;
    a += shape(poly([[tx - f * 0.72, hy + f * 0.5], [tx - f * 0.78, hy - f * 0.75], [tx + f * 0.78, hy - f * 0.75], [tx + f * 0.72, hy + f * 0.5]]), fill);
    if (horns) for (const m of [-1, 1]) a += `<path d="M${n(tx + m * f * 0.58)} ${n(hy - f * 0.5)}L${n(tx + m * f * 0.74)} ${n(hy - f * 2)}" stroke="${fill}" stroke-width="${n(f * 0.42)}" stroke-linecap="round"/>`;
    return a;
  };
  for (const [y, h, count, fill] of [[880, 92, 26, '#5a2030'], [940, 120, 20, '#2b1426'], [1010, 150, 15, '#0a0f1c']]) {
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5 + between(-0.25, 0.25)) / count) * W;
      const r = h * 0.27;
      b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.2)}" fill="${fill}"/>` + shape(`M${n(x - r * 2.2)} 1000Q${n(x - r * 1.8)} ${n(y + r)} ${n(x)} ${n(y + r)}Q${n(x + r * 1.8)} ${n(y + r)} ${n(x + r * 2.2)} 1000Z`, fill);
      if (rnd() < 0.62) b += arm(x + r * 1.5, y, h * between(0.8, 1.25), between(-16, 16), fill, rnd() < 0.72);
    }
  }
  return { view: [W, 1000], body: b, wear: false };
};
