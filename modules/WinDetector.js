/**
 * WIN DETECTOR MODULE
 * Pure, stateless functions for checking win/draw conditions.
 * No DOM, no state — only data in, result out.
 * Can be unit-tested in isolation.
 *
 * Inputs:  board (flat array), boardSize, winLength
 * Outputs: { winner: 'X'|'O'|null, line: number[]|null, isDraw: boolean }
 */
const WinDetector = (() => {

  /**
   * Build every possible winning line for a given board.
   * Cached per size so it is computed at most once per board size.
   */
  const _lineCache = {};

  function _buildLines(size, winLen) {
    const key = `${size}_${winLen}`;
    if (_lineCache[key]) return _lineCache[key];

    const lines = [];

    // Rows
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - winLen; c++) {
        const line = [];
        for (let i = 0; i < winLen; i++) line.push(r * size + c + i);
        lines.push(line);
      }
    }

    // Columns
    for (let c = 0; c < size; c++) {
      for (let r = 0; r <= size - winLen; r++) {
        const line = [];
        for (let i = 0; i < winLen; i++) line.push((r + i) * size + c);
        lines.push(line);
      }
    }

    // Diagonals top-left → bottom-right
    for (let r = 0; r <= size - winLen; r++) {
      for (let c = 0; c <= size - winLen; c++) {
        const line = [];
        for (let i = 0; i < winLen; i++) line.push((r + i) * size + (c + i));
        lines.push(line);
      }
    }

    // Diagonals top-right → bottom-left
    for (let r = 0; r <= size - winLen; r++) {
      for (let c = winLen - 1; c < size; c++) {
        const line = [];
        for (let i = 0; i < winLen; i++) line.push((r + i) * size + (c - i));
        lines.push(line);
      }
    }

    _lineCache[key] = lines;
    return lines;
  }

  return {
    /**
     * Check the board for a winner or draw.
     *
     * @param {(string|null)[]} board   Flat cell array, null = empty
     * @param {number}          size    Board dimension (3/4/5)
     * @param {number}          winLen  Consecutive marks needed
     * @returns {{ winner: string|null, line: number[]|null, isDraw: boolean }}
     */
    check(board, size, winLen) {
      const lines = _buildLines(size, winLen);

      for (const line of lines) {
        const first = board[line[0]];
        if (!first) continue;
        if (line.every(idx => board[idx] === first)) {
          return { winner: first, line, isDraw: false };
        }
      }

      const isDraw = board.every(cell => cell !== null);
      return { winner: null, line: null, isDraw };
    },

    /**
     * Expose all possible winning lines — used by the AI heuristic.
     * @param {number} size
     * @param {number} winLen
     */
    getLines(size, winLen) {
      return _buildLines(size, winLen);
    }
  };
})();
