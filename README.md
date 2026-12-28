# HMTI — Heavy Metal Type Indicator

32問に答えると、性格を16種類のヘヴィメタルと、1980〜2000年代の実在の名盤1枚に例える診断サイト。静的サイトなのでサーバーは不要。回答は端末内で採点し、送信しない。実在アルバムのジャケットと試聴は Spotify の公式埋め込みで表示する(画像は保存も転載もしない)。

## 動かす

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/ に出力
npm test           # 採点と本文データのテスト
npm run test:e2e   # ビルド後に実ブラウザ(Chrome)で通しテスト
npm run check      # 型チェック
```

## 公開する

`main` に入ると GitHub Actions(`.github/workflows/pages.yml`)が検査し、GitHub Pages の https://micci-nakatani.github.io/hmti/ へ公開する。プルリクエストでは検査だけ走る。

別の場所に置くときは、`dist/` を任意の静的ホスティングに置く。ビルド時に環境変数で公開先を渡す。

| 変数 | 例 | 役割 |
| --- | --- | --- |
| `SITE_URL` | `https://example.com` | SNSのリンクカードと共有URLに使う。**未設定だと共有リンクが localhost になる** |
| `BASE_PATH` | `/hmti` | サブディレクトリで公開する場合だけ |

## 直したいとき

| 変えたいもの | ファイル |
| --- | --- |
| 質問文 | `src/data/questions.ts` |
| 4軸の定義 | `src/data/schema.ts` |
| タイプの本文、実在アルバム | `src/data/types.ts`(アルバムを替えたら `npm run check:albums` でIDを照合) |
| サブジャンル、人物像 | `src/data/identity.ts`(変更後は `npm run art` と `npm run cards`) |
| タイプごとの配色 | `src/data/themes.ts` |
| タイプの絵 | `scripts/art/scenes/<CODE>.mjs`(描き方は `scripts/art/BRIEF.md`) |

絵は外部素材を使わず、SVGの下絵を `scripts/art/paint.mjs` が筆致で塗り直して生成する。

## 採点

各軸8問(両側4問ずつ)、5段階(-2〜+2)。合計が正なら S/D/H/M、負なら C/I/B/W。同点なら、その軸で最後にはっきり答えた向きを採る。
