import { Preferences } from '@capacitor/preferences';

/** Small JSON wrapper around Capacitor Preferences (device storage; localStorage in the browser). */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key });
    if (value === null) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown): Promise<void> {
    return Preferences.set({ key, value: JSON.stringify(value) });
  },
  remove(key: string): Promise<void> {
    return Preferences.remove({ key });
  },
};
