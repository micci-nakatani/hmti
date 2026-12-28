// プログレッシブメタル / 迷宮の建築家: 環のある惑星の前に浮かぶ、階段と拱廊でできた立方体
export default (k) => {
  const { linear, radial, rect, glow, shape, poly, between, n, rnd, blur, stars, noise } = k;
  let b = rect(linear([[0, '#05061c'], [0.4, '#141a55'], [0.75, '#1c2f74'], [1, '#04051a']]));
  // 星雲
  for (let i = 0; i < 90; i++) { const t = rnd(), x = t * 1100 - 50, y = 760 - t * 420 + between(-150, 150); b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(between(50, 150))}" ry="${n(between(24, 70))}" transform="rotate(-24 ${n(x)} ${n(y)})" fill="${['#2a7f86', '#3a3aa0', '#7a4a6a', '#1c5a7a'][Math.floor(rnd() * 4)]}" opacity=".16"/>`; }
  b += stars(230, '#e6f7ff', 1000, 3);
  for (const [x, y] of [[92, 330], [905, 760], [160, 880], [340, 290]]) b += shape(`M${x} ${y - 20}L${x + 4} ${y - 4}L${x + 20} ${y}L${x + 4} ${y + 4}L${x} ${y + 20}L${x - 4} ${y + 4}L${x - 20} ${y}L${x - 4} ${y - 4}Z`, '#ffffff');
  // 環のある惑星
  const PX = 742, PY = 420, PR = 168;
  const ring = (front) => { let s = `<g transform="rotate(-20 ${PX} ${PY})">`;
    for (const [rx, w, c] of [[330, 10, '#7a3a24'], [306, 26, '#e39a5c'], [276, 18, '#ffd9a0'], [252, 12, '#a5552e']]) { const ry = rx * 0.24; s += `<path d="M${PX - rx} ${PY}A${rx} ${n(ry)} 0 0 ${front ? 0 : 1} ${PX + rx} ${PY}" fill="none" stroke="${c}" stroke-width="${w * 0.62}"/>`; }
    return s + '</g>'; };
  b += glow(PX, PY, 330, '#d9804a', 0.5) + ring(false);
  b += `<clipPath id="pl"><circle cx="${PX}" cy="${PY}" r="${PR}"/></clipPath><g clip-path="url(#pl)">` + rect('#b9602f', PX - PR, PY - PR, PR * 2, PR * 2) + `<g transform="rotate(-20 ${PX} ${PY})">`;
  let py = PY - PR - 20; const bands = ['#f0b070', '#c9743c', '#8f4424', '#e39a5c', '#ffd9a0', '#a5552e', '#d9874a']; let bi = 0;
  while (py < PY + PR + 20) { const h = between(16, 42); let d = `M${PX - 220} ${n(py)}`; for (let x = -200; x <= 220; x += 20) d += `L${PX + x} ${n(py + (noise(x / 50 + 9, py / 20) - 0.5) * 16)}`; b += shape(`${d}L${PX + 220} ${n(py + h + 12)}L${PX - 220} ${n(py + h + 12)}Z`, bands[bi++ % 7]); py += h; }
  b += '</g>' + `<circle cx="${PX}" cy="${PY}" r="${PR}" fill="${radial([[0, '#fff2d0', 0.5], [0.4, '#c9743c', 0], [0.68, '#1a0f3a', 0.6], [0.92, '#080822', 0.96]], 0.72, 0.2, 0.9)}"/></g>`;
  b += ring(true);
  b += `<circle cx="150" cy="640" r="44" fill="${radial([[0, '#d6fff0'], [0.5, '#3f9f8c'], [1, '#0a1a44']], 0.65, 0.3, 0.8)}"/>`;

  // ---- 等角投影の迷宮 ----
  const N = 6, E = 53, CX = 480, CY = 588, C30 = Math.cos(Math.PI / 6);
  const P = (x, y, z) => [CX + (x - y) * C30 * E, CY + (x + y - N) * 0.5 * E - (z - N / 2) * E];
  const cell = new Map(), key = (x, y, z) => `${x},${y},${z}`;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) cell.set(key(x, y, z), 1);
  const cut = (x0, x1, y0, y1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) cell.delete(key(x, y, z)); };
  const put = (x, y, z, v = 1) => cell.set(key(x, y, z), v);
  // 手前の角の大きな吹き抜け
  cut(3, 5, 3, 5, 3, 5);
  put(3, 5, 3, 'sy'); put(3, 4, 3); put(3, 4, 4, 'sy'); put(3, 3, 3); put(3, 3, 4); put(3, 3, 5, 'sy');
  put(5, 5, 3); put(5, 5, 4); // 角に残った塔
  // 右面の回廊と階段
  cut(5, 5, 0, 2, 1, 2); put(5, 2, 1, 'sy'); put(5, 1, 1);
  cut(5, 5, 0, 1, 5, 5); put(5, 1, 5, 'sy');
  cut(4, 5, 4, 5, 0, 1); put(4, 4, 0, 1); put(4, 5, 0, 'sx'); put(5, 4, 0, 'sy');
  // 左面の回廊
  cut(0, 2, 5, 5, 1, 1); put(2, 5, 1, 'sx');
  cut(0, 0, 4, 5, 4, 5); put(0, 5, 4, 'sy');
  cut(1, 2, 5, 5, 4, 5); put(2, 5, 4, 'sx');
  // 上面の迷路
  for (const [x, y] of [[1, 0], [1, 1], [1, 2], [2, 2], [3, 1], [4, 1], [3, 2], [1, 3], [3, 0]]) cell.delete(key(x, y, 5));
  put(3, 0, 5, 'sx'); put(1, 3, 5, 'sy');

  // 拱(アーチ)を彫る面: [面, x, y, z, 高さ]
  const arches = new Map([['x', 5, 3, 1, 2], ['x', 4, 0, 1, 1], ['x', 4, 1, 2, 1], ['x', 2, 3, 3, 1], ['x', 2, 4, 3, 2], ['x', 5, 2, 3, 2], ['x', 5, 0, 3, 2], ['x', 5, 1, 3, 1], ['x', 5, 5, 3, 1],
    ['y', 0, 5, 2, 2], ['y', 1, 5, 2, 2], ['y', 2, 5, 2, 1], ['y', 3, 5, 1, 2], ['y', 4, 2, 3, 2], ['y', 5, 2, 3, 2], ['y', 1, 4, 4, 1], ['y', 0, 4, 1, 1], ['y', 1, 4, 1, 1], ['y', 5, 5, 3, 1], ['y', 1, 5, 0, 1], ['x', 5, 1, 0, 1], ['x', 5, 2, 0, 1]].map(([f, x, y, z, h]) => [f + key(x, y, z), h]));
  const TOP = ['#c8ffe2', '#8fe6c0', '#74d2ae'], LEFT = ['#2f9a86', '#27877a', '#38a890'], RIGHT = ['#26388c', '#1f2e78', '#2e439c'];
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const quad = (pts, f, st = '#0a1240', w = 2.4) => shape(poly(pts), f, `stroke="${st}" stroke-width="${w}" stroke-linejoin="round"`);
  const has = (x, y, z) => cell.get(key(x, y, z)) === 1;
  const box = (x0, x1, y0, y1, z0, z1, tint) => {
    let s = quad([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], tint[2]);
    s += quad([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], tint[1]);
    return s + quad([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], tint[0]);
  };
  const arch = (face, x, y, z, h) => {
    // (u, w) は面の中の横と高さ。inset は奥への深さ
    const Q = face === 'x' ? (u, w, d = 0) => P(x + 1 - d, y + 1 - u, z + w) : (u, w, d = 0) => P(x + u, y + 1 - d, z + w);
    const out = (d) => { const p = [[0.18, 0.0], [0.18, h - 0.52]]; for (let i = 0; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; p.push([0.5 + Math.cos(a) * 0.32, h - 0.52 + Math.sin(a) * 0.36]); } p.push([0.82, h - 0.52], [0.82, 0]); return p.map(([u, w]) => Q(u, w, d)); };
    const id = `a${face}${x}${y}${z}`;
    return shape(poly(out(0)), '#d9874a', 'stroke="#ffc98a" stroke-width="5"') + `<clipPath id="${id}"><path d="${poly(out(0))}"/></clipPath><g clip-path="url(#${id})">` + shape(poly(out(0)), '#8f4424') + shape(poly(out(0.34)), linear([[0, '#0a0a2c'], [0.6, '#2a1a4a'], [1, '#ff9a4a']])) + '</g>';
  };
  let c = '';
  const list = [...cell.keys()].map((q) => q.split(',').map(Number)).sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2] || p[2] - q[2]);
  for (const [x, y, z] of list) {
    const v = cell.get(key(x, y, z));
    if (v !== 1) { // 階段: 奥が高い
      for (let i = 0; i < 4; i++) { const h = (4 - i) / 4, a = i / 4, e = a + 0.25; c += v === 'sx' ? box(x + a, x + e, y, y + 1, z, z + h, ['#ffd9a0', '#c9743c', '#7a3a34']) : box(x, x + 1, y + a, y + e, z, z + h, ['#ffd9a0', '#c9743c', '#7a3a34']); }
      continue;
    }
    if (!has(x + 1, y, z)) {
      c += quad([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], pick(RIGHT));
      const h = arches.get('x' + key(x, y, z)); if (h) arches.set('X' + key(x, y, z + h - 1), [x, y, z, h]);
      const t = arches.get('X' + key(x, y, z)); if (t) c += arch('x', ...t);
      if (x + 1 < N) c += shape(poly([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)]), '#04061c', 'fill-opacity=".28"');
    }
    if (!has(x, y + 1, z)) {
      c += quad([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], pick(LEFT));
      const h = arches.get('y' + key(x, y, z)); if (h) arches.set('Y' + key(x, y, z + h - 1), [x, y, z, h]);
      const t = arches.get('Y' + key(x, y, z)); if (t) c += arch('y', ...t);
      if (y + 1 < N) c += shape(poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)]), '#04122c', 'fill-opacity=".26"');
    }
    if (!has(x, y, z + 1)) c += quad([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], z + 1 === N ? pick(TOP) : pick(['#5fbf9e', '#52b092', '#6accaa']));
  }
  b += glow(500, 590, 440, '#4fd0c0', 0.42);
  // 上から光が落ちるように、下へいくほど沈める
  const hull = poly([P(0, 0, N), P(N, 0, N), P(N, 0, 0), P(N, 5, 0), P(5, 5, 0), P(5, N, 0), P(0, N, 0), P(0, N, N)]);
  b += c + `<clipPath id="hull"><path d="${hull}"/></clipPath><g clip-path="url(#hull)">` + rect(linear([[0, '#ffe9b0', 0.2], [0.35, '#ffe9b0', 0], [0.6, '#04061c', 0], [1, '#04061c', 0.62]]), 0, 270, 1000, 640, 'style="mix-blend-mode:multiply"') + '</g>';
  for (const [x, y, z] of [[4.6, 4.6, 4], [5.5, 1.5, 2.5], [1.5, 5.6, 2.4]]) b += glow(...P(x, y, z), 60, '#ffb060', 0.35);
  // 剥がれて漂う小さな立方体
  const mini = (x, y, s) => { const w = s * C30; return quad([[x, y], [x + w, y - s / 2], [x + w, y + s / 2], [x, y + s]], '#26388c') + quad([[x, y], [x - w, y - s / 2], [x - w, y + s / 2], [x, y + s]], '#2f9a86') + quad([[x, y], [x + w, y - s / 2], [x, y - s], [x - w, y - s / 2]], '#c8ffe2'); };
  for (const [x, y, s] of [[168, 420, 30], [226, 356, 18], [120, 500, 15], [830, 700, 32], [880, 640, 17], [800, 800, 18], [220, 800, 24], [170, 760, 13]]) b += mini(x, y, s);
  b += shape('M0 920H1000V1000H0Z', linear([[0, '#04051a', 0], [0.5, '#04051a', 0.8], [1, '#04051a']]));
  return {
    body: b,
    paint: { relief: 20, jitter: 10, layers: [{ r: 26, t: 0 }, { r: 12, t: 14 }, { r: 6, t: 14 }, { r: 3, t: 14 }, { r: 1.6, t: 16 }] },
    logo: {
      font: 'rocknroll-one', warp: 'bulge', join: 'round', box: { x: 90, y: 58, w: 820, h: 138 },
      fill: [[0, '#f2fff8'], [0.3, '#7fe0bc'], [0.42, '#1f6f78'], [0.5, '#fff0d0'], [0.75, '#e39a5c'], [1, '#8f4424']],
      outlines: [{ color: '#070a2c', width: 20 }, { color: '#ffd9a0', width: 7 }, { color: '#070a2c', width: 3 }],
      shadow: { color: '#2f9a86', dx: 0, dy: 9, width: 18 },
    },
    title: { font: 'audiowide', x: 500, y: 964, size: 30, color: '#c8ffe2', outline: '#04051a' },
  };
};
