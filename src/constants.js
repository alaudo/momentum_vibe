export const TILE_SIZE = 16;
// INTERNAL_TILE_SIZE: the GDD specifies 10x10 internal units per tile;
// TILE_SIZE scales this to 16 display pixels (TILE_SIZE / INTERNAL_TILE_SIZE = 1.6 scale factor).
export const INTERNAL_TILE_SIZE = 10;
export const GRID_WIDTH = 50;
export const GRID_HEIGHT = 50;
export const WORLD_WIDTH = TILE_SIZE * GRID_WIDTH;
export const WORLD_HEIGHT = TILE_SIZE * GRID_HEIGHT;
export const BALL_RADIUS = 7;

export const WEIGHT_CLASS = {
  FLYING: 1,
  WOODEN: 2,
  HARD: 3
};

export function getWeightClass(weight) {
  if (weight <= 4) return WEIGHT_CLASS.FLYING;
  if (weight <= 8) return WEIGHT_CLASS.WOODEN;
  return WEIGHT_CLASS.HARD;
}

export function getMass(weight) {
  return weight * 0.5;
}

export function getFriction(weight) {
  if (weight <= 4) return 0.005;
  if (weight <= 8) return 0.05;
  return 0.1;
}

export function getRestitution(weight) {
  if (weight <= 4) return 0.9;
  if (weight <= 8) return 0.5;
  return 0.3;
}

export const FORCE_MAX = 100;
export const FORCE_REPLENISH_AMOUNT = 20;
export const FORCE_REPLENISH_EVERY = 3;
export const FORCE_BASE_COST = 5;

export const TILE = {
  EMPTY: 0,
  GROUND: 1,
  ABYSS: 2,
  WATER: 3,
  SPIKES: 4,
  FAN_UP: 5,
  FAN_DOWN: 6,
  FAN_LEFT: 7,
  FAN_RIGHT: 8,
  STREAM_UP: 9,
  STREAM_DOWN: 10,
  STREAM_LEFT: 11,
  STREAM_RIGHT: 12,
  SAND: 13,
  MOD_PAD_PLUS1: 14,
  MOD_PAD_MINUS1: 15,
  MOD_PAD_PLUS2: 16,
  MOD_PAD_MINUS2: 17,
  BOUNCER_ROUND: 18,
  BOUNCER_SQUARE: 19,
  WALL: 20,
};

export const COLORS = {
  GROUND: 0x8B7355,
  SAND: 0xC2A46B,
  ABYSS: 0x1a1a2e,
  WATER: 0x1e6091,
  SPIKES: 0x888888,
  FAN: 0x4ecdc4,
  STREAM: 0x48cae4,
  WALL: 0x555555,
  BOUNCER: 0xff6b9d,
  MOD_PAD_PLUS: 0x44cf6c,
  MOD_PAD_MINUS: 0xff4444,
  PLAYER_BALL: 0x00ff88,
  ENEMY_BALL: 0xff4444,
  TRAJECTORY: 0xffffff,
  FORCE_HIGH: 0x44cf6c,
  FORCE_MED: 0xffcc00,
  FORCE_LOW: 0xff4444,
};

export function getSpikeHealth(weight) {
  if (weight <= 2) return 1;
  if (weight <= 4) return 2;
  if (weight <= 8) return 3;
  return Infinity;
}

export const GAME_MODE = {
  ROGUE: 'rogue',
  SKIRMISH: 'skirmish',
  PVP: 'pvp',
  CAMPAIGN: 'campaign',
};

export const MISSION_TYPE = {
  CLEAR_BOARD: 'clear_board',
  PRECISION_STRIKE: 'precision_strike',
  EFFICIENCY_EXPERT: 'efficiency_expert',
  PACIFIST_SURVIVAL: 'pacifist_survival',
  CHAIN_REACTION: 'chain_reaction',
  WEIGHT_WATCHER: 'weight_watcher',
  ESCORT: 'escort',
  ENVIRONMENTALIST: 'environmentalist',
  TIME_ATTACK: 'time_attack',
  PINBALL_WIZARD: 'pinball_wizard',
};
