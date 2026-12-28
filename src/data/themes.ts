import type { TypeCode } from './schema.ts';

export interface Theme {
  /** ページの地色と、その上の文字 */
  ground: string;
  onGround: string;
  /** 帯の色と、その上の文字 */
  obi: string;
  onObi: string;
}

const LIGHT = '#fff8e6';

/** 各タイプの配色はジャケットの絵から採っている */
export const THEMES: Record<TypeCode, Theme> = {
  SDHM: { ground: '#2a1f5c', onGround: LIGHT, obi: '#ffcf3f', onObi: '#2a0d3c' },
  SDHW: { ground: '#16352a', onGround: LIGHT, obi: '#f2a13a', onObi: '#14241b' },
  SDBM: { ground: '#14204a', onGround: LIGHT, obi: '#d9b660', onObi: '#0f1733' },
  SDBW: { ground: '#0f4a4e', onGround: LIGHT, obi: '#ff86b2', onObi: '#2c0a20' },
  SIHM: { ground: '#2a3442', onGround: LIGHT, obi: '#ff7a3d', onObi: '#1b0f0c' },
  SIHW: { ground: '#5a0f3c', onGround: LIGHT, obi: '#3fd0c9', onObi: '#3a0626' },
  SIBM: { ground: '#0d3f4b', onGround: LIGHT, obi: '#f3f6f4', onObi: '#a3161c' },
  SIBW: { ground: '#35400f', onGround: LIGHT, obi: '#c9e534', onObi: '#1e2408' },
  CDHM: { ground: '#3a1c3e', onGround: LIGHT, obi: '#cfd3e2', onObi: '#4a0f24' },
  // 16枚で唯一の明るい絵なので、地色も明るい
  CDHW: { ground: '#f4d5cc', onGround: '#3d2747', obi: '#fff4d6', onObi: '#713a60' },
  CDBM: { ground: '#1d2a63', onGround: LIGHT, obi: '#6fd0ae', onObi: '#101a44' },
  CDBW: { ground: '#1a2733', onGround: LIGHT, obi: '#dbe7ee', onObi: '#0c141b' },
  CIHM: { ground: '#33402f', onGround: LIGHT, obi: '#c8bd97', onObi: '#1f271c' },
  CIHW: { ground: '#5a2a14', onGround: LIGHT, obi: '#f0b52f', onObi: '#3d1a0c' },
  CIBM: { ground: '#26282b', onGround: LIGHT, obi: '#f5c518', onObi: '#17181a' },
  CIBW: { ground: '#33261a', onGround: LIGHT, obi: '#b5c33b', onObi: '#221409' },
};
