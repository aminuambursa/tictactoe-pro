/**
 * THEME MANAGER MODULE
 * Applies CSS themes by toggling a data-theme attribute on <body>.
 * All visual differences live in CSS; this module only drives the selector.
 *
 * Persists the user's choice via Storage.
 */
const ThemeManager = (() => {

  const _key = GAME_CONFIG.STORAGE.SETTINGS;

  function _apply(theme) {
    document.body.dataset.theme = theme;
  }

  return {
    /**
     * Activate a theme and persist it.
     * @param {string} theme  One of GAME_CONFIG.THEMES
     */
    set(theme) {
      if (!GAME_CONFIG.THEMES.includes(theme)) return;
      _apply(theme);
      const settings = Storage.get(_key, {});
      settings.theme = theme;
      Storage.set(_key, settings);
    },

    /** Load the saved theme (or default) on startup. */
    init() {
      const settings = Storage.get(_key, {});
      const theme    = settings.theme || GAME_CONFIG.DEFAULT_THEME;
      _apply(theme);
      return theme;
    },

    getCurrent() {
      return document.body.dataset.theme || GAME_CONFIG.DEFAULT_THEME;
    }
  };
})();
