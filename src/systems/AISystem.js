import { TILE } from '../constants.js';

export default class AISystem {
  constructor(scene) {
    this.scene = scene;
  }

  calculateShot(enemyBall, playerBalls, tilemap) {
    if (!playerBalls || playerBalls.length === 0) {
      return { angle: Math.random() * Math.PI * 2, power: 0.3 + Math.random() * 0.4 };
    }

    let target = null;
    let minDist = Infinity;
    for (const pb of playerBalls) {
      if (pb.isDead) continue;
      const dx = pb.body.position.x - enemyBall.body.position.x;
      const dy = pb.body.position.y - enemyBall.body.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        target = pb;
      }
    }

    if (!target) {
      return { angle: Math.random() * Math.PI * 2, power: 0.3 };
    }

    const ex = enemyBall.body.position.x;
    const ey = enemyBall.body.position.y;
    const px = target.body.position.x;
    const py = target.body.position.y;

    const TILE_SIZE = 16;
    const scanRange = 5;
    const pTileX = Math.floor(px / TILE_SIZE);
    const pTileY = Math.floor(py / TILE_SIZE);

    let bestHazardDir = null;
    let bestHazardDist = Infinity;

    const hazardTiles = [TILE.ABYSS, TILE.WATER, TILE.SPIKES];
    for (let dy = -scanRange; dy <= scanRange; dy++) {
      for (let dx = -scanRange; dx <= scanRange; dx++) {
        const ty = pTileY + dy;
        const tx = pTileX + dx;
        if (ty < 0 || ty >= tilemap.length || tx < 0 || tx >= tilemap[0].length) continue;
        if (hazardTiles.includes(tilemap[ty][tx])) {
          const hx = tx * TILE_SIZE + TILE_SIZE / 2;
          const hy = ty * TILE_SIZE + TILE_SIZE / 2;
          const hdist = Math.sqrt((hx - px) ** 2 + (hy - py) ** 2);
          if (hdist < bestHazardDist) {
            bestHazardDist = hdist;
            bestHazardDir = { x: hx - px, y: hy - py };
          }
        }
      }
    }

    let angle;
    if (bestHazardDir && bestHazardDist < 100) {
      const toPlayer = Math.atan2(py - ey, px - ex);
      const hazardAngle = Math.atan2(bestHazardDir.y, bestHazardDir.x);
      angle = toPlayer * 0.7 + hazardAngle * 0.3;
    } else {
      angle = Math.atan2(py - ey, px - ex);
    }

    const power = Math.min(1, 0.3 + minDist / 600);

    return { angle, power };
  }
}
