/**
 * GAME CONFIGURATION MODULE
 * Central source of truth for all game constants and defaults.
 * Edit here to change global behavior without touching logic files.
 */
const GAME_CONFIG = Object.freeze({

  // ── Board ────────────────────────────────────────────────────────────────
  BOARD_SIZES: [3, 4, 5],
  DEFAULT_SIZE: 3,

  /** Consecutive marks required to win per board size */
  WIN_LENGTH: { 3: 3, 4: 4, 5: 4 },

  // ── Game Modes ───────────────────────────────────────────────────────────
  MODES: { PVP: 'pvp', PVE: 'pve' },
  DEFAULT_MODE: 'pvp',

  // ── AI Difficulty ────────────────────────────────────────────────────────
  DIFFICULTY: { EASY: 'easy', MEDIUM: 'medium', HARD: 'hard' },
  DEFAULT_DIFFICULTY: 'medium',

  /** Max minimax search depth per board size × difficulty */
  AI_DEPTH: {
    easy:   { 3: 1,  4: 1,  5: 1  },
    medium: { 3: 3,  4: 3,  5: 2  },
    hard:   { 3: 9,  4: 5,  5: 4  }
  },

  // ── Players ──────────────────────────────────────────────────────────────
  PLAYERS: {
    X: { id: 'X', label: 'Player 1', symbol: 'X' },
    O: { id: 'O', label: 'Player 2', symbol: 'O' }
  },

  // ── Themes ───────────────────────────────────────────────────────────────
  THEMES: ['classic', 'dark', 'neon'],
  DEFAULT_THEME: 'dark',

  // ── Timer ────────────────────────────────────────────────────────────────
  TIMER: { ENABLED: false, DURATION: 15 },

  // ── LocalStorage Keys ────────────────────────────────────────────────────
  STORAGE: {
    SCORES:   'ttt_scores_v1',
    SETTINGS: 'ttt_settings_v1'
  },

  // ── AI move delay (ms) ───────────────────────────────────────────────────
  AI_MOVE_DELAY: 420,

  // ── Animation duration (ms) ─────────────────────────────────────────────
  ANIM_DURATION: 300
});
