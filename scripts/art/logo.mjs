/** フォントをパス化し、メタルのロゴらしい形にゆがめて重ねる。 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as ot from 'opentype.js';

const require = createRequire(import.meta.url);
const { decompress } = require('wawoff2');
const parse = ot.parse ?? ot.default.parse;
const cache = new Map();

/** name は @fontsource のパッケージ名 (例: 'metal-mania')。weight 省略時は最初に見つかったもの */
export async function loadFont(name, weight = 400) {
  const key = `${name}-${weight}`;
  if (!cache.has(key)) {
    const file = require.resolve(`@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2`);
    const b = Buffer.from(await decompress(readFileSync(file)));
    cache.set(key, parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
  }
  return cache.get(key);
}

/** ゆがみ。u,v は文字列全体の箱の中での 0..1 (v=0 が上)。戻り値も同じ箱の座標 */
export const WARPS = {
  flat: (u, v) => [u, v],
  /** 上辺が弓なり */
  arch: (u, v) => [u, v + (1 - v) * 0.0 - Math.sin(u * Math.PI) * 0.28 + 0.14],
  /** 両端の文字が下へ牙のように伸びる */
  fang: (u, v) => [u, v * (1 + 0.75 * Math.pow(Math.abs(u * 2 - 1), 2.2)) - 0.0],
  /** 両端が上下に張りだす */
  bow: (u, v) => [u, 0.5 + (v - 0.5) * (0.78 + 0.6 * Math.pow(Math.abs(u * 2 - 1), 1.8))],
  /** 中央がふくらむ */
  bulge: (u, v) => [u, 0.5 + (v - 0.5) * (0.75 + 0.55 * Math.sin(u * Math.PI))],
  /** 右上がり */
  rise: (u, v) => [u, v + (0.5 - u) * 0.45],
  wave: (u, v) => [u, v + Math.sin(u * Math.PI * 2) * 0.12],
};

/**
 * 日本語フォントは @fontsource では文字の範囲ごとに分割されている。
 * 文字が入っている分割ファイルを探し、1文字ずつ並べて1本のパスにする。
 */
const jaCache = new Map();
async function jaGlyph(name, weight, ch) {
  const key = `${name}-${weight}`;
  if (!jaCache.has(key)) {
    const css = readFileSync(require.resolve(`@fontsource/${name}/${weight}.css`), 'utf8');
    jaCache.set(key, [...css.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)[^;]*;\s*unicode-range:\s*([^;]+);/g)].map(([, file, ranges]) => ({
      file,
      ranges: ranges.split(',').map((r) => { const [a, b] = r.trim().slice(2).split('-').map((x) => parseInt(x, 16)); return [a, b ?? a]; }),
    })));
  }
  const code = ch.codePointAt(0);
  const part = jaCache.get(key).find((f) => f.ranges.some(([a, b]) => code >= a && code <= b));
  if (!part) throw new Error(`${name} に「${ch}」がありません`);
  if (!cache.has(part.file)) {
    const b = Buffer.from(await decompress(readFileSync(require.resolve(`@fontsource/${name}/files/${part.file}`))));
    cache.set(part.file, parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
  }
  return cache.get(part.file);
}

/**
 * 日本語の題字。箱 {x,y,w,h} の幅に収まる最大の字で中央に置く。
 * squeeze は字の横幅の縮め率(1 = 正体)
 */
export async function jaPath(text, fontName, box, { warp = 'flat', weight = 400, squeeze = 1 } = {}) {
  const cmds = [];
  let x = 0;
  for (const ch of text) {
    const font = await jaGlyph(fontName, weight, ch);
    const g = font.getPath(ch, 0, 0, 200);
    for (const c of g.commands) {
      const d = { ...c };
      for (const k of ['x', 'x1', 'x2']) if (k in d) d[k] += x;
      cmds.push(d);
    }
    x += font.getAdvanceWidth(ch, 200) * 1.02;
  }
  const xs = [], ys = [];
  for (const c of cmds) for (const [a, b] of [['x', 'y'], ['x1', 'y1'], ['x2', 'y2']]) if (a in c) { xs.push(c[a]); ys.push(c[b]); }
  const b = { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) };
  const k = Math.min(box.w / ((b.x2 - b.x1) * squeeze), box.h / (b.y2 - b.y1));
  const w = (b.x2 - b.x1) * squeeze * k, h = (b.y2 - b.y1) * k;
  return warpPath(cmds, b, typeof warp === 'function' ? warp : WARPS[warp], { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h });
}

function warpPath(cmds, box, warp, out) {
  const { x1, y1, x2, y2 } = box;
  const f = (x, y) => {
    const [u, v] = warp((x - x1) / (x2 - x1), (y - y1) / (y2 - y1));
    return `${(out.x + u * out.w).toFixed(1)} ${(out.y + v * out.h).toFixed(1)}`;
  };
  let d = '', px = 0, py = 0, sx = 0, sy = 0;
  const seg = (fn, k) => { for (let i = 1; i <= k; i++) d += 'L' + f(...fn(i / k)); };
  for (const c of cmds) {
    const [ax, ay] = [px, py];
    if (c.type === 'M') { d += 'M' + f(c.x, c.y); sx = c.x; sy = c.y; }
    else if (c.type === 'L') seg((t) => [ax + (c.x - ax) * t, ay + (c.y - ay) * t], 6);
    else if (c.type === 'Q') seg((t) => { const m = 1 - t; return [m * m * ax + 2 * m * t * c.x1 + t * t * c.x, m * m * ay + 2 * m * t * c.y1 + t * t * c.y]; }, 8);
    else if (c.type === 'C') seg((t) => { const m = 1 - t; return [m ** 3 * ax + 3 * m * m * t * c.x1 + 3 * m * t * t * c.x2 + t ** 3 * c.x, m ** 3 * ay + 3 * m * m * t * c.y1 + 3 * m * t * t * c.y2 + t ** 3 * c.y]; }, 10);
    else if (c.type === 'Z') { d += 'Z'; px = sx; py = sy; continue; }
    px = c.x; py = c.y;
  }
  return d;
}

/** 文字列を指定の箱 {x,y,w,h} にぴったり収めたパス */
export async function textPath(text, fontName, out, { warp = 'flat', weight, track = 0 } = {}) {
  const font = await loadFont(fontName, weight);
  const path = font.getPath(text, 0, 0, 200, { letterSpacing: track });
  const box = path.getBoundingBox();
  return warpPath(path.commands, box, typeof warp === 'function' ? warp : WARPS[warp], out);
}

/** 幅から自然な比率で高さを決めたい小さな文字用 */
export async function textLine(text, fontName, { x, y, size, anchor = 'middle', weight, track = 0 }) {
  const font = await loadFont(fontName, weight);
  const path = font.getPath(text, 0, 0, size, { letterSpacing: track });
  const b = path.getBoundingBox(), w = b.x2 - b.x1;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return warpPath(path.commands, b, WARPS.flat, { x: x0, y: y + b.y1, w, h: b.y2 - b.y1 });
}
