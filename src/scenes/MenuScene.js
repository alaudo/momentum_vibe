import * as Phaser from 'phaser';
import { GAME_MODE, COLORS } from '../constants.js';
import { playClick } from '../audio/ZzFX.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
    this.selectedMode = GAME_MODE.ROGUE;
    this.difficulty = 3;
    this.seed = 'alphaOmega';
  }

  create() {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Star field background
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const alpha = Phaser.Math.FloatBetween(0.2, 0.8);
      this.add.circle(x, y, 1, 0xffffff, alpha);
    }

    // Title
    this.add.text(width / 2, 60, 'MOMENTUM', {
      fontSize: '48px',
      color: '#00ff88',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(width / 2, 110, 'S T R A N D E D', {
      fontSize: '18px',
      color: '#4ecdc4',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(width / 2, 150, 'Orbital debris. Hostile spheres. Finite force.', {
      fontSize: '12px',
      color: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Mode buttons
    const modes = [
      { key: GAME_MODE.ROGUE, label: 'ROGUE', desc: 'Infinite procedural' },
      { key: GAME_MODE.SKIRMISH, label: 'SKIRMISH', desc: 'Quick match vs AI' },
      { key: GAME_MODE.PVP, label: 'PVP', desc: 'Local multiplayer' },
      { key: GAME_MODE.CAMPAIGN, label: 'CAMPAIGN', desc: '10 missions' },
    ];

    this.modeButtons = [];
    modes.forEach((m, i) => {
      const bx = 120 + i * 145;
      const by = 220;
      const btn = this.createModeButton(bx, by, m.label, m.desc, m.key);
      this.modeButtons.push({ btn, key: m.key });
    });

    // Seed label + clickable display
    this.add.text(160, 290, 'SEED:', {
      fontSize: '12px', color: '#aaaaaa', fontFamily: 'monospace',
    }).setOrigin(0, 0.5);

    this.seedDisplay = this.add.text(220, 290, this.seed, {
      fontSize: '12px',
      color: '#00ff88',
      fontFamily: 'monospace',
      backgroundColor: '#222233',
      padding: { x: 6, y: 3 },
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });

    this.seedDisplay.on('pointerdown', () => {
      const newSeed = window.prompt('Enter seed name:', this.seed);
      if (newSeed !== null && newSeed.trim() !== '') {
        this.seed = newSeed.trim();
        this.seedDisplay.setText(this.seed);
      }
    });

    // Difficulty selector
    this.add.text(430, 290, 'DIFFICULTY:', {
      fontSize: '12px', color: '#aaaaaa', fontFamily: 'monospace',
    }).setOrigin(0, 0.5);

    this.diffButtons = [];
    for (let d = 1; d <= 5; d++) {
      const db = this.add.text(530 + (d - 1) * 30, 290, `${d}`, {
        fontSize: '14px',
        color: d === this.difficulty ? '#00ff88' : '#555566',
        fontFamily: 'monospace',
        backgroundColor: d === this.difficulty ? '#223322' : '#111122',
        padding: { x: 5, y: 3 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      const diff = d;
      db.on('pointerdown', () => {
        this.difficulty = diff;
        try { playClick(); } catch (e) { }
        this.diffButtons.forEach((b, idx) => {
          b.setColor(idx + 1 === diff ? '#00ff88' : '#555566');
          b.setBackgroundColor(idx + 1 === diff ? '#223322' : '#111122');
        });
      });
      this.diffButtons.push(db);
    }

    // High scores
    const scores = this.loadHighScores();
    this.add.text(width / 2, 330, `HIGH SCORE: ${scores.rogue || 0}`, {
      fontSize: '11px', color: '#666677', fontFamily: 'monospace',
    }).setOrigin(0.5);

    // START button
    const startBg = this.add.rectangle(width / 2, 390, 200, 44, 0x00aa55, 1)
      .setInteractive({ useHandCursor: true });
    this.add.text(width / 2, 390, 'START GAME', {
      fontSize: '18px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    startBg.on('pointerover', () => startBg.setFillStyle(0x00cc66));
    startBg.on('pointerout', () => startBg.setFillStyle(0x00aa55));
    startBg.on('pointerdown', () => {
      try { playClick(); } catch (e) { }
      this.startGame();
    });

    // Controls hint
    this.add.text(width / 2, height - 30, 'Click & Drag on your ball to aim | Release to shoot', {
      fontSize: '11px', color: '#444455', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.updateModeButtons();
  }

  createModeButton(x, y, label, desc, modeKey) {
    const bg = this.add.rectangle(x, y, 130, 50, 0x222233, 1)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y - 8, label, {
      fontSize: '13px', color: '#aaaacc', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);
    const dtxt = this.add.text(x, y + 10, desc, {
      fontSize: '9px', color: '#555566', fontFamily: 'monospace',
    }).setOrigin(0.5);

    bg.on('pointerdown', () => {
      this.selectedMode = modeKey;
      try { playClick(); } catch (e) { }
      this.updateModeButtons();
    });
    bg.on('pointerover', () => bg.setFillStyle(0x333344));
    bg.on('pointerout', () => this.updateModeButtons());

    return { bg, txt, dtxt };
  }

  updateModeButtons() {
    this.modeButtons.forEach(({ btn, key }) => {
      const active = key === this.selectedMode;
      btn.bg.setFillStyle(active ? 0x003322 : 0x222233);
      btn.bg.setStrokeStyle(active ? 2 : 1, active ? 0x00ff88 : 0x333344);
      btn.txt.setColor(active ? '#00ff88' : '#aaaacc');
    });
  }

  startGame() {
    if (this.selectedMode === GAME_MODE.CAMPAIGN) {
      this.scene.start('CampaignScene');
      return;
    }
    const fullSeed = `${this.seed}-${this.difficulty}`;
    this.scene.stop('UIScene');
    this.scene.start('GameScene', {
      mode: this.selectedMode,
      seed: fullSeed,
      difficulty: this.difficulty,
    });
    this.scene.launch('UIScene', { mode: this.selectedMode });
  }

  loadHighScores() {
    try {
      return JSON.parse(localStorage.getItem('momentum_scores') || '{}');
    } catch (e) {
      return {};
    }
  }
}
