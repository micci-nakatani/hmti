/** 載せているアルバムの Spotify ID が正しい作品を指し、今も再生できるかを、公式の埋め込みページで照合する。 */
import { TYPES } from '../src/data/types.ts';

const norm = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').toLowerCase().replace(/\bii\b/g, '2').replace(/\b(pt|part)\b/g, '').replace(/[^a-z0-9]/g, '');
const albums = Object.values(TYPES).flatMap((t) => [t.album, ...t.next]);
const queue = [...albums];
let bad = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let a; (a = queue.shift()); ) {
    const name = `${a.artist} / ${a.title}`;
    const html = await (await fetch(`https://open.spotify.com/embed/album/${a.spotifyId}`)).text();
    const json = /<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s.exec(html);
    const e = json && JSON.parse(json[1]).props?.pageProps?.state?.data?.entity;
    if (!e || norm(e.subtitle) !== norm(a.artist) || !norm(e.name).includes(norm(a.title))) {
      bad++;
      console.log(`NG   ${name} → ${e ? `${e.subtitle} / ${e.name}` : '表示できない'}`);
      continue;
    }
    const ok = e.trackList.filter((t) => t.isPlayable).length;
    if (ok < e.trackList.length) console.log(`注意 ${name}: 再生できるのは ${e.trackList.length}曲中 ${ok}曲`);
  }
}));
console.log(`${albums.length}枚中 ${albums.length - bad}枚が一致`);
process.exitCode = bad ? 1 : 0;
