/**
 * SNS用カード(1200x630)を public/cards/ に書き出す。
 *   npm run cards            全部
 *   npm run cards -- SDHM    指定タイプだけ
 * 手元の Chrome を使うので、別のブラウザで動かすときは CHROME_PATH を指定する。
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { TYPE_CODES } from '../src/data/schema.ts';
import { THEMES } from '../src/data/themes.ts';
import { TYPES } from '../src/data/types.ts';

const root = new URL('../', import.meta.url);
const asked = process.argv.slice(2);
const codes = asked.length ? asked : ['HMTI', ...TYPE_CODES];
mkdirSync(new URL('public/cards/', root), { recursive: true });

const head = `<meta charset="utf-8"><link rel="stylesheet" href="/node_modules/@fontsource/dela-gothic-one/index.css"><link rel="stylesheet" href="/node_modules/@fontsource/zen-kaku-gothic-antique/700.css">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;display:flex;font:700 30px/1.5 'Zen Kaku Gothic Antique'}
.obi{writing-mode:vertical-rl;font:400 32px/1.4 'Dela Gothic One';padding:22px 0;text-wrap:balance;word-break:auto-phrase;display:flex;align-items:center;justify-content:center;text-align:center}</style>`;

function html(code) {
  if (code === 'HMTI') return `${head}<div class="obi" style="width:190px;background:#ffd24a;color:#2b1108;font-size:43px">あなたの性格を<br>ヘヴィメタルに例えると？</div>
    <div style="flex:1;background:url(/public/covers/hero.webp) 50% 45%/cover;display:grid;place-items:center"><img src="/public/logo.svg" style="width:760px"></div>`;
  const t = TYPES[code], c = THEMES[code];
  return `${head}<div class="obi" style="width:120px;background:${c.obi};color:${c.onObi}"><span style="text-wrap:balance">${t.obi}</span></div>
    <img src="/public/covers/${code.toLowerCase()}.webp" style="width:630px;height:630px">
    <div style="flex:1;background:${c.ground};color:${c.onGround};padding:44px 34px;display:flex;flex-direction:column;justify-content:space-between">
      <img src="/public/logo-small.svg" style="width:120px;${c.onGround.startsWith('#3') ? 'filter:brightness(0) opacity(.75)' : ''}">
      <div><div style="font:400 98px/1 'Dela Gothic One';color:${c.onGround.startsWith('#3') ? c.onObi : c.obi}">${code}</div>
        <div style="font:400 40px/1.35 'Dela Gothic One';margin-top:22px;word-break:auto-phrase">${t.persona}</div>
        <div style="margin-top:14px;word-break:auto-phrase">${t.genre}</div></div>
      <div style="font-size:23px;line-height:1.45">アルバムに例えると<div style="font-size:27px;margin-top:6px">${t.album.title}</div>${t.album.artist}</div>
    </div>`;
}

const mime = { '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const allowed = ['public', 'node_modules/@fontsource'].map((d) => fileURLToPath(new URL(d, root)) + sep);
/** 文字列ではなく、実際に開く場所で判定する(二重エンコードした .. なども弾く) */
function resolve(path) {
  const file = fileURLToPath(new URL('.' + path, root));
  if (!allowed.some((dir) => file.startsWith(dir))) throw new Error('範囲外');
  return file;
}
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.startsWith('/card/')) return res.setHeader('content-type', 'text/html').end('<!doctype html><html lang="ja">' + html(path.slice(6)));
  try { res.setHeader('content-type', mime[extname(path)] ?? 'application/octet-stream').end(readFileSync(resolve(path))); }
  catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const queue = [...codes];
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let code; (code = queue.shift()); ) {
    await page.goto(`http://127.0.0.1:${server.address().port}/card/${code}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await sharp(await page.screenshot()).png({ palette: true, quality: 88 }).toFile(new URL(`../public/cards/${code.toLowerCase()}.png`, import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'));
    console.log('ok', code);
  }
}));
await browser.close();
server.close();
