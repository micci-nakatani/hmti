/** HMTI のロゴ。フォントは使わず、両端が牙になる字形を直接描いている。箱は 284 x 150。 */
const L = {
  H: 'M0 0L30 0L25 11L25 41L45 35L45 11L40 0L70 0L65 11L65 90L70 101L40 101L45 90L45 55L25 61L25 88L7 150L5 88L5 11Z',
  M: 'M77 101L83 90L83 11L77 0L106 0L126 44L146 0L175 0L169 11L169 90L175 101L143 101L149 90L149 45L126 96L103 45L103 90L109 101Z',
  T: 'M180 0L252 0L247 30L239 21L227 21L227 90L233 101L199 101L205 90L205 21L193 21L185 30Z',
  I: 'M258 0L288 0L283 11L283 88L281 150L263 88L263 11Z',
};
export const HMTI_PATH = Object.values(L).join('');
export const HMTI_BOX = { w: 288, h: 150 };

/** node scripts/art/brand.mjs でロゴとファビコンを書き出す */
if (process.argv[1]?.endsWith('brand.mjs')) {
  const { writeFileSync } = await import('node:fs');
  const { textLine } = await import('./logo.mjs');
  const sub = await textLine('Heavy Metal Type Indicator', 'metal-mania', { x: 144, y: 146, size: 25.5 });
  const chrome = '<linearGradient id="hm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#bfe9df"/><stop offset=".345" stop-color="#0f4a52"/><stop offset=".42" stop-color="#e7563a"/><stop offset=".68" stop-color="#ffd24a"/><stop offset="1" stop-color="#fff6cf"/></linearGradient>';
  const mark = (d) => `<path d="${d}" transform="translate(3.4 4.6)" fill="#04161f" stroke="#04161f" stroke-width="13"/><path d="${d}" fill="#04161f" stroke="#04161f" stroke-width="12"/><path d="${d}" fill="#fff3c4" stroke="#fff3c4" stroke-width="3.6"/><path d="${d}" fill="url(#hm)"/>`;
  const out = (p, s) => writeFileSync(new URL(`../../public/${p}`, import.meta.url), s);
  out('logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -12 316 176"><defs>${chrome}</defs><g stroke-linejoin="miter" stroke-miterlimit="5">${mark(HMTI_PATH)}</g><path d="${sub}" fill="#04161f" stroke="#04161f" stroke-width="7" stroke-linejoin="round"/><path d="${sub}" fill="#fff3c4"/></svg>`);
  out('logo-small.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 150"><path d="${HMTI_PATH}" fill="#fff3c4"/></svg>`);
  out('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#0a2a31"/><circle cx="32" cy="32" r="26" fill="none" stroke="#ffd24a" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="none" stroke="#ffd24a" stroke-width="1.5"/><path transform="translate(14.5 17.5) scale(.5)" d="${L.H}" fill="#ffd24a"/></svg>`);
}
