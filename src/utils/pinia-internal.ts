import {getActivePinia} from 'pinia';

/**
 * 读取已注册的 Pinia store，避免 user ↔ permission 等模块间静态互相 import。
 */
function getRegisteredStore<T>(id: string): T | undefined {
  const pinia = getActivePinia();
  if (!pinia) return undefined;
  const registry = Reflect.get(pinia, '_s') as Map<string, T> | undefined;
  return registry?.get(id);
}

export default getRegisteredStore;
