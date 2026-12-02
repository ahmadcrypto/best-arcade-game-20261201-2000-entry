// Tunables for Penjaga Mercusuar (Lighthouse Keeper): one place for every number
// the game balances on, so a wave or an enemy type is a value change, not a rewrite.

// Logical playfield. The canvas scales to the window; the game always thinks in these units.
export const VIEW_W = 960;
export const VIEW_H = 640;

// The lighthouse stands on its cliff at the right edge; the sea is to its left.
export const LIGHTHOUSE_X = 872;
export const LIGHTHOUSE_TOP = 150;
export const LIGHTHOUSE_BASE = 560;
export const SEA_TOP = 430;
export const SHORE_X = 800;

export const LIVES = 3;
export const BEST_KEY = 'penjaga-mercusuar-best';

// Beam (mouse click): a ray of light from the lamp. Cooldown keeps it a rhythm, not a hose.
export const BEAM_COOLDOWN = 0.22;
export const BEAM_RANGE = 900;
export const BEAM_HIT_WIDTH = 26;

// Sweep (Space): a burst of light around the lighthouse. Charges are scarce on purpose.
export const SWEEP_MAX = 2;
export const SWEEP_RADIUS = 260;
export const SWEEP_DAMAGE = 3;

// Waves: each wave sends more of the sea's creatures, faster, and unlocks new kinds.
export const WAVE_SPAWN_GAP_START = 1.5;
export const WAVE_SPAWN_GAP_MIN = 0.55;
export const WAVE_COUNT_BASE = 6;
export const WAVE_COUNT_STEP = 3;
export const WAVE_BREAK_SECONDS = 2.5;

// Score pays for risk: a kill close to the lighthouse is worth more than a far one.
export const RISK_BONUS_MAX = 2;

// Fixed simulation step, so the game plays the same on any frame rate.
export const STEP = 1 / 60;
