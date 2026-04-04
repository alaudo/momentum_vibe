import * as Phaser from 'phaser';
import Ball from '../entities/Ball.js';
import ForceSystem from '../systems/ForceSystem.js';
import HazardSystem from '../systems/HazardSystem.js';
import LevelGen from '../systems/LevelGen.js';
import AISystem from '../systems/AISystem.js';
import {
  TILE, TILE_SIZE, COLORS, WORLD_WIDTH, WORLD_HEIGHT,
  BALL_RADIUS, FORCE_MAX, FORCE_REPLENISH_AMOUNT, FORCE_REPLENISH_EVERY,
  GAME_MODE, getMass,
} from '../constants.js';
import { playCollision, playShoot, playDeath, playVictory } from '../audio/ZzFX.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.gameMode = data.mode || GAME_MODE.ROGUE;
    this.seed = data.seed || 'default-3';
    this.difficulty = data.difficulty || 3;
    this.campaignMission = data.campaignMission || null;
    this.turnCount = 0;
    this.isPlayerTurn = true;
    this.gameOver = false;
    this.victory = false;
    this.currentPlayerIndex = 0;
  }

  create() {
    const gen = new LevelGen(this.seed, this.difficulty);
    const levelData = gen.generate();
    this.tilemap = levelData.tilemap;
    this.playerSpawns = levelData.playerPositions;
    this.enemySpawns = levelData.enemyBalls;

    this.matter.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.tilemapGraphics = this.add.graphics();
    this.drawTilemap();

    this.createWalls();

    this.playerBalls = [];
    this.enemyBalls = [];

    const ballCount = this.gameMode === GAME_MODE.PVP ? 2 : 1;
    for (let i = 0; i < ballCount && i < this.playerSpawns.length; i++) {
      const sp = this.playerSpawns[i];
      const ball = new Ball(this, sp.x, sp.y, 5, true, false);
      this.playerBalls.push(ball);
    }

    for (const es of this.enemySpawns) {
      const ball = new Ball(this, es.x, es.y, es.weight, false, true);
      this.enemyBalls.push(ball);
    }

    this.forceSystem = new ForceSystem(FORCE_MAX);
    this.hazardSystem = new HazardSystem(this, this.tilemap);
    this.aiSystem = new AISystem(this);

    this.isDragging = false;
    this.dragBall = null;
    this.dragStart = { x: 0, y: 0 };
    this.dragCurrent = { x: 0, y: 0 };

    this.trajectoryGraphics = this.add.graphics();
    this.forceCostText = this.add.text(0, 0, '', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'monospace',
      stroke: '#000000',
      strokeThickness: 3,
    }).setVisible(false).setDepth(10);

    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    this.matter.world.on('collisionstart', (event) => {
      for (const pair of event.pairs) {
        const la = pair.bodyA.label;
        const lb = pair.bodyB.label;
        if (
          (la === 'playerBall' || la === 'enemyBall') &&
          (lb === 'playerBall' || lb === 'enemyBall')
        ) {
          try { playCollision(); } catch (e) { }
        }
      }
    });

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    if (this.playerBalls.length > 0) {
      this.cameras.main.startFollow(this.playerBalls[0].graphics, true, 0.1, 0.1);
    }
    this.cameras.main.setZoom(1);

    this.events.emit('forceUpdate', this.forceSystem.getPercentage());
    this.events.emit('turnUpdate', this.turnCount, this.isPlayerTurn);
    this.events.emit('modeUpdate', this.gameMode);
  }

  drawTilemap() {
    const g = this.tilemapGraphics;
    g.clear();
    for (let row = 0; row < this.tilemap.length; row++) {
      for (let col = 0; col < this.tilemap[row].length; col++) {
        const tile = this.tilemap[row][col];
        const x = col * TILE_SIZE;
        const y = row * TILE_SIZE;
        this.drawTile(g, tile, x, y);
      }
    }
  }

  drawTile(g, tile, x, y) {
    const S = TILE_SIZE;
    switch (tile) {
      case TILE.GROUND:
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        g.lineStyle(1, 0x7a6345, 0.3);
        g.strokeRect(x, y, S, S);
        break;

      case TILE.SAND:
        g.fillStyle(COLORS.SAND, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(0xd4b483, 0.4);
        g.fillRect(x + 2, y + 2, 3, 3);
        g.fillRect(x + 9, y + 8, 2, 2);
        break;

      case TILE.ABYSS:
        g.fillStyle(0x0d0d1a, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(0x000008, 0.8);
        g.fillRect(x + 3, y + 3, S - 6, S - 6);
        break;

      case TILE.WATER:
        g.fillStyle(COLORS.WATER, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(0x2e7fbe, 0.5);
        g.fillRect(x, y + 4, S, 3);
        g.fillRect(x, y + 10, S, 3);
        break;

      case TILE.SPIKES:
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(COLORS.SPIKES, 1);
        for (let i = 0; i < 3; i++) {
          const sx = x + 2 + i * 5;
          g.fillTriangle(sx, y + S - 2, sx + 2, y + 2, sx + 4, y + S - 2);
        }
        break;

      case TILE.WALL:
        g.fillStyle(COLORS.WALL, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(0x666677, 0.5);
        g.fillRect(x + 1, y + 1, S - 2, 4);
        g.fillStyle(0x444455, 0.5);
        g.fillRect(x + 1, y + S - 5, S - 2, 4);
        break;

      case TILE.FAN_UP:
      case TILE.FAN_DOWN:
      case TILE.FAN_LEFT:
      case TILE.FAN_RIGHT: {
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(COLORS.FAN, 0.8);
        g.fillCircle(x + S / 2, y + S / 2, 4);
        g.lineStyle(2, COLORS.FAN, 1);
        const fcx = x + S / 2;
        const fcy = y + S / 2;
        const fanDirs = {
          [TILE.FAN_UP]: [0, -5],
          [TILE.FAN_DOWN]: [0, 5],
          [TILE.FAN_LEFT]: [-5, 0],
          [TILE.FAN_RIGHT]: [5, 0],
        };
        const [fdx, fdy] = fanDirs[tile] || [0, -5];
        g.strokeLineShape(new Phaser.Geom.Line(fcx, fcy, fcx + fdx, fcy + fdy));
        break;
      }

      case TILE.STREAM_UP:
      case TILE.STREAM_DOWN:
      case TILE.STREAM_LEFT:
      case TILE.STREAM_RIGHT:
        g.fillStyle(COLORS.WATER, 0.5);
        g.fillRect(x, y, S, S);
        g.lineStyle(1, COLORS.STREAM, 0.9);
        g.strokeLineShape(new Phaser.Geom.Line(x + 4, y + 4, x + 4, y + S - 4));
        g.strokeLineShape(new Phaser.Geom.Line(x + S - 4, y + 4, x + S - 4, y + S - 4));
        break;

      case TILE.BOUNCER_ROUND:
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(COLORS.BOUNCER, 1);
        g.fillCircle(x + S / 2, y + S / 2, S / 2 - 2);
        g.lineStyle(1, 0xffffff, 0.5);
        g.strokeCircle(x + S / 2, y + S / 2, S / 2 - 4);
        break;

      case TILE.BOUNCER_SQUARE:
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        g.fillStyle(COLORS.BOUNCER, 1);
        g.fillRect(x + 2, y + 2, S - 4, S - 4);
        g.lineStyle(1, 0xffffff, 0.5);
        g.strokeRect(x + 4, y + 4, S - 8, S - 8);
        break;

      case TILE.MOD_PAD_PLUS1:
        g.fillStyle(COLORS.MOD_PAD_PLUS, 0.8);
        g.fillRect(x, y, S, S);
        break;

      case TILE.MOD_PAD_MINUS1:
        g.fillStyle(COLORS.MOD_PAD_MINUS, 0.8);
        g.fillRect(x, y, S, S);
        break;

      case TILE.MOD_PAD_PLUS2:
        g.fillStyle(COLORS.MOD_PAD_PLUS, 1);
        g.fillRect(x, y, S, S);
        g.lineStyle(2, 0xffffff, 0.5);
        g.strokeRect(x + 1, y + 1, S - 2, S - 2);
        break;

      case TILE.MOD_PAD_MINUS2:
        g.fillStyle(COLORS.MOD_PAD_MINUS, 1);
        g.fillRect(x, y, S, S);
        g.lineStyle(2, 0xffffff, 0.5);
        g.strokeRect(x + 1, y + 1, S - 2, S - 2);
        break;

      default:
        g.fillStyle(COLORS.GROUND, 1);
        g.fillRect(x, y, S, S);
        break;
    }
  }

  createWalls() {
    this.wallBodies = [];

    for (let row = 0; row < this.tilemap.length; row++) {
      for (let col = 0; col < this.tilemap[row].length; col++) {
        const t = this.tilemap[row][col];
        if (t === TILE.WALL) {
          const wx = col * TILE_SIZE + TILE_SIZE / 2;
          const wy = row * TILE_SIZE + TILE_SIZE / 2;
          const body = this.matter.add.rectangle(wx, wy, TILE_SIZE, TILE_SIZE, {
            isStatic: true,
            label: 'wall',
            friction: 0.3,
            restitution: 0.2,
          });
          this.wallBodies.push(body);
        } else if (t === TILE.BOUNCER_ROUND) {
          const bx = col * TILE_SIZE + TILE_SIZE / 2;
          const by = row * TILE_SIZE + TILE_SIZE / 2;
          this.matter.add.circle(bx, by, TILE_SIZE / 2 - 2, {
            isStatic: true,
            label: 'bouncer',
            restitution: 0.95,
            friction: 0,
          });
        } else if (t === TILE.BOUNCER_SQUARE) {
          const bx = col * TILE_SIZE + TILE_SIZE / 2;
          const by = row * TILE_SIZE + TILE_SIZE / 2;
          this.matter.add.rectangle(bx, by, TILE_SIZE - 4, TILE_SIZE - 4, {
            isStatic: true,
            label: 'bouncer',
            restitution: 0.95,
            friction: 0,
          });
        }
      }
    }
  }

  onPointerDown(pointer) {
    if (this.gameOver || !this.isPlayerTurn) return;

    const worldX = pointer.worldX;
    const worldY = pointer.worldY;

    for (const ball of this.playerBalls) {
      if (ball.isDead) continue;
      if (this.gameMode === GAME_MODE.PVP) {
        if (this.playerBalls.indexOf(ball) !== this.currentPlayerIndex) continue;
      }
      const dist = Phaser.Math.Distance.Between(worldX, worldY, ball.body.position.x, ball.body.position.y);
      if (dist <= BALL_RADIUS + 8) {
        this.isDragging = true;
        this.dragBall = ball;
        this.dragStart.x = worldX;
        this.dragStart.y = worldY;
        this.dragCurrent.x = worldX;
        this.dragCurrent.y = worldY;
        break;
      }
    }
  }

  onPointerMove(pointer) {
    if (!this.isDragging || !this.dragBall) return;
    this.dragCurrent.x = pointer.worldX;
    this.dragCurrent.y = pointer.worldY;
    this.updateTrajectoryPreview();
  }

  onPointerUp() {
    if (!this.isDragging || !this.dragBall) return;

    const ball = this.dragBall;
    const dragDX = this.dragCurrent.x - this.dragStart.x;
    const dragDY = this.dragCurrent.y - this.dragStart.y;
    const dragDist = Math.sqrt(dragDX * dragDX + dragDY * dragDY);
    const MAX_DRAG = 100;
    const power = Math.min(dragDist / MAX_DRAG, 1);

    if (power > 0.05) {
      const shotDX = -dragDX / dragDist;
      const shotDY = -dragDY / dragDist;

      const cost = this.forceSystem.getCost(ball.weight, power);
      if (this.forceSystem.canShoot(ball.weight, power)) {
        this.matter.body.applyForce(ball.body, ball.body.position, {
          x: shotDX * power * 0.08,
          y: shotDY * power * 0.08,
        });

        this.forceSystem.spend(cost);
        this.events.emit('forceUpdate', this.forceSystem.getPercentage());
        try { playShoot(); } catch (e) { }

        this.endPlayerTurn();
      } else {
        this.events.emit('forceInsufficient');
      }
    }

    this.isDragging = false;
    this.dragBall = null;
    this.trajectoryGraphics.clear();
    this.forceCostText.setVisible(false);
  }

  endPlayerTurn() {
    this.turnCount++;
    this.events.emit('turnUpdate', this.turnCount, false);

    if (this.turnCount % FORCE_REPLENISH_EVERY === 0) {
      this.forceSystem.replenish(FORCE_REPLENISH_AMOUNT);
      this.events.emit('forceUpdate', this.forceSystem.getPercentage());
    }

    if (this.gameMode === GAME_MODE.PVP) {
      this.currentPlayerIndex = this.currentPlayerIndex === 0 ? 1 : 0;
      this.isPlayerTurn = true;
      this.events.emit('turnUpdate', this.turnCount, true, this.currentPlayerIndex);
    } else if (this.gameMode === GAME_MODE.SKIRMISH) {
      this.isPlayerTurn = false;
      this.time.delayedCall(1200, () => {
        this.doAITurn();
      });
    } else {
      this.isPlayerTurn = true;
      this.events.emit('turnUpdate', this.turnCount, true);
    }
  }

  doAITurn() {
    const liveEnemies = this.enemyBalls.filter(b => !b.isDead);
    if (liveEnemies.length === 0) return;

    const livePlayers = this.playerBalls.filter(b => !b.isDead);
    const enemy = liveEnemies[Math.floor(Math.random() * liveEnemies.length)];
    const shot = this.aiSystem.calculateShot(enemy, livePlayers, this.tilemap);

    this.matter.body.applyForce(enemy.body, enemy.body.position, {
      x: Math.cos(shot.angle) * shot.power * 0.06,
      y: Math.sin(shot.angle) * shot.power * 0.06,
    });

    try { playShoot(); } catch (e) { }

    this.time.delayedCall(1500, () => {
      this.isPlayerTurn = true;
      this.events.emit('turnUpdate', this.turnCount, true);
    });
  }

  updateTrajectoryPreview() {
    if (!this.dragBall) return;

    const g = this.trajectoryGraphics;
    g.clear();

    const ballPos = this.dragBall.body.position;
    const dragDX = this.dragCurrent.x - this.dragStart.x;
    const dragDY = this.dragCurrent.y - this.dragStart.y;
    const dragDist = Math.sqrt(dragDX * dragDX + dragDY * dragDY);

    if (dragDist < 5) {
      this.forceCostText.setVisible(false);
      return;
    }

    const MAX_DRAG = 100;
    const power = Math.min(dragDist / MAX_DRAG, 1);

    // Draw drag line from ball to drag point
    g.lineStyle(2, 0xff4444, 0.6);
    g.lineBetween(ballPos.x, ballPos.y, this.dragCurrent.x, this.dragCurrent.y);

    // Projected trajectory dots (opposite direction)
    const shotDX = -dragDX / dragDist;
    const shotDY = -dragDY / dragDist;
    const speed = power * 8;
    const FRICTION = 0.98;
    let tx = ballPos.x;
    let ty = ballPos.y;
    let vx = shotDX * speed;
    let vy = shotDY * speed;

    for (let i = 0; i < 20; i++) {
      tx += vx;
      ty += vy;
      vx *= FRICTION;
      vy *= FRICTION;

      const col = Math.floor(tx / TILE_SIZE);
      const row = Math.floor(ty / TILE_SIZE);
      if (row >= 0 && row < this.tilemap.length && col >= 0 && col < this.tilemap[0].length) {
        if (this.tilemap[row][col] === TILE.WALL) break;
      }

      if (i % 2 === 0) {
        const alpha = 1 - i / 20;
        g.fillStyle(COLORS.TRAJECTORY, alpha * 0.8);
        const dotR = Math.max(1, 3 - i * 0.15);
        g.fillCircle(tx, ty, dotR);
      }
    }

    const cost = this.forceSystem.getCost(this.dragBall.weight, power);
    const canAfford = this.forceSystem.canShoot(this.dragBall.weight, power);
    this.forceCostText
      .setText(`Force: -${cost}`)
      .setColor(canAfford ? '#ffffff' : '#ff4444')
      .setPosition(this.dragCurrent.x + 10, this.dragCurrent.y - 20)
      .setVisible(true);
  }

  update() {
    if (this.gameOver) return;

    const allBalls = [...this.playerBalls, ...this.enemyBalls];

    for (const ball of allBalls) {
      ball.update();
    }

    for (const ball of allBalls) {
      if (!ball.isDead) {
        this.hazardSystem.checkBall(ball);
      }
    }
    this.hazardSystem.processFansAndStreams(allBalls);

    for (const ball of allBalls) {
      if (ball.isDead && !ball._removeScheduled) {
        ball._removeScheduled = true;
        try { playDeath(); } catch (e) { }
        this.time.delayedCall(300, () => {
          ball.destroy();
        });
      }
    }

    const liveEnemies = this.enemyBalls.filter(b => !b.isDead);
    const livePlayers = this.playerBalls.filter(b => !b.isDead);

    if (liveEnemies.length === 0 && !this.gameOver) {
      this.triggerVictory();
    } else if (livePlayers.length === 0 && !this.gameOver) {
      this.triggerGameOver('All your balls were destroyed!');
    } else if (this.forceSystem.currentForce <= 0 && liveEnemies.length > 0 && !this.gameOver) {
      const anyMoving = allBalls.some(
        b => !b.isDead && (Math.abs(b.body.velocity.x) > 0.2 || Math.abs(b.body.velocity.y) > 0.2)
      );
      if (!anyMoving && this.isPlayerTurn) {
        this.triggerGameOver('Out of Force!');
      }
    }
  }

  triggerVictory() {
    this.gameOver = true;
    this.victory = true;
    try { playVictory(); } catch (e) { }
    this.saveScore();
    this.events.emit('gameOver', true, this.turnCount);

    this.time.delayedCall(3000, () => {
      if (this.gameMode === GAME_MODE.ROGUE) {
        const newDiff = Math.min(5, this.difficulty + 1);
        const baseName = this.seed.split('-')[0] || 'rogue';
        const newSeed = `${baseName}-${newDiff}`;
        this.scene.restart({ mode: this.gameMode, seed: newSeed, difficulty: newDiff });
      } else {
        this.scene.start('MenuScene');
        this.scene.stop('UIScene');
      }
    });
  }

  triggerGameOver(reason) {
    this.gameOver = true;
    this.events.emit('gameOver', false, this.turnCount, reason);

    this.time.delayedCall(3000, () => {
      this.scene.start('MenuScene');
      this.scene.stop('UIScene');
    });
  }

  saveScore() {
    try {
      const scores = JSON.parse(localStorage.getItem('momentum_scores') || '{}');
      const key = this.gameMode;
      if (!scores[key] || this.turnCount < scores[key]) {
        scores[key] = this.turnCount;
        localStorage.setItem('momentum_scores', JSON.stringify(scores));
      }
    } catch (e) { }
  }
}
