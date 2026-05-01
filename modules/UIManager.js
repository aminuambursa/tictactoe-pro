/**
 * UI MANAGER MODULE
 * Owns all screen navigation, menu state, and non-board DOM updates.
 * Acts as the "controller" layer — bridges user interactions to GameEngine.
 *
 * Screens: menu | game | scores
 * Modal: win
 */
const UIManager = (() => {

  // ── State ─────────────────────────────────────────────────────────────────
  let _settings = {
    mode:       GAME_CONFIG.DEFAULT_MODE,
    difficulty: GAME_CONFIG.DEFAULT_DIFFICULTY,
    size:       GAME_CONFIG.DEFAULT_SIZE,
    theme:      GAME_CONFIG.DEFAULT_THEME
  };

  // ── Helpers ───────────────────────────────────────────────────────────────

  function $(id)  { return document.getElementById(id); }
  function $$(sel){ return document.querySelectorAll(sel); }

  function _showScreen(name) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $(`screen-${name}`).classList.add('active');
  }

  /** Activate the button in `.btn-{group}` whose `data-{group}` matches `value`. */
  function _setActive(group, value) {
    $$(`.btn-${group}`).forEach(btn => {
      btn.classList.toggle('active', btn.dataset[group] === String(value));
    });
  }

  // ── Score panel ───────────────────────────────────────────────────────────

  function _updateScorePanel(session) {
    $('score-x').textContent     = session.X;
    $('score-o').textContent     = session.O;
    $('score-draws').textContent = session.draws;
  }

  // ── Turn badge ────────────────────────────────────────────────────────────

  function _updateTurnBadge(player) {
    const badge = $('turn-badge');
    badge.textContent = `${player}'s Turn`;
    badge.className   = `turn-badge turn-${player.toLowerCase()}`;

    $$('.player-indicator').forEach(el => el.classList.remove('active-turn'));
    $(`player-${player.toLowerCase()}`).classList.add('active-turn');
  }

  // ── Win modal ─────────────────────────────────────────────────────────────

  function _showWinModal({ winner, isDraw, scores }) {
    const icon = $('win-icon');
    const msg  = $('win-message');
    const stats= $('win-stats');

    if (isDraw) {
      icon.textContent = '🤝';
      msg.textContent  = "It's a Draw!";
    } else {
      icon.textContent = winner === 'X' ? '🥇' : '🏆';
      const name = winner === 'X'
        ? ($('name-x').textContent || 'Player X')
        : ($('name-o').textContent || 'Player O');
      msg.textContent = `${name} Wins!`;
    }

    stats.innerHTML = `
      <span class="stat x-stat">X: ${scores.X}</span>
      <span class="stat draw-stat">Draws: ${scores.draws}</span>
      <span class="stat o-stat">O: ${scores.O}</span>`;

    $('modal-win').style.display     = 'flex';
    $('modal-overlay').style.display = 'block';

    if (!isDraw) _launchConfetti(winner);
  }

  function _hideWinModal() {
    $('modal-win').style.display     = 'none';
    $('modal-overlay').style.display = 'none';
    _clearConfetti();
  }

  // ── Confetti ──────────────────────────────────────────────────────────────

  function _launchConfetti(winner) {
    const container = $('confetti-container');
    const color     = winner === 'X' ? ['#e74c3c', '#c0392b'] : ['#3498db', '#2980b9'];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.cssText = `
        left: ${Math.random() * 100}vw;
        background: ${color[Math.floor(Math.random() * color.length)]};
        animation-delay: ${Math.random() * 0.8}s;
        animation-duration: ${0.8 + Math.random() * 1.2}s;
        width:  ${6 + Math.random() * 8}px;
        height: ${6 + Math.random() * 8}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      `;
      container.appendChild(el);
    }
  }

  function _clearConfetti() {
    $('confetti-container').innerHTML = '';
  }

  // ── All-time scores screen ────────────────────────────────────────────────

  function _renderScoresScreen() {
    const records = ScoreTracker.getAllTime();
    const list    = $('scores-list');

    if (!records.length) {
      list.innerHTML = '<p class="no-scores">No games played yet.</p>';
      return;
    }

    const wins   = records.filter(r => r.winner);
    const xWins  = records.filter(r => r.winner === 'X').length;
    const oWins  = records.filter(r => r.winner === 'O').length;
    const draws  = records.filter(r => !r.winner).length;

    list.innerHTML = `
      <div class="scores-summary">
        <div class="score-card x-card"><span>${xWins}</span><label>X Wins</label></div>
        <div class="score-card draw-card"><span>${draws}</span><label>Draws</label></div>
        <div class="score-card o-card"><span>${oWins}</span><label>O Wins</label></div>
      </div>
      <div class="scores-history">
        <h3>Recent Games</h3>
        <div class="history-list">
          ${records.slice(0, 10).map(r => `
            <div class="history-row">
              <span class="hist-result ${r.winner ? `hist-${r.winner.toLowerCase()}` : 'hist-draw'}">
                ${r.winner ? `${r.winner} Won` : 'Draw'}
              </span>
              <span class="hist-meta">${r.size}×${r.size} · ${r.mode.toUpperCase()}${r.mode === 'pve' ? ` · ${r.difficulty}` : ''}</span>
              <span class="hist-date">${new Date(r.date).toLocaleDateString()}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  // ── Player name labels ────────────────────────────────────────────────────

  function _updatePlayerLabels(mode) {
    $('name-x').textContent = 'Player 1';
    $('name-o').textContent = mode === GAME_CONFIG.MODES.PVE ? 'AI' : 'Player 2';
  }

  // ── Menu sync ─────────────────────────────────────────────────────────────

  function _syncMenu() {
    _setActive('mode', _settings.mode);
    _setActive('diff', _settings.difficulty);
    _setActive('size', String(_settings.size));
    _setActive('theme', _settings.theme);

    const diffSection = $('difficulty-section');
    diffSection.style.display = _settings.mode === GAME_CONFIG.MODES.PVE ? 'block' : 'none';
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    // Load saved settings
    const saved = Storage.get(GAME_CONFIG.STORAGE.SETTINGS, {});
    Object.assign(_settings, saved);

    _syncMenu();

    // ── Menu buttons ──────────────────────────────────────────────────────

    $$('.btn-mode').forEach(btn => {
      btn.addEventListener('click', () => {
        _settings.mode = btn.dataset.mode;
        _syncMenu();
      });
    });

    $$('.btn-diff').forEach(btn => {
      btn.addEventListener('click', () => {
        _settings.difficulty = btn.dataset.diff;
        _syncMenu();
      });
    });

    $$('.btn-size').forEach(btn => {
      btn.addEventListener('click', () => {
        _settings.size = Number(btn.dataset.size);
        _syncMenu();
      });
    });

    $$('.btn-theme').forEach(btn => {
      btn.addEventListener('click', () => {
        _settings.theme = btn.dataset.theme;
        ThemeManager.set(btn.dataset.theme);
        _syncMenu();
      });
    });

    // ── Start game ────────────────────────────────────────────────────────

    $('btn-start').addEventListener('click', () => {
      Storage.set(GAME_CONFIG.STORAGE.SETTINGS, _settings);
      ScoreTracker.resetSession();
      _updatePlayerLabels(_settings.mode);
      _showScreen('game');
      GameEngine.start({
        size:       _settings.size,
        mode:       _settings.mode,
        difficulty: _settings.difficulty
      });
    });

    // ── Back / restart ────────────────────────────────────────────────────

    $('btn-back').addEventListener('click', () => {
      _showScreen('menu');
      ScoreTracker.resetSession();
    });

    $('btn-restart').addEventListener('click', () => {
      _hideWinModal();
      ScoreTracker.resetSession();
      GameEngine.start({
        size:       _settings.size,
        mode:       _settings.mode,
        difficulty: _settings.difficulty
      });
    });

    // ── Win modal buttons ─────────────────────────────────────────────────

    $('btn-play-again').addEventListener('click', () => {
      _hideWinModal();
      GameEngine.reset();
    });

    $('btn-new-game').addEventListener('click', () => {
      _hideWinModal();
      ScoreTracker.resetSession();
      _showScreen('menu');
    });

    // ── Scores screen ─────────────────────────────────────────────────────

    $('btn-scores').addEventListener('click', () => {
      _renderScoresScreen();
      _showScreen('scores');
    });

    $('btn-scores-back').addEventListener('click', () => _showScreen('menu'));

    $('btn-clear-scores').addEventListener('click', () => {
      ScoreTracker.clearAllTime();
      _renderScoresScreen();
    });

    // ── Board cell clicks ──────────────────────────────────────────────────

    EventBus.on('board:cell-click', ({ index }) => {
      GameEngine.playMove(index);
    });

    // ── Game events ───────────────────────────────────────────────────────

    EventBus.on('game:started', ({ currentPlayer }) => {
      _hideWinModal();
      _updateTurnBadge(currentPlayer);
    });

    EventBus.on('game:turn-change', ({ player }) => {
      _updateTurnBadge(player);
    });

    EventBus.on('game:reset', ({ currentPlayer }) => {
      _updateTurnBadge(currentPlayer);
    });

    EventBus.on('game:over', (result) => {
      setTimeout(() => _showWinModal(result), GAME_CONFIG.ANIM_DURATION + 100);
    });

    EventBus.on('scores:updated', ({ session }) => {
      _updateScorePanel(session);
    });
  }

  return { init };
})();
