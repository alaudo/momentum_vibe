import * as Phaser from 'phaser';
import { MISSION_TYPE, GAME_MODE } from '../constants.js';
import { playClick } from '../audio/ZzFX.js';

const MISSIONS = [
  { id: 1, type: MISSION_TYPE.CLEAR_BOARD, name: 'First Contact', desc: 'Clear all enemies', seed: 'alphaOmega-1' },
  { id: 2, type: MISSION_TYPE.PRECISION_STRIKE, name: 'Surgical Strike', desc: 'Use 5 shots or less', seed: 'precision-2' },
  { id: 3, type: MISSION_TYPE.EFFICIENCY_EXPERT, name: 'Fuel Crisis', desc: 'Win with 50+ Force', seed: 'efficient-2' },
  { id: 4, type: MISSION_TYPE.CHAIN_REACTION, name: 'Domino Effect', desc: 'Chain 3 kills in 1 shot', seed: 'chain-3' },
  { id: 5, type: MISSION_TYPE.WEIGHT_WATCHER, name: 'Heavy Metal', desc: 'Kill 3 heavy enemies', seed: 'heavy-3' },
  { id: 6, type: MISSION_TYPE.PACIFIST_SURVIVAL, name: 'Ghost Protocol', desc: 'Don\'t get hit', seed: 'pacifist-3' },
  { id: 7, type: MISSION_TYPE.ENVIRONMENTALIST, name: 'Green Energy', desc: 'Use only hazards', seed: 'environ-4' },
  { id: 8, type: MISSION_TYPE.ESCORT, name: 'Bodyguard', desc: 'Keep ally alive', seed: 'escort-4' },
  { id: 9, type: MISSION_TYPE.TIME_ATTACK, name: 'Blitz', desc: 'Clear in 10 turns', seed: 'blitz-4' },
  { id: 10, type: MISSION_TYPE.PINBALL_WIZARD, name: 'Pinball Wizard', desc: 'Hit 5 bouncers', seed: 'pinball-5' },
];

export default class CampaignScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CampaignScene' });
  }

  create() {
    const { width, height } = this.scale;
    const progress = this.loadProgress();

    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);

    // Stars
    for (let i = 0; i < 60; i++) {
      this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        1,
        0xffffff,
        Phaser.Math.FloatBetween(0.1, 0.5)
      );
    }

    this.add.text(width / 2, 30, 'CAMPAIGN', {
      fontSize: '28px', color: '#00ff88', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(width / 2, 60, '10 Missions', {
      fontSize: '12px', color: '#4ecdc4', fontFamily: 'monospace',
    }).setOrigin(0.5);

    const cols = 2;
    const cardW = 340;
    const cardH = 72;
    const startX = width / 2 - cardW - 10;
    const startY = 90;
    const padY = 78;

    MISSIONS.forEach((mission, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const mx = startX + col * (cardW + 20);
      const my = startY + row * padY;
      const unlocked = mission.id === 1 || progress.completed.includes(mission.id - 1);
      const completed = progress.completed.includes(mission.id);
      this.createMissionCard(mx, my, cardW, cardH, mission, unlocked, completed);
    });

    // Back button
    const backBtn = this.add.text(60, height - 30, '<- BACK', {
      fontSize: '14px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    backBtn.on('pointerover', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerout', () => backBtn.setColor('#888888'));
    backBtn.on('pointerdown', () => {
      try { playClick(); } catch (e) { }
      this.scene.start('MenuScene');
    });
  }

  createMissionCard(x, y, w, h, mission, unlocked, completed) {
    const bg = this.add.rectangle(
      x + w / 2,
      y + h / 2,
      w,
      h,
      completed ? 0x003322 : unlocked ? 0x222233 : 0x111122,
      1
    );

    if (unlocked) {
      bg.setStrokeStyle(1, completed ? 0x00ff88 : 0x333355);
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerover', () => bg.setFillStyle(completed ? 0x004433 : 0x333344));
      bg.on('pointerout', () => bg.setFillStyle(completed ? 0x003322 : 0x222233));
      bg.on('pointerdown', () => {
        try { playClick(); } catch (e) { }
        this.startMission(mission);
      });
    }

    // Mission number
    this.add.text(x + 16, y + h / 2, `${mission.id}`, {
      fontSize: '20px',
      color: completed ? '#00ff88' : unlocked ? '#ffffff' : '#333344',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Mission name
    this.add.text(x + 36, y + 16, mission.name, {
      fontSize: '13px',
      color: completed ? '#00ff88' : unlocked ? '#ffffff' : '#333344',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    });

    // Mission desc
    this.add.text(x + 36, y + 34, mission.desc, {
      fontSize: '10px',
      color: completed ? '#4ecdc4' : unlocked ? '#888888' : '#333344',
      fontFamily: 'monospace',
    });

    // Status badge
    const statusText = completed ? 'DONE' : unlocked ? 'PLAY' : 'LOCKED';
    const statusColor = completed ? '#00ff88' : unlocked ? '#4ecdc4' : '#333344';
    this.add.text(x + w - 10, y + h / 2, statusText, {
      fontSize: '11px', color: statusColor, fontFamily: 'monospace',
    }).setOrigin(1, 0.5);
  }

  startMission(mission) {
    this.scene.stop('UIScene');
    this.scene.start('GameScene', {
      mode: GAME_MODE.CAMPAIGN,
      seed: mission.seed,
      difficulty: parseInt(mission.seed.split('-')[1]) || 1,
      campaignMission: mission,
    });
    this.scene.launch('UIScene', { mode: GAME_MODE.CAMPAIGN });
  }

  loadProgress() {
    try {
      return JSON.parse(localStorage.getItem('momentum_campaign') || '{"completed":[]}');
    } catch (e) {
      return { completed: [] };
    }
  }
}
