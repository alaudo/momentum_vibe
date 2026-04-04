import * as Phaser from 'phaser';
import { COLORS } from '../constants.js';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  init(data) {
    this.gameMode = data.mode || 'rogue';
  }

  create() {
    const { width, height } = this.scale;

    // Semi-transparent top bar
    this.add.rectangle(0, 0, width, 40, 0x000000, 0.7).setOrigin(0, 0);

    // Force bar background
    this.add.text(10, 8, 'FORCE:', {
      fontSize: '11px', color: '#888888', fontFamily: 'monospace',
    });

    this.add.rectangle(65, 12, 150, 16, 0x333344, 1).setOrigin(0, 0);
    this.forceBar = this.add.rectangle(65, 12, 150, 16, COLORS.FORCE_HIGH, 1).setOrigin(0, 0);

    this.forceText = this.add.text(222, 8, '100%', {
      fontSize: '11px', color: '#aaaaaa', fontFamily: 'monospace',
    });

    // Turn counter
    this.turnText = this.add.text(280, 8, 'TURN: 0', {
      fontSize: '11px', color: '#aaaaaa', fontFamily: 'monospace',
    });

    // Mode label
    this.modeText = this.add.text(width - 10, 8, this.gameMode.toUpperCase(), {
      fontSize: '11px', color: '#4ecdc4', fontFamily: 'monospace',
    }).setOrigin(1, 0);

    // Turn indicator
    this.turnIndicator = this.add.text(width / 2, 8, 'YOUR TURN', {
      fontSize: '11px', color: '#00ff88', fontFamily: 'monospace',
    }).setOrigin(0.5, 0);

    // Controls hint
    this.add.text(width / 2, height - 12, 'Drag ball backward to aim | Release to fire', {
      fontSize: '10px', color: '#333344', fontFamily: 'monospace',
    }).setOrigin(0.5, 0.5);

    // Game over overlay
    this.gameOverOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
      .setVisible(false);
    this.gameOverText = this.add.text(width / 2, height / 2 - 30, '', {
      fontSize: '36px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5).setVisible(false);
    this.gameOverSubText = this.add.text(width / 2, height / 2 + 20, '', {
      fontSize: '16px', color: '#aaaaaa', fontFamily: 'monospace',
    }).setOrigin(0.5).setVisible(false);

    // Insufficient force flash
    this.noForceText = this.add.text(width / 2, 60, 'NOT ENOUGH FORCE!', {
      fontSize: '16px',
      color: '#ff4444',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);

    // Listen to game scene events
    const gameScene = this.scene.get('GameScene');
    if (gameScene) {
      gameScene.events.on('forceUpdate', this.onForceUpdate, this);
      gameScene.events.on('turnUpdate', this.onTurnUpdate, this);
      gameScene.events.on('modeUpdate', this.onModeUpdate, this);
      gameScene.events.on('gameOver', this.onGameOver, this);
      gameScene.events.on('forceInsufficient', this.onForceInsufficient, this);

      // Sync initial UI state — GameScene.create() emits before UIScene finishes
      // registering listeners (it is queued first), so we pull current values here.
      if (gameScene.forceSystem) {
        this.onForceUpdate(gameScene.forceSystem.getPercentage());
      }
      this.onTurnUpdate(gameScene.turnCount || 0, gameScene.isPlayerTurn !== false, gameScene.currentPlayerIndex || 0);
      if (gameScene.gameMode) {
        this.onModeUpdate(gameScene.gameMode);
      }
    }

    // Remove cross-scene listeners when this scene is shut down so stale
    // callbacks don't fire against the destroyed GameObjects on re-entry.
    this.events.once('shutdown', () => {
      const gs = this.scene.get('GameScene');
      if (gs) {
        gs.events.off('forceUpdate', this.onForceUpdate, this);
        gs.events.off('turnUpdate', this.onTurnUpdate, this);
        gs.events.off('modeUpdate', this.onModeUpdate, this);
        gs.events.off('gameOver', this.onGameOver, this);
        gs.events.off('forceInsufficient', this.onForceInsufficient, this);
      }
    });
  }

  onForceUpdate(percentage) {
    if (!this.forceBar || !this.forceText) return;
    const w = Math.max(0, Math.floor(150 * percentage));
    this.forceBar.setSize(w, 16);

    let color;
    if (percentage > 0.6) color = COLORS.FORCE_HIGH;
    else if (percentage > 0.3) color = COLORS.FORCE_MED;
    else color = COLORS.FORCE_LOW;
    this.forceBar.setFillStyle(color);

    this.forceText.setText(`${Math.round(percentage * 100)}%`);
  }

  onTurnUpdate(turn, isPlayerTurn, playerIndex) {
    if (!this.turnText || !this.turnIndicator) return;
    this.turnText.setText(`TURN: ${turn}`);
    if (isPlayerTurn) {
      const label = playerIndex === 1 ? 'P2 TURN' : 'YOUR TURN';
      this.turnIndicator.setText(label).setColor('#00ff88');
    } else {
      this.turnIndicator.setText('ENEMY TURN').setColor('#ff4444');
    }
  }

  onModeUpdate(mode) {
    if (!this.modeText) return;
    this.modeText.setText(mode.toUpperCase());
  }

  onGameOver(victory, turns, reason) {
    if (!this.gameOverOverlay || !this.gameOverText || !this.gameOverSubText) return;
    this.gameOverOverlay.setVisible(true);
    if (victory) {
      this.gameOverText.setText('VICTORY!').setColor('#00ff88').setVisible(true);
      this.gameOverSubText.setText(`Cleared in ${turns} turns`).setVisible(true);
    } else {
      this.gameOverText.setText('GAME OVER').setColor('#ff4444').setVisible(true);
      this.gameOverSubText.setText(reason || 'Better luck next time').setVisible(true);
    }
  }

  onForceInsufficient() {
    if (!this.noForceText) return;
    this.tweens.add({
      targets: this.noForceText,
      alpha: { from: 1, to: 0 },
      duration: 1500,
      ease: 'Power2',
    });
  }
}
