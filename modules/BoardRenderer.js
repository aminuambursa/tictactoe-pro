/**
 * BOARD RENDERER MODULE
 * Owns all DOM manipulation for the game board.
 * Listens to EventBus for state changes — never calls GameEngine directly.
 *
 * Events consumed:
 *   game:started      — builds the board grid
 *   game:move         — marks a cell
 *   game:over         — highlights the winning line
 *   game:reset        — clears all marks
 *
 * Events emitted:
 *   board:cell-click  — { index }  (when a cell is clicked by the human)
 */
const BoardRenderer = (() => {

  const _el = () => document.getElementById('game-board');
  let _size = 3;
  let _cells = [];  // array of <button> elements
  let _blocked = false;

  // ── Build ─────────────────────────────────────────────────────────────────

  function _build(size) {
    _size    = size;
    _blocked = false;
    const board = _el();
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    board.className = `game-board board-${size}`;

    _cells = [];
    for (let i = 0; i < size * size; i++) {
      const btn = document.createElement('button');
      btn.className = 'cell';
      btn.dataset.index = i;
      btn.setAttribute('aria-label', `Cell ${i + 1}`);
      btn.addEventListener('click', () => {
        if (!_blocked) EventBus.emit('board:cell-click', { index: i });
      });
      board.appendChild(btn);
      _cells.push(btn);
    }
  }

  // ── Mark ──────────────────────────────────────────────────────────────────

  function _mark(index, player) {
    const cell = _cells[index];
    if (!cell) return;
    cell.textContent = player;
    cell.classList.add('marked', `marked-${player.toLowerCase()}`);
    cell.disabled = true;

    // Bounce-in animation
    cell.classList.remove('pop');
    void cell.offsetWidth; // reflow
    cell.classList.add('pop');
  }

  // ── Highlight win line ────────────────────────────────────────────────────

  function _highlightLine(line) {
    if (!line) return;
    line.forEach(idx => {
      _cells[idx].classList.add('winning-cell');
    });
    _blocked = true;
  }

  // ── Clear ─────────────────────────────────────────────────────────────────

  function _clear() {
    _blocked = false;
    _cells.forEach(cell => {
      cell.textContent = '';
      cell.className = 'cell';
      cell.disabled = false;
    });
  }

  // ── Event wiring ──────────────────────────────────────────────────────────

  EventBus.on('game:started', ({ size }) => _build(size));

  EventBus.on('game:move', ({ index, player }) => _mark(index, player));

  EventBus.on('game:over', ({ line }) => {
    _blocked = true;
    _highlightLine(line);
    _cells.forEach(cell => { cell.disabled = true; });
  });

  EventBus.on('game:reset', ({ board }) => {
    _clear();
    // Re-enable all cells
    _cells.forEach((cell, i) => {
      cell.disabled = false;
    });
  });

  // Lock board while AI is thinking (between turn-change and next move)
  EventBus.on('game:turn-change', () => { /* cells remain enabled for human */ });

  return {
    /** Block/unblock all cell clicks programmatically. */
    setBlocked(v) { _blocked = v; }
  };
})();
