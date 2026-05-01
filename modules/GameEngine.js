/**
 * GAME ENGINE MODULE
 * Owns all mutable game state and enforces the rules of play.
 * Communicates only through EventBus — never touches the DOM.
 *
 * Events emitted:
 *   game:started      — new game initialised
 *   game:move         — { index, player }
 *   game:turn-change  — { player }
 *   game:over         — { winner, line, isDraw, scores }
 *   game:reset        — board cleared for next round
 *
 * Events consumed:
 *   (none — driven by UIManager calling engine methods directly)
 */
const GameEngine = (() => {

  // ── Private State ────────────────────────────────────────────────────────
  let _board      = [];
  let _size       = 3;
  let _winLen     = 3;
  let _mode       = GAME_CONFIG.MODES.PVP;
  let _difficulty = GAME_CONFIG.DEFAULT_DIFFICULTY;
  let _current    = 'X';
  let _aiMark     = 'O';
  let _active     = false;
  let _aiTimer    = null;

  // ── Internal helpers ─────────────────────────────────────────────────────

  function _emptyBoard(size) {
    return Array(size * size).fill(null);
  }

  function _switchPlayer() {
    _current = _current === 'X' ? 'O' : 'X';
    EventBus.emit('game:turn-change', { player: _current });
  }

  function _checkAndFinish() {
    const result = WinDetector.check(_board, _size, _winLen);
    if (result.winner || result.isDraw) {
      _active = false;
      ScoreTracker.record(result.winner, _mode, _difficulty, _size);
      EventBus.emit('game:over', {
        winner: result.winner,
        line:   result.line,
        isDraw: result.isDraw,
        scores: ScoreTracker.getSession()
      });
      return true;
    }
    return false;
  }

  function _scheduleAI() {
    if (_aiTimer) clearTimeout(_aiTimer);
    _aiTimer = setTimeout(() => {
      if (!_active || _current !== _aiMark) return;
      const move = AIPlayer.getBestMove(
        [..._board], _aiMark, _difficulty, _size, _winLen
      );
      engine.playMove(move);
    }, GAME_CONFIG.AI_MOVE_DELAY);
  }

  // ── Public API ────────────────────────────────────────────────────────────

  const engine = {
    /**
     * Initialise / restart with the provided settings.
     * @param {{ size, mode, difficulty, startPlayer }} opts
     */
    start({ size = 3, mode = 'pvp', difficulty = 'medium', startPlayer = 'X' } = {}) {
      if (_aiTimer) clearTimeout(_aiTimer);

      _size       = size;
      _winLen     = GAME_CONFIG.WIN_LENGTH[size];
      _mode       = mode;
      _difficulty = difficulty;
      _current    = startPlayer;
      _aiMark     = 'O';
      _board      = _emptyBoard(size);
      _active     = true;

      EventBus.emit('game:started', {
        board: [..._board], size, mode, difficulty,
        currentPlayer: _current, winLen: _winLen
      });

      if (_mode === GAME_CONFIG.MODES.PVE && _current === _aiMark) {
        _scheduleAI();
      }
    },

    /**
     * Attempt to play a move at `index`.
     * Silently ignored if the cell is occupied or the game is over.
     * @param {number} index
     */
    playMove(index) {
      if (!_active || _board[index] !== null) return;

      _board[index] = _current;
      EventBus.emit('game:move', { index, player: _current, board: [..._board] });

      if (!_checkAndFinish()) {
        _switchPlayer();
        if (_mode === GAME_CONFIG.MODES.PVE && _current === _aiMark) {
          _scheduleAI();
        }
      }
    },

    /** Reset the board for another round with the same settings. */
    reset() {
      if (_aiTimer) clearTimeout(_aiTimer);
      _board   = _emptyBoard(_size);
      _active  = true;
      _current = 'X';
      EventBus.emit('game:reset', { board: [..._board], currentPlayer: _current });
      if (_mode === GAME_CONFIG.MODES.PVE && _current === _aiMark) {
        _scheduleAI();
      }
    },

    /** Returns a snapshot of the current state (read-only). */
    getState() {
      return {
        board:      [..._board],
        size:       _size,
        winLen:     _winLen,
        mode:       _mode,
        difficulty: _difficulty,
        current:    _current,
        active:     _active
      };
    },

    isActive() { return _active; }
  };

  return engine;
})();
