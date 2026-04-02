import {regexUrl} from '@/utils/index';

/** 与 RuoYi-Vue3 `getNormalPath` 一致，拼接菜单路径用 */
export function getNormalPath(p: string): string {
  if (!p || p === 'undefined') {
    return p;
  }
  const res = p.replace('//', '/');
  if (res[res.length - 1] === '/') {
    return res.slice(0, res.length - 1);
  }
  return res;
}

export function isHttp(url: string): boolean {
  return regexUrl.test(url);
}
