import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPE_CODES, oppositeOf } from '../src/data/schema.ts';
import { TYPES } from '../src/data/types.ts';
import { IDENTITY } from '../src/data/identity.ts';
import { THEMES } from '../src/data/themes.ts';

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

for (const code of TYPE_CODES) {
  test(`${code} の本文が揃っている`, () => {
    const t = TYPES[code];
    assert.equal(t.code, code);
    assert.equal(t.persona, IDENTITY[code].persona);
    assert.ok(t.obi.length <= 36, `帯が長すぎる: ${t.obi.length}字`);
    assert.equal(t.liner.length, 3);
    assert.equal(t.sideA.length, 4);
    assert.equal(t.sideB.length, 3);
    assert.equal(t.aruaru.length, 3);
    assert.equal(t.next.length, 2);
    for (const a of [t.album, ...t.next]) {
      assert.ok(a.year >= 1980 && a.year <= 2009, `${a.title}: ${a.year}`);
      assert.match(a.spotifyId, /^[A-Za-z0-9]{22}$/);
    }
    assert.notEqual(t.mate.code, code);
    assert.notEqual(t.mate.code, oppositeOf(code));
  });
  test(`${code} の配色が読めるコントラスト(4.5:1以上)`, () => {
    const c = THEMES[code];
    assert.ok(contrast(c.obi, c.onObi) >= 4.5, `帯 ${contrast(c.obi, c.onObi).toFixed(2)}`);
    assert.ok(contrast(c.ground, c.onGround) >= 4.5, `地 ${contrast(c.ground, c.onGround).toFixed(2)}`);
  });
}

test('おすすめ盤・帯・人物像に重複がない', () => {
  const all = TYPE_CODES.map((c) => TYPES[c]);
  const uniq = (v: string[]) => assert.equal(new Set(v).size, v.length);
  const albums = all.flatMap((t) => [t.album, ...t.next]);
  assert.equal(albums.length, 48);
  uniq(albums.map((a) => `${a.artist}/${a.title}`));
  uniq(albums.map((a) => a.spotifyId));
  uniq(all.map((t) => t.obi));
  uniq(all.map((t) => t.persona));
});
