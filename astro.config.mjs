import { defineConfig } from 'astro/config';

// 公開先が決まったら環境変数で渡す。
//   SITE_URL  例: https://example.com   (SNS用画像の絶対URLに必要)
//   BASE_PATH 例: /hmti                 (サブディレクトリで公開する場合)
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
