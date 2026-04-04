import * as Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // All graphics are procedural - nothing to preload
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, height / 2, 'MOMENTUM: STRANDED', {
      fontSize: '28px',
      color: '#00ff88',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 40, 'Loading...', {
      fontSize: '14px',
      color: '#888888',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.time.delayedCall(800, () => {
      this.scene.start('MenuScene');
    });
  }
}
