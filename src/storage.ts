// Small synchronous key-value store for settings. Data stays on the phone.
import Storage from 'expo-sqlite/kv-store';

export function getJSON<T>(key: string, fallback: T): T {
  try {
    const s = Storage.getItemSync(key);
    return s == null ? fallback : (JSON.parse(s) as T);
  } catch {
    return fallback;
  }
}

/** False when the phone refused to save. */
export function setJSON(key: string, value: unknown): boolean {
  try {
    Storage.setItemSync(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full or unavailable
  }
}
