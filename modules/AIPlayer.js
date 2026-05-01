/**
 * AI PLAYER MODULE
 * Provides three pluggable difficulty strategies via a unified interface.
 *
 *  Easy   — random empty cell
 *  Medium — wins if possible, blocks opponent win, else random
 *  Hard   — minimax with alpha-beta pruning + depth limiting
 *
 * Inputs:  board (flat array), current player marker, game config
 * Outputs: cell index (number)
 *
 * No DOM, no events — pure computation.
 */
const AIPlayer = (() => {

  // ── Helpers ──────────────────────────────────────────────────────────────

  function emptyCells(board) {
    return board.reduce((acc, v, i) => { if (v === null) acc.push(i); return acc; }, []);
  }

  function opponent(player) {
    return player === 'X' ? 'O' : 'X';
  }

  // ── Easy Strategy ────────────────────────────────────────────────────────

  function _easy(board) {
    const empty = emptyCells(board);
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // ── Medium Strategy ──────────────────────────────────────────────────────

  function _medium(board, aiMark, size, winLen) {
    const opp = opponent(aiMark);
    const lines = WinDetector.getLines(size, winLen);

    // Win immediately if possible
    for (const line of lines) {
      const aiCount  = line.filter(i => board[i] === aiMark).length;
      const empty    = line.filter(i => board[i] === null);
      if (aiCount === winLen - 1 && empty.length === 1) return empty[0];
    }

    // Block opponent's winning move
    for (const line of lines) {
      const oppCount = line.filter(i => board[i] === opp).length;
      const empty    = line.filter(i => board[i] === null);
      if (oppCount === winLen - 1 && empty.length === 1) return empty[0];
    }

    // Prefer center on 3×3
    if (size === 3 && board[4] === null) return 4;

    return _easy(board);
  }

  // ── Hard Strategy (Minimax + α-β pruning) ────────────────────────────────

  /**
   * Score a terminal or depth-limited position heuristically.
   * Used when depth limit is reached before a terminal state.
   */
  function _heuristic(board, aiMark, size, winLen) {
    const opp = opponent(aiMark);
    const lines = WinDetector.getLines(size, winLen);
    let score = 0;

    for (const line of lines) {
      const aiCount  = line.filter(i => board[i] === aiMark).length;
      const oppCount = line.filter(i => board[i] === opp).length;
      if (aiCount > 0 && oppCount === 0) score += Math.pow(10, aiCount);
      if (oppCount > 0 && aiCount === 0) score -= Math.pow(10, oppCount);
    }
    return score;
  }

  function _minimax(board, depth, maxDepth, isMax, aiMark, size, winLen, alpha, beta) {
    const { winner, isDraw } = WinDetector.check(board, size, winLen);

    if (winner === aiMark)          return 1000 + depth;   // win sooner = better
    if (winner === opponent(aiMark))return -(1000 + depth);
    if (isDraw)                     return 0;
    if (depth >= maxDepth)          return _heuristic(board, aiMark, size, winLen);

    const empty = emptyCells(board);
    const mark  = isMax ? aiMark : opponent(aiMark);

    if (isMax) {
      let best = -Infinity;
      for (const idx of empty) {
        board[idx] = mark;
        const val = _minimax(board, depth + 1, maxDepth, false, aiMark, size, winLen, alpha, beta);
        board[idx] = null;
        best = Math.max(best, val);
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (const idx of empty) {
        board[idx] = mark;
        const val = _minimax(board, depth + 1, maxDepth, true, aiMark, size, winLen, alpha, beta);
        board[idx] = null;
        best = Math.min(best, val);
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function _hard(board, aiMark, size, winLen, maxDepth) {
    const empty = emptyCells(board);
    if (empty.length === 0) return -1;

    // On first move of a large board pick center/near-center for speed
    if (empty.length === size * size) {
      const center = Math.floor((size * size) / 2);
      return center;
    }

    let bestVal  = -Infinity;
    let bestMove = empty[0];

    for (const idx of empty) {
      board[idx] = aiMark;
      const val = _minimax(board, 0, maxDepth, false, aiMark, size, winLen, -Infinity, Infinity);
      board[idx] = null;
      if (val > bestVal) { bestVal = val; bestMove = idx; }
    }
    return bestMove;
  }

  // ── Public API ────────────────────────────────────────────────────────────

  return {
    /**
     * Compute the AI's next move.
     *
     * @param {(string|null)[]} board     Current board state (flat)
     * @param {string}          aiMark    'X' or 'O'
     * @param {string}          difficulty 'easy' | 'medium' | 'hard'
     * @param {number}          size      Board dimension
     * @param {number}          winLen    Winning run length
     * @returns {number}  Cell index to play
     */
    getBestMove(board, aiMark, difficulty, size, winLen) {
      const maxDepth = GAME_CONFIG.AI_DEPTH[difficulty][size];

      switch (difficulty) {
        case GAME_CONFIG.DIFFICULTY.EASY:
          return _easy(board);
        case GAME_CONFIG.DIFFICULTY.MEDIUM:
          return _medium(board, aiMark, size, winLen);
        case GAME_CONFIG.DIFFICULTY.HARD:
          return _hard([...board], aiMark, size, winLen, maxDepth);
        default:
          return _easy(board);
      }
    }
  };
})();
