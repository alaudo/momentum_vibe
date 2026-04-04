import { TILE, getWeightClass, WEIGHT_CLASS } from '../constants.js';
import { playHazard, playDeath } from '../audio/ZzFX.js';

export default class HazardSystem {
  constructor(scene, tilemap) {
    this.scene = scene;
    this.tilemap = tilemap;
    this.FAN_FORCE = 0.005;
    this.STREAM_VELOCITY = 2;
    this.spikeHitCooldown = new Map();
  }

  getTileAt(worldX, worldY) {
    const TILE_SIZE = 16;
    const col = Math.floor(worldX / TILE_SIZE);
    const row = Math.floor(worldY / TILE_SIZE);
    if (row < 0 || row >= this.tilemap.length || col < 0 || col >= this.tilemap[0].length) {
      return TILE.WALL;
    }
    return this.tilemap[row][col];
  }

  checkBall(ball) {
    if (ball.isDead) return;

    const x = ball.body.position.x;
    const y = ball.body.position.y;
    const tileType = this.getTileAt(x, y);
    const wc = getWeightClass(ball.weight);

    if (this.spikeHitCooldown.has(ball.id)) {
      const cd = this.spikeHitCooldown.get(ball.id);
      if (cd > 0) {
        this.spikeHitCooldown.set(ball.id, cd - 1);
        return;
      }
    }

    switch (tileType) {
      case TILE.ABYSS:
        if (wc === WEIGHT_CLASS.WOODEN || wc === WEIGHT_CLASS.HARD) {
          ball.isDead = true;
          try { playDeath(); } catch (e) { }
        }
        break;

      case TILE.WATER:
        if (wc === WEIGHT_CLASS.HARD) {
          ball.isDead = true;
          try { playDeath(); } catch (e) { }
        } else if (wc === WEIGHT_CLASS.WOODEN) {
          const vel = ball.body.velocity;
          this.scene.matter.body.setVelocity(ball.body, {
            x: vel.x * 0.85,
            y: vel.y * 0.85,
          });
        }
        break;

      case TILE.SPIKES:
        if (wc !== WEIGHT_CLASS.HARD) {
          const speed = Math.sqrt(ball.body.velocity.x ** 2 + ball.body.velocity.y ** 2);
          if (speed > 0.5) {
            ball.takeSpikeHit();
            this.spikeHitCooldown.set(ball.id, 30);
            try { playHazard(); } catch (e) { }
          }
        }
        break;

      case TILE.SAND:
        {
          const vel = ball.body.velocity;
          this.scene.matter.body.setVelocity(ball.body, {
            x: vel.x * 0.95,
            y: vel.y * 0.95,
          });
        }
        break;

      case TILE.MOD_PAD_PLUS1:
        if (ball.pendingWeightDelta === 0) {
          ball.pendingWeightDelta = 1;
          ball.setFloatingText('+1');
        }
        break;

      case TILE.MOD_PAD_MINUS1:
        if (ball.pendingWeightDelta === 0) {
          ball.pendingWeightDelta = -1;
          ball.setFloatingText('-1');
        }
        break;

      case TILE.MOD_PAD_PLUS2:
        if (ball.pendingWeightDelta === 0) {
          ball.pendingWeightDelta = 2;
          ball.setFloatingText('+2');
        }
        break;

      case TILE.MOD_PAD_MINUS2:
        if (ball.pendingWeightDelta === 0) {
          ball.pendingWeightDelta = -2;
          ball.setFloatingText('-2');
        }
        break;
    }
  }

  processFansAndStreams(balls) {
    for (const ball of balls) {
      if (ball.isDead) continue;

      const x = ball.body.position.x;
      const y = ball.body.position.y;
      const tileType = this.getTileAt(x, y);
      const wc = getWeightClass(ball.weight);

      if (wc === WEIGHT_CLASS.FLYING) {
        switch (tileType) {
          case TILE.FAN_UP:
            this.scene.matter.applyForce(ball.body, ball.body.position, { x: 0, y: -this.FAN_FORCE });
            break;
          case TILE.FAN_DOWN:
            this.scene.matter.applyForce(ball.body, ball.body.position, { x: 0, y: this.FAN_FORCE });
            break;
          case TILE.FAN_LEFT:
            this.scene.matter.applyForce(ball.body, ball.body.position, { x: -this.FAN_FORCE, y: 0 });
            break;
          case TILE.FAN_RIGHT:
            this.scene.matter.applyForce(ball.body, ball.body.position, { x: this.FAN_FORCE, y: 0 });
            break;
        }
      }

      if (wc === WEIGHT_CLASS.WOODEN) {
        const vel = ball.body.velocity;
        switch (tileType) {
          case TILE.STREAM_UP:
            this.scene.matter.body.setVelocity(ball.body, { x: vel.x, y: Math.min(vel.y, -this.STREAM_VELOCITY) });
            break;
          case TILE.STREAM_DOWN:
            this.scene.matter.body.setVelocity(ball.body, { x: vel.x, y: Math.max(vel.y, this.STREAM_VELOCITY) });
            break;
          case TILE.STREAM_LEFT:
            this.scene.matter.body.setVelocity(ball.body, { x: Math.min(vel.x, -this.STREAM_VELOCITY), y: vel.y });
            break;
          case TILE.STREAM_RIGHT:
            this.scene.matter.body.setVelocity(ball.body, { x: Math.max(vel.x, this.STREAM_VELOCITY), y: vel.y });
            break;
        }
      }
    }
  }
}
