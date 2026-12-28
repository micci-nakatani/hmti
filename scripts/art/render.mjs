/**
 * ジャケット画像の生成。
 *   node scripts/art/render.mjs            全タイプ
 *   node scripts/art/render.mjs SDHM CIBW  指定タイプだけ
 *   --preview  確認用に .art-preview/ へ小さい PNG も書く
 */
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { existsSync, mkdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { IDENTITY } from '../../src/data/identity.ts';

const SIZE = 1200;
const root = new URL('../../', import.meta.url);

if (isMainThread) {
  const args = process.argv.slice(2);
  const preview = args.includes('--preview');
  const asked = args.filter((a) => !a.startsWith('--'));
  const queue = (asked.length ? asked : [...Object.keys(IDENTITY), 'HERO']).filter((c) => {
    const ok = existsSync(new URL(`scripts/art/scenes/${c}.mjs`, root));
    if (!ok) console.warn(`skip ${c}: scenes/${c}.mjs がありません`);
    return ok;
  });
  mkdirSync(new URL('public/covers/', root), { recursive: true });
  if (preview) mkdirSync(new URL('.art-preview/', root), { recursive: true });
  let failed = 0;
  const next = () => {
    const code = queue.shift();
    if (!code) return;
    const t = Date.now();
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { code, preview } });
    w.on('error', (e) => { failed++; console.error(`NG ${code}:`, e); });
    w.on('exit', (c) => { if (c === 0) console.log(`ok ${code} ${((Date.now() - t) / 1000).toFixed(1)}s`); process.exitCode = failed ? 1 : 0; next(); });
  };
  const jobs = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)));
  for (let i = 0; i < jobs; i++) next();
} else {
  const { code, preview } = workerData;
  const { kit } = await import('./kit.mjs');
  const { paint } = await import('./paint.mjs');
  const { jaPath, textLine } = await import('./logo.mjs');
  const seed = [...code].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 100000;
  const scene = (await import(`./scenes/${code}.mjs`)).default;
  const k = kit(seed);
  const s = await scene(k);
  // 見開き絵(HERO)だけは横長。それ以外は正方形
  const [VW, VH] = s.view ?? [1000, 1000], W = Math.round(SIZE * VW / 1000), H = Math.round(SIZE * VH / 1000);
  const base = await sharp(Buffer.from(k.svg(s.body, VW, VH))).resize(W, H).flatten({ background: '#000' }).removeAlpha().raw().toBuffer();
  const painted = paint(base, W, H, { seed, ...s.paint });

  // 題字(人物像)とサブジャンル名は塗りの上に「印刷」する
  const id = IDENTITY[code];
  let type = '';
  if (s.logo) {
    const lines = s.logo.lines ?? [{ text: id.persona, ...s.logo.box }];
    let d = '';
    for (const l of lines) d += await jaPath(l.text, s.logo.font, l, { warp: l.warp ?? s.logo.warp, weight: s.logo.weight, squeeze: s.logo.squeeze });
    const fill = `<linearGradient id="lf" gradientUnits="userSpaceOnUse" x1="0" y1="${lines[0].y}" x2="0" y2="${lines.at(-1).y + lines.at(-1).h}">${s.logo.fill.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    type += `<defs>${fill}</defs>`;
    if (s.logo.shadow) type += `<path d="${d}" transform="translate(${s.logo.shadow.dx ?? 6} ${s.logo.shadow.dy ?? 8})" fill="${s.logo.shadow.color}" stroke="${s.logo.shadow.color}" stroke-width="${s.logo.shadow.width ?? 10}" stroke-linejoin="${s.logo.join ?? 'miter'}"/>`;
    for (const o of s.logo.outlines ?? []) type += `<path d="${d}" fill="${o.color}" stroke="${o.color}" stroke-width="${o.width}" stroke-linejoin="${s.logo.join ?? 'miter'}" stroke-miterlimit="6"/>`;
    type += `<path d="${d}" fill="url(#lf)"/>`;
  }
  if (s.overlay) type += s.overlay;
  if (s.title) {
    const d = await textLine(s.title.text ?? id.genreEn, s.title.font, s.title);
    if (s.title.outline) type += `<path d="${d}" fill="none" stroke="${s.title.outline}" stroke-width="${s.title.outlineWidth ?? 5}" stroke-linejoin="round"/>`;
    type += `<path d="${d}" fill="${s.title.color}"/>`;
  }
  const print = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${W}" height="${H}">${type}</svg>`);
  // 盤の形に擦れた跡と、周辺の落ちこみ
  const wear = s.wear === false ? null : Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${SIZE}" height="${SIZE}"><defs><radialGradient id="v" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="${seed % 99}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 5 -2.6"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><rect width="1000" height="1000" fill="url(#v)"/><g filter="url(#n)" opacity=".2"><circle cx="500" cy="500" r="474" fill="none" stroke="#fff" stroke-width="7"/><path d="M0 0H1000V1000H0Z" fill="none" stroke="#fff" stroke-width="9"/></g></svg>`);
  const final = await sharp(painted, { raw: { width: W, height: H, channels: 3 } })
    .composite([{ input: print }, ...(wear ? [{ input: wear }] : [])]).png().toBuffer();
  const out = (p) => fileURLToPath(new URL(p, root));
  await sharp(final).webp({ quality: 82 }).toFile(out(`public/covers/${code.toLowerCase()}.webp`));
  await sharp(final).resize(Math.round(480 * VW / 1000)).webp({ quality: 80 }).toFile(out(`public/covers/${code.toLowerCase()}-480.webp`));
  if (preview) await sharp(final).resize(800).png().toFile(out(`.art-preview/${code}.png`));
}
