/**
 * HMTI の4軸。各軸は「性格の傾向」であり、同時に「音の性質」に対応する。
 * MBTI の軸・文字は使わない独自定義。
 */
export type AxisId = 'energy' | 'vision' | 'judge' | 'tempo';

export interface Pole {
  letter: string;
  /** 英語名(コードの由来) */
  name: string;
  /** 日本語の短い呼び名 */
  label: string;
  /** 性格としての説明 */
  person: string;
  /** 音に置き換えたときの説明 */
  sound: string;
}

export interface Axis {
  id: AxisId;
  title: string;
  /** poles[0] が正方向(スコアが高い側) */
  poles: [Pole, Pole];
}

export const AXES: [Axis, Axis, Axis, Axis] = [
  {
    id: 'energy',
    title: '力がわく場所',
    poles: [
      {
        letter: 'S',
        name: 'Stage',
        label: 'ステージ',
        person: '人の輪の中で元気になる。考えるより先に声が出る。',
        sound: '大合唱とライブ映えの音',
      },
      {
        letter: 'C',
        name: 'Crypt',
        label: '地下室',
        person: 'ひとりの時間で回復する。言葉にする前に深くもぐる。',
        sound: 'ヘッドホンで沈みこむ音',
      },
    ],
  },
  {
    id: 'vision',
    title: '見ている世界',
    poles: [
      {
        letter: 'D',
        name: 'Dragon',
        label: '竜',
        person: '「もしも」を考えるのが好き。物語や理想に引っぱられる。',
        sound: '壮大で、別世界へ連れていく音',
      },
      {
        letter: 'I',
        name: 'Iron',
        label: '鉄',
        person: '目の前の事実を信じる。経験と手ざわりで判断する。',
        sound: '重く、現実に足のついた音',
      },
    ],
  },
  {
    id: 'judge',
    title: '決め手になるもの',
    poles: [
      {
        letter: 'H',
        name: 'Heart',
        label: '心臓',
        person: '人の気持ちで決める。納得より共感を大事にする。',
        sound: '歌とメロディが泣かせる音',
      },
      {
        letter: 'B',
        name: 'Blade',
        label: '刃',
        person: '筋が通っているかで決める。情より切れ味をとる。',
        sound: 'リフと構成で切りこむ音',
      },
    ],
  },
  {
    id: 'tempo',
    title: '進み方',
    poles: [
      {
        letter: 'M',
        name: 'Metronome',
        label: 'メトロノーム',
        person: '段取りを決めてから動く。予定どおりだと気分がいい。',
        sound: '緻密に組みたてられた音',
      },
      {
        letter: 'W',
        name: 'Wild',
        label: '野生',
        person: 'その場の勢いで動く。予定は変わるものだと思っている。',
        sound: '荒々しく、勢いで押す音',
      },
    ],
  },
];

export const TYPE_CODES = [
  'SDHM', 'SDHW', 'SDBM', 'SDBW',
  'SIHM', 'SIHW', 'SIBM', 'SIBW',
  'CDHM', 'CDHW', 'CDBM', 'CDBW',
  'CIHM', 'CIHW', 'CIBM', 'CIBW',
] as const;

export type TypeCode = (typeof TYPE_CODES)[number];

export interface RealAlbum {
  /** 実在のバンド名(原語表記) */
  artist: string;
  /** 実在のアルバム名(原語表記) */
  title: string;
  /** 初出の年。1980〜2009 に限る */
  year: number;
  /** Spotify のアルバムID。公式プレーヤーの表示に使う */
  spotifyId: string;
  /** このタイプに薦める理由。メタル初心者にも伝わる1〜2文 */
  note: string;
}

export interface HmtiType {
  code: TypeCode;
  /** サブジャンル(日本語) 例: パワーメタル */
  genre: string;
  /** サブジャンル(英語) 例: Power Metal */
  genreEn: string;
  /** 人物像の呼び名 例: 竜騎士団長 */
  persona: string;
  /** 帯のキャッチコピー。18〜34字 */
  obi: string;
  /** ライナーノーツ(性格の解説)。3段落、各90〜140字 */
  liner: [string, string, string];
  /** このサブジャンルを知らない人向けの説明。60〜110字 */
  genreGuide: string;
  /** A面=強み。曲名風の見出しと説明 */
  sideA: Track[];
  /** B面=弱み。曲名風の見出しと説明 */
  sideB: Track[];
  /** メタル好き向けの「あるある」。1つ30〜60字を3つ */
  aruaru: [string, string, string];
  /** このタイプを例える代表作(実在) */
  album: RealAlbum;
  /** 次に聴く2枚(実在) */
  next: [RealAlbum, RealAlbum];
  /** 相性のいい共演相手 */
  mate: { code: TypeCode; why: string };
}

export interface Track {
  /** 曲名に見立てた見出し(邦題風)。4〜12字 */
  title: string;
  /** どんな強み/弱みか。25〜50字 */
  body: string;
}

/** 4軸すべてが反対のタイプ */
export function oppositeOf(code: TypeCode): TypeCode {
  return [...code]
    .map((letter, i) => {
      const [a, b] = AXES[i].poles;
      return letter === a.letter ? b.letter : a.letter;
    })
    .join('') as TypeCode;
}
