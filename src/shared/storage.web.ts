/** Fallback web: expo-secure-store no existe en el navegador. */
export const storage = {
  async get(key: string) {
    return globalThis.localStorage?.getItem(key) ?? null;
  },
  async set(key: string, value: string) {
    globalThis.localStorage?.setItem(key, value);
  },
  async del(key: string) {
    globalThis.localStorage?.removeItem(key);
  },
};
