import { BALL_RADIUS, COLORS, getWeightClass, getMass, getFriction, getRestitution, getSpikeHealth, WEIGHT_CLASS } from '../constants.js';

export default class Ball {
  constructor(gameScene, x, y, weight = 5, isPlayer = false, isEnemy = false) {
    this.gameScene = gameScene;
    this.x = x;
    this.y = y;
    this.weight = weight;
    this.isPlayer = isPlayer;
    this.isEnemy = isEnemy;
    this.isDead = false;
    this.hp = getSpikeHealth(weight);
    this.pendingWeightDelta = 0;
    this.floatingText = null;
    this.floatingTextTimer = 0;
    this.wasMoving = false;
    this.id = Math.random().toString(36).slice(2);
    this._removeScheduled = false;

    const mass = getMass(weight);
    const friction = getFriction(weight);
    const restitution = getRestitution(weight);

    this.body = gameScene.matter.add.circle(x, y, BALL_RADIUS, {
      mass,
      friction,
      frictionAir: 0.02,
      restitution,
      label: isPlayer ? 'playerBall' : 'enemyBall',
      isStatic: false,
    });
    this.body.gameObject = this;

    this.graphics = gameScene.add.graphics();
    this.drawBall();
  }

  drawBall() {
    this.graphics.clear();
    const wc = getWeightClass(this.weight);
    let color;
    if (this.isPlayer) {
      color = COLORS.PLAYER_BALL;
    } else if (this.isEnemy) {
      color = COLORS.ENEMY_BALL;
    } else {
      color = COLORS.GROUND;
    }

    // Outer glow
    this.graphics.lineStyle(2, color, 0.4);
    this.graphics.strokeCircle(0, 0, BALL_RADIUS + 2);

    // Main ball
    this.graphics.fillStyle(color, 1);
    this.graphics.fillCircle(0, 0, BALL_RADIUS);

    // Weight class indicator dots
    this.graphics.fillStyle(0xffffff, 0.6);
    if (wc === WEIGHT_CLASS.WOODEN) {
      this.graphics.fillCircle(0, 0, 2);
    } else if (wc === WEIGHT_CLASS.HARD) {
      this.graphics.fillCircle(-2, 0, 2);
      this.graphics.fillCircle(2, 0, 2);
    }

    // HP indicator
    if (this.hp !== Infinity && this.hp <= 2) {
      this.graphics.lineStyle(1, 0xff0000, 0.8);
      this.graphics.strokeCircle(0, 0, BALL_RADIUS - 1);
    }
  }

  takeSpikeHit() {
    if (this.hp === Infinity) return;
    this.hp--;
    if (this.hp <= 0) {
      this.isDead = true;
    }
    this.drawBall();
  }

  setFloatingText(text) {
    if (this.floatingText) {
      this.floatingText.destroy();
    }
    const pos = this.body.position;
    this.floatingText = this.gameScene.add.text(pos.x, pos.y - 20, text, {
      fontSize: '14px',
      color: text.startsWith('+') ? '#44cf6c' : '#ff4444',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.floatingTextTimer = 90;
  }

  applyPendingWeight() {
    if (this.pendingWeightDelta === 0) return;
    const newWeight = Math.max(1, Math.min(12, this.weight + this.pendingWeightDelta));
    this.weight = newWeight;
    this.pendingWeightDelta = 0;

    const mass = getMass(newWeight);
    const friction = getFriction(newWeight);
    const restitution = getRestitution(newWeight);

    this.gameScene.matter.body.setMass(this.body, mass);
    this.body.friction = friction;
    this.body.restitution = restitution;
    this.hp = getSpikeHealth(newWeight);
    this.drawBall();
  }

  update() {
    if (this.isDead) return;

    const pos = this.body.position;
    const vel = this.body.velocity;

    this.graphics.setPosition(pos.x, pos.y);

    if (this.floatingText) {
      this.floatingText.setPosition(pos.x, pos.y - 20 - (90 - this.floatingTextTimer) * 0.3);
      this.floatingTextTimer--;
      if (this.floatingTextTimer <= 0) {
        this.floatingText.destroy();
        this.floatingText = null;
      }
    }

    const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
    const isMoving = speed > 0.1;
    if (this.wasMoving && !isMoving && this.pendingWeightDelta !== 0) {
      this.applyPendingWeight();
    }
    this.wasMoving = isMoving;
  }

  destroy() {
    if (this.floatingText) {
      this.floatingText.destroy();
      this.floatingText = null;
    }
    this.graphics.destroy();
    if (this.body && this.gameScene && this.gameScene.matter) {
      try {
        this.gameScene.matter.world.remove(this.body);
      } catch (e) { }
    }
  }
}
