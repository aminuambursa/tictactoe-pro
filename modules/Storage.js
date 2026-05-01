/**
 * STORAGE MODULE
 * Thin, safe wrapper around localStorage.
 * Isolates all persistence logic so swapping the backend is a one-file change.
 *
 * Outputs: typed JS values (auto JSON parse/stringify).
 */
const Storage = (() => {
  const _available = (() => {
    try { localStorage.setItem('_test', '1'); localStorage.removeItem('_test'); return true; }
    catch { return false; }
  })();

  return {
    /**
     * Persist a value under key.
     * @param {string} key
     * @param {*} value  — any JSON-serialisable value
     */
    set(key, value) {
      if (!_available) return;
      try { localStorage.setItem(key, JSON.stringify(value)); }
      catch (e) { console.warn('[Storage] set failed:', e); }
    },

    /**
     * Retrieve a persisted value, or `defaultValue` if absent.
     * @param {string} key
     * @param {*} [defaultValue=null]
     */
    get(key, defaultValue = null) {
      if (!_available) return defaultValue;
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? defaultValue : JSON.parse(raw);
      } catch { return defaultValue; }
    },

    /** Remove a single key. */
    remove(key) {
      if (_available) localStorage.removeItem(key);
    },

    /** Wipe all keys belonging to this app (those matching a prefix). */
    clearAll(prefix = 'ttt_') {
      if (!_available) return;
      Object.keys(localStorage)
        .filter(k => k.startsWith(prefix))
        .forEach(k => localStorage.removeItem(k));
    }
  };
})();
