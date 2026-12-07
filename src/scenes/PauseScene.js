import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  init(data) {
    this.levelId = data?.levelId || 1;
  }

  create() {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.72).setInteractive();

    const panel = this.add.graphics();
    panel.fillStyle(0x232129, 0.98);
    panel.fillRoundedRect(width / 2 - 200, height / 2 - 165, 400, 330, 16);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(width / 2 - 200, height / 2 - 165, 400, 330, 16);

    this.add.text(width / 2, height / 2 - 120, 'PAUSED', {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 84, `Foundry Hall Level ${this.levelId}`, {
      fontSize: '15px',
      color: '#cbd5e1',
    }).setOrigin(0.5);

    this._btn(width / 2, height / 2 - 25, 240, 48, 'RESUME', 0xd97706, () => {
      SoundManager.playClick();
      this._resumeGame();
    });

    this._btn(width / 2, height / 2 + 40, 240, 46, 'RESTART LEVEL', 0x374151, () => {
      SoundManager.playClick();
      this.scene.stop('GameScene');
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    this._btn(width / 2, height / 2 + 105, 240, 46, 'MAIN MENU', 0x4b5563, () => {
      SoundManager.playClick();
      this.scene.stop('GameScene');
      this.scene.start('MainMenuScene');
    });

    this.input.keyboard.once('keydown-ESC', () => {
      this._resumeGame();
    });
  }

  _resumeGame() {
    this.scene.resume('GameScene');
    this.scene.stop();
  }

  _btn(x, y, w, h, label, color, cb) {
    const g = this.add.graphics();
    g.fillStyle(color, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    g.lineStyle(2, 0xd49b35, 1);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);

    this.add.text(x, y, label, {
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).on('pointerdown', cb);
  }
}
