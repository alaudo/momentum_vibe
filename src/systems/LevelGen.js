import seedrandom from 'seedrandom';
import { TILE, GRID_WIDTH, GRID_HEIGHT, TILE_SIZE } from '../constants.js';

export default class LevelGen {
  constructor(seed = 'default-1', difficulty = 1) {
    const parts = seed.split('-');
    this.seedName = parts[0] || 'default';
    this.difficulty = parseInt(parts[1]) || difficulty;
    this.rng = seedrandom(seed);
  }

  rand() {
    return this.rng();
  }

  randInt(min, max) {
    return Math.floor(this.rand() * (max - min + 1)) + min;
  }

  randChance(probability) {
    return this.rand() < probability;
  }

  generate() {
    const W = GRID_WIDTH;
    const H = GRID_HEIGHT;
    const diff = Math.max(1, Math.min(5, this.difficulty));

    const tilemap = Array.from({ length: H }, () => new Array(W).fill(TILE.GROUND));

    // Border walls
    for (let x = 0; x < W; x++) {
      tilemap[0][x] = TILE.WALL;
      tilemap[H - 1][x] = TILE.WALL;
    }
    for (let y = 0; y < H; y++) {
      tilemap[y][0] = TILE.WALL;
      tilemap[y][W - 1] = TILE.WALL;
    }

    const hazardCount = diff * 15;
    const waterCount = diff * 8;
    const spikeCount = diff * 10;
    const fanCount = diff * 4;
    const streamCount = diff * 4;
    const bouncerCount = diff * 3;
    const modPadCount = diff * 5;
    const sandCount = diff * 6;
    const wallClusterCount = diff * 3;

    const safeZone = 5;
    const cx = Math.floor(W / 2);
    const cy = Math.floor(H / 2);

    const isSafe = (tx, ty) => {
      return Math.abs(tx - cx) < safeZone && Math.abs(ty - cy) < safeZone;
    };

    // Place wall clusters
    for (let i = 0; i < wallClusterCount; i++) {
      const wx = this.randInt(2, W - 3);
      const wy = this.randInt(2, H - 3);
      if (!isSafe(wx, wy)) {
        const len = this.randInt(2, 5);
        const horiz = this.randChance(0.5);
        for (let j = 0; j < len; j++) {
          const tx = horiz ? wx + j : wx;
          const ty = horiz ? wy : wy + j;
          if (tx > 0 && tx < W - 1 && ty > 0 && ty < H - 1) {
            tilemap[ty][tx] = TILE.WALL;
          }
        }
      }
    }

    const placeTile = (type, count, avoidSafe = true) => {
      let placed = 0;
      let attempts = 0;
      while (placed < count && attempts < count * 20) {
        attempts++;
        const tx = this.randInt(2, W - 3);
        const ty = this.randInt(2, H - 3);
        if (tilemap[ty][tx] === TILE.GROUND && (!avoidSafe || !isSafe(tx, ty))) {
          tilemap[ty][tx] = type;
          placed++;
        }
      }
    };

    placeTile(TILE.ABYSS, hazardCount);
    placeTile(TILE.WATER, waterCount);
    placeTile(TILE.SPIKES, spikeCount);
    placeTile(TILE.SAND, sandCount);
    placeTile(TILE.FAN_UP, Math.floor(fanCount / 4));
    placeTile(TILE.FAN_DOWN, Math.floor(fanCount / 4));
    placeTile(TILE.FAN_LEFT, Math.floor(fanCount / 4));
    placeTile(TILE.FAN_RIGHT, Math.floor(fanCount / 4));
    placeTile(TILE.STREAM_UP, Math.floor(streamCount / 4));
    placeTile(TILE.STREAM_DOWN, Math.floor(streamCount / 4));
    placeTile(TILE.STREAM_LEFT, Math.floor(streamCount / 4));
    placeTile(TILE.STREAM_RIGHT, Math.floor(streamCount / 4));
    placeTile(TILE.BOUNCER_ROUND, bouncerCount);
    placeTile(TILE.BOUNCER_SQUARE, Math.floor(bouncerCount / 2));
    placeTile(TILE.MOD_PAD_PLUS1, Math.floor(modPadCount / 4));
    placeTile(TILE.MOD_PAD_MINUS1, Math.floor(modPadCount / 4));
    placeTile(TILE.MOD_PAD_PLUS2, Math.floor(modPadCount / 4));
    placeTile(TILE.MOD_PAD_MINUS2, Math.floor(modPadCount / 4));

    const centerX = Math.floor(W / 2);
    const centerY = Math.floor(H / 2);
    const playerPositions = [
      { x: centerX * TILE_SIZE + TILE_SIZE / 2, y: centerY * TILE_SIZE + TILE_SIZE / 2 },
      { x: (centerX - 2) * TILE_SIZE + TILE_SIZE / 2, y: centerY * TILE_SIZE + TILE_SIZE / 2 },
    ];

    const enemyCount = 2 + diff * 2;
    const enemyBalls = [];
    let enemyAttempts = 0;
    while (enemyBalls.length < enemyCount && enemyAttempts < enemyCount * 30) {
      enemyAttempts++;
      const ex = this.randInt(3, W - 4);
      const ey = this.randInt(3, H - 4);
      if (Math.abs(ex - centerX) < 8 && Math.abs(ey - centerY) < 8) continue;
      if (tilemap[ey][ex] !== TILE.GROUND) continue;

      const weight = this.randInt(
        Math.max(1, diff - 1),
        Math.min(12, diff * 2 + 2)
      );
      enemyBalls.push({
        x: ex * TILE_SIZE + TILE_SIZE / 2,
        y: ey * TILE_SIZE + TILE_SIZE / 2,
        weight,
      });
    }

    return { tilemap, playerPositions, enemyBalls };
  }
}
