import type { TypeCode } from './schema.ts';

export interface Identity {
  genre: string;
  genreEn: string;
  persona: string;
}

/** 絵の題字と本文の両方が参照する名前。名前を変えるときはここだけ直す。 */
export const IDENTITY: Record<TypeCode, Identity> = {
  SDHM: { genre: 'パワーメタル', genreEn: 'Power Metal', persona: '竜騎士団長' },
  SDHW: { genre: 'フォークメタル', genreEn: 'Folk Metal', persona: '酒場の吟遊詩人' },
  SDBM: { genre: 'シンフォニックメタル', genreEn: 'Symphonic Metal', persona: '暗黒楽団の総指揮者' },
  SDBW: { genre: 'アヴァンギャルドメタル', genreEn: 'Avant-garde Metal', persona: '真夜中の発明家' },
  SIHM: { genre: '正統派ヘヴィメタル', genreEn: 'Traditional Heavy Metal', persona: '鋼鉄の兄貴分' },
  SIHW: { genre: 'グラムメタル', genreEn: 'Glam Metal', persona: '週末の主役' },
  SIBM: { genre: 'メタルコア', genreEn: 'Metalcore', persona: '鉄壁のキャプテン' },
  SIBW: { genre: 'スラッシュメタル', genreEn: 'Thrash Metal', persona: '最高速の切り込み隊長' },
  CDHM: { genre: 'ゴシックメタル', genreEn: 'Gothic Metal', persona: '薔薇園の墓守' },
  CDHW: { genre: 'ブラックゲイズ', genreEn: 'Blackgaze', persona: '白昼夢の迷い人' },
  CDBM: { genre: 'プログレッシブメタル', genreEn: 'Progressive Metal', persona: '迷宮の建築家' },
  CDBW: { genre: 'ブラックメタル', genreEn: 'Black Metal', persona: '凍土の隠者' },
  CIHM: { genre: 'ドゥームメタル', genreEn: 'Doom Metal', persona: '動かざる守護者' },
  CIHW: { genre: 'ストーナーメタル', genreEn: 'Stoner Metal', persona: '砂漠の昼寝番' },
  CIBM: { genre: 'インダストリアルメタル', genreEn: 'Industrial Metal', persona: '深夜の機械技師' },
  CIBW: { genre: 'デスメタル', genreEn: 'Death Metal', persona: '沈黙の解体屋' },
};
