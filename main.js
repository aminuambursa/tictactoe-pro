/**
 * MAIN — Application bootstrap
 *
 * Wires up all modules and starts the app.
 * Load order matters: config → utilities → logic → UI.
 * All cross-module communication happens through EventBus after this point.
 */
(function bootstrap() {
  // Apply saved theme before first paint to avoid flash
  const savedTheme = ThemeManager.init();

  // Sync the active theme button in the menu to the saved value
  document.querySelectorAll('.btn-theme').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === savedTheme);
  });

  // Initialise UI (attaches all DOM event listeners)
  UIManager.init();

  // Debug helper exposed only in dev builds (remove for production)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window._dev = { GameEngine, ScoreTracker, EventBus, Storage };
    console.log('[TicTacToe] Dev mode active. Access internals via window._dev');
  }
})();
