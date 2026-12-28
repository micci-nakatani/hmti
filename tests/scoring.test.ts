import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AXES, TYPE_CODES, oppositeOf } from '../src/data/schema.ts';
import { QUESTIONS, SIDES } from '../src/data/questions.ts';
import { score, encodePercents, decodePercents, type Answer } from '../src/lib/scoring.ts';

/** 指定タイプになりきって、すべて strength の強さで答える */
const answerAs = (code: string, strength: 1 | 2) =>
  QUESTIONS.map((q) => {
    const i = AXES.findIndex((a) => a.id === q.axis);
    return (AXES[i].poles[q.toward].letter === code[i] ? strength : -strength) as Answer;
  });

test('4面×8問で、どの面も各軸・各向きが1問ずつ', () => {
  assert.equal(QUESTIONS.length, 32);
  for (const side of SIDES) {
    const keys = side.questions.map((q) => `${q.axis}${q.toward}`);
    assert.equal(new Set(keys).size, 8, `${side.name}面`);
  }
  assert.equal(new Set(QUESTIONS.map((q) => q.text)).size, 32);
});

test('16タイプすべてに到達できる', () => {
  for (const code of TYPE_CODES) for (const s of [1, 2] as const) assert.equal(score(answerAs(code, s)).code, code);
});

test('割合は 0〜100 で、強く答えるほど振りきれる', () => {
  assert.deepEqual(score(answerAs('SDHM', 2)).percents, [100, 100, 100, 100]);
  assert.deepEqual(score(answerAs('CIBW', 2)).percents, [0, 0, 0, 0]);
  assert.deepEqual(score(answerAs('SIHW', 1)).percents, [75, 25, 75, 25]);
});

test('全問に同意しても偏らない(黙従傾向の相殺)', () => {
  assert.deepEqual(score(QUESTIONS.map(() => 2 as Answer)).percents, [50, 50, 50, 50]);
});

test('同点は最後にはっきり答えた向きで決まる', () => {
  const answers = QUESTIONS.map(() => 0 as Answer);
  const energy = QUESTIONS.map((q, i) => [q, i] as const).filter(([q]) => q.axis === 'energy');
  const [first] = energy.find(([q]) => q.toward === 1)!.slice(1) as [number];
  const last = energy.filter(([q]) => q.toward === 0).at(-1)![1];
  answers[first] = 1;
  answers[last] = 1;
  const r = score(answers);
  assert.equal(r.percents[0], 50);
  assert.equal(r.code[0], 'S');
});

test('回答数が違えば例外', () => assert.throws(() => score([1, 2])));

test('ランダムな回答でもタイプが極端に偏らない', () => {
  let x = 42;
  const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  const count = new Map<string, number>();
  const n = 16000;
  for (let i = 0; i < n; i++) {
    const { code } = score(QUESTIONS.map(() => (Math.floor(rnd() * 5) - 2) as Answer));
    count.set(code, (count.get(code) ?? 0) + 1);
  }
  for (const code of TYPE_CODES) {
    const share = count.get(code)! / n;
    assert.ok(share > 0.05 && share < 0.075, `${code}: ${share}`);
  }
});

test('ハッシュの往復と、壊れた値の拒否', () => {
  const r = score(answerAs('SIHW', 1));
  assert.deepEqual(decodePercents(encodePercents(r.percents), r.code), r.percents);
  for (const bad of ['', '#r=1-2-3', '#r=999-0-0-0', '#r=20-25-75-25', '#r=a-b-c-d']) {
    assert.equal(decodePercents(bad, 'SIHW'), null, bad);
  }
});

test('対極は2回で元に戻る', () => {
  for (const c of TYPE_CODES) assert.equal(oppositeOf(oppositeOf(c)), c);
  assert.equal(oppositeOf('SDHM'), 'CIBW');
});
