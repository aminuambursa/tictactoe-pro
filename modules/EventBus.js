/**
 * EVENT BUS MODULE
 * Pub/sub event system that decouples all modules from each other.
 * Modules communicate exclusively through events — no direct imports needed.
 *
 * Usage:
 *   EventBus.on('game:move', handler)
 *   EventBus.emit('game:move', { cell: 4, player: 'X' })
 *   EventBus.off('game:move', handler)
 */
const EventBus = (() => {
  const _listeners = {};

  return {
    /**
     * Subscribe to an event.
     * @param {string} event
     * @param {Function} handler
     */
    on(event, handler) {
      if (!_listeners[event]) _listeners[event] = [];
      _listeners[event].push(handler);
    },

    /**
     * Unsubscribe a specific handler from an event.
     * @param {string} event
     * @param {Function} handler
     */
    off(event, handler) {
      if (!_listeners[event]) return;
      _listeners[event] = _listeners[event].filter(h => h !== handler);
    },

    /**
     * Emit an event with optional payload.
     * @param {string} event
     * @param {*} [data]
     */
    emit(event, data) {
      if (!_listeners[event]) return;
      _listeners[event].forEach(h => {
        try { h(data); }
        catch (e) { console.error(`[EventBus] Error in handler for "${event}":`, e); }
      });
    },

    /** Remove all listeners — useful for full reset. */
    clear() {
      Object.keys(_listeners).forEach(k => delete _listeners[k]);
    }
  };
})();
