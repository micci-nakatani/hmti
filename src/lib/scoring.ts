import { AXES, TYPE_CODES, type TypeCode } from '../data/schema.ts';
import { QUESTIONS, type Question } from '../data/questions.ts';

/** 回答。-2 = まったく違う 〜 2 = まさにそう */
export type Answer = -2 | -1 | 0 | 1 | 2;

/** 各軸で poles[0] 側に寄っている割合(0〜100)。順番は AXES と同じ */
export type Percents = [number, number, number, number];

export interface Result {
  code: TypeCode;
  percents: Percents;
}

export function score(answers: readonly Answer[], questions: readonly Question[] = QUESTIONS): Result {
  if (answers.length !== questions.length) {
    throw new Error(`回答数が合いません: ${answers.length} / ${questions.length}`);
  }
  let code = '';
  const percents = AXES.map((axis) => {
    let sum = 0;
    let max = 0;
    let last = 0;
    questions.forEach((q, i) => {
      if (q.axis !== axis.id) return;
      const v = q.toward === 0 ? answers[i] : -answers[i];
      sum += v;
      max += 2;
      if (v !== 0) last = v;
    });
    // 同点なら、その軸で最後にはっきり答えた向きを採る。全部「どちらでもない」なら poles[1]
    const lean = sum !== 0 ? sum : last;
    code += axis.poles[lean > 0 ? 0 : 1].letter;
    return Math.round(50 + (sum / max) * 50);
  }) as Percents;
  return { code: code as TypeCode, percents };
}

export const isTypeCode = (v: string): v is TypeCode => (TYPE_CODES as readonly string[]).includes(v);

/** 結果ページのURLに付けるハッシュ。割合はサーバーに送られない */
export const encodePercents = (p: Percents) => `#r=${p.join('-')}`;

/** 壊れた値やタイプと矛盾する値は null */
export function decodePercents(hash: string, code: TypeCode): Percents | null {
  const m = /^#r=(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d{1,3})$/.exec(hash);
  if (!m) return null;
  const p = m.slice(1).map(Number) as Percents;
  const ok = p.every((v, i) => v <= 100 && (v === 50 || (v > 50) === (code[i] === AXES[i].poles[0].letter)));
  return ok ? p : null;
}
