const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** 公開先のサブディレクトリを考慮したパス。例: url('/quiz/') */
export const url = (path: string) => base + path;
export const typeUrl = (code: string) => url(`/types/${code.toLowerCase()}/`);
export const coverUrl = (code: string, size?: 480) => url(`/covers/${code.toLowerCase()}${size ? `-${size}` : ''}.webp`);
export const cardUrl = (code: string) => url(`/cards/${code.toLowerCase()}.png`);
