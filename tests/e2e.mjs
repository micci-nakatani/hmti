/**
 * ビルド済みサイトを実ブラウザで通しで確かめる。
 *   npm run build && npm run test:e2e
 * シナリオは互いに独立なので並列に走らせる。
 */
import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import { AXES, TYPE_CODES } from '../src/data/schema.ts';
import { QUESTIONS } from '../src/data/questions.ts';

const server = await preview({ logLevel: 'error', server: { port: 4399 } });
const origin = `http://localhost:${server.port}`;
// サブディレクトリで公開する場合も同じテストが通るように、ビルド時と同じ BASE_PATH を使う
const base = `${origin}${(process.env.BASE_PATH || '').replace(/\/$/, '')}/`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });

async function open(path, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...opt });
  const page = await ctx.newPage();
  // 外部(Spotify)の都合で結果が揺れないように、このテストでは通信させない。IDの正しさは check:albums で見る
  await page.route((u) => u.host === 'open.spotify.com', (r) => r.fulfill({ contentType: 'text/html', body: '<p>player</p>' }));
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('response', (r) => r.status() >= 400 && page.problems.push(`${r.status()} ${r.url()}`));
  await page.goto(base + path, { waitUntil: 'load' });
  return page;
}

/** 画面に出ている質問文から、そのタイプらしい答えを選ぶ */
async function answerOne(page, code, { key = false } = {}) {
  const text = await page.locator('#question').textContent();
  const q = QUESTIONS.find((x) => x.text === text);
  assert.ok(q, `未知の質問: ${text}`);
  const i = AXES.findIndex((a) => a.id === q.axis);
  const v = AXES[i].poles[q.toward].letter === code[i] ? 1 : -1;
  if (key) await page.keyboard.press(String(v + 3));
  else await page.click(`.meter button[data-v="${v}"]`);
  return text;
}
const moved = (page, text) => page.waitForFunction((t) => document.querySelector('#question')?.textContent !== t, text);

async function finish(page, code, opt) {
  for (;;) {
    const text = await answerOne(page, code, opt);
    if (text === QUESTIONS.at(-1).text) break;
    await moved(page, text);
  }
  await page.waitForURL(`**/types/${code.toLowerCase()}/#r=*`);
}

const scenarios = {
  'クリックで最後まで答えると本人向けの結果が出る': async () => {
    const page = await open('quiz/');
    await finish(page, 'SIHW');
    assert.match(page.url(), /#r=75-25-75-25$/);
    assert.ok(await page.getByText('あなたのHMTIは').isVisible());
    assert.deepEqual(await page.locator('[data-axis] em').allTextContents(), ['75%', '75%', '75%', '75%']);
    assert.deepEqual(page.problems, []);
  },
  'キーボードだけで最後まで答えられる': async () => {
    const page = await open('quiz/');
    await finish(page, 'CDBM', { key: true });
    assert.deepEqual(page.problems, []);
  },
  '再読み込みしても続きから。戻る・やり直しもできる': async () => {
    const page = await open('quiz/');
    for (let i = 0; i < 9; i++) await moved(page, await answerOne(page, 'CIHM'));
    await page.reload();
    assert.match(await page.locator('#count').textContent(), /B面 2曲目（全32問の10問目）/);
    await page.click('#back');
    assert.match(await page.locator('#count').textContent(), /9問目/);
    assert.equal(await page.locator('.meter [aria-pressed=true]').count(), 1);
    await page.click('#next');
    assert.match(await page.locator('#count').textContent(), /10問目/);
    await page.click('#restart');
    assert.match(await page.locator('#count').textContent(), /（全32問の1問目）/);
    assert.equal(await page.evaluate(() => localStorage.length), 0);
  },
  '連打しても質問は飛ばない': async () => {
    const page = await open('quiz/', { reducedMotion: 'no-preference' });
    const text = await page.locator('#question').textContent();
    await page.evaluate(() => { const b = document.querySelector('.meter button'); for (let i = 0; i < 5; i++) b.click(); });
    await moved(page, text);
    await page.waitForTimeout(500);
    assert.match(await page.locator('#count').textContent(), /2問目/);
  },
  '壊れた保存データやハッシュで壊れない': async () => {
    const page = await open('types/sdhm/#r=999-x');
    assert.ok(await page.getByText('あなたのHMTIは').isHidden());
    await page.evaluate(() => localStorage.setItem('hmti:answers:1', '{"a":[9]}'));
    await page.goto(base + 'quiz/');
    assert.match(await page.locator('#count').textContent(), /1問目/);
    assert.deepEqual(page.problems, []);
  },
  '全ページが 320px 幅でも横にはみ出さず、画像も欠けない': async () => {
    const paths = ['', 'quiz/', ...TYPE_CODES.map((c) => `types/${c.toLowerCase()}/`)];
    const page = await open('', { viewport: { width: 320, height: 640 } });
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: 'load' });
      const r = await page.evaluate(async () => {
        const imgs = [...document.images];
        imgs.forEach((i) => (i.loading = 'eager'));
        await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
        return { over: document.documentElement.scrollWidth - innerWidth, broken: imgs.filter((i) => !i.naturalWidth).map((i) => i.src), og: document.querySelector('meta[property="og:image"]').content };
      });
      assert.ok(r.over <= 0, `${p} が ${r.over}px はみ出している`);
      assert.deepEqual(r.broken, [], p);
      const card = await page.request.get(origin + new URL(r.og).pathname);
      assert.equal(card.status(), 200, r.og);
    }
    assert.deepEqual(page.problems, []);
  },
  '内部リンクがすべて生きている': async () => {
    const page = await open('');
    const links = new Set();
    for (const p of ['', 'quiz/', ...TYPE_CODES.map((c) => `types/${c.toLowerCase()}/`)]) {
      await page.goto(base + p);
      for (const h of await page.$$eval('a[href]', (a) => a.map((x) => x.href))) if (h.startsWith(base)) links.add(h.split('#')[0]);
    }
    for (const l of links) assert.equal((await page.request.get(l)).status(), 200, l);
    assert.ok(links.size >= 18);
  },
};

const results = await Promise.allSettled(Object.values(scenarios).map((f) => f()));
Object.keys(scenarios).forEach((name, i) => {
  const r = results[i];
  console.log(r.status === 'fulfilled' ? `ok  ${name}` : `NG  ${name}\n    ${r.reason?.stack ?? r.reason}`);
});
await browser.close();
await server.stop();
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
