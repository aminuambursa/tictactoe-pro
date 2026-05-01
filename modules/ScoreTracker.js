/**
 * SCORE TRACKER MODULE
 * Manages both in-session scores and persistent best-of records.
 * Uses Storage module for persistence — all other modules read from here.
 *
 * Events emitted:
 *   scores:updated  — { session, allTime }
 */
const ScoreTracker = (() => {

  // Session scores (reset when returning to menu)
  let _session = { X: 0, O: 0, draws: 0 };

  // ── Helpers ──────────────────────────────────────────────────────────────

  function _loadAllTime() {
    return Storage.get(GAME_CONFIG.STORAGE.SCORES, []);
  }

  function _saveAllTime(records) {
    Storage.set(GAME_CONFIG.STORAGE.SCORES, records);
  }

  // ── Public API ────────────────────────────────────────────────────────────

  return {
    /**
     * Record the result of a finished game.
     * Updates session counts and appends to the persistent all-time log.
     *
     * @param {string|null} winner    'X', 'O', or null (draw)
     * @param {string}      mode
     * @param {string}      difficulty
     * @param {number}      size
     */
    record(winner, mode, difficulty, size) {
      if (winner) {
        _session[winner]++;
      } else {
        _session.draws++;
      }

      // Append compact record to persistent store
      const records = _loadAllTime();
      records.unshift({
        winner,
        mode,
        difficulty,
        size,
        date: new Date().toISOString()
      });
      // Keep at most 50 records
      _saveAllTime(records.slice(0, 50));

      EventBus.emit('scores:updated', {
        session: { ..._session },
        allTime: records
      });
    },

    /** Returns current session scores (copy). */
    getSession() {
      return { ..._session };
    },

    /** Returns full persistent history. */
    getAllTime() {
      return _loadAllTime();
    },

    /** Reset session scores (call when returning to menu). */
    resetSession() {
      _session = { X: 0, O: 0, draws: 0 };
      EventBus.emit('scores:updated', {
        session: { ..._session },
        allTime: _loadAllTime()
      });
    },

    /** Wipe all persistent records. */
    clearAllTime() {
      _saveAllTime([]);
      EventBus.emit('scores:updated', { session: { ..._session }, allTime: [] });
    }
  };
})();
