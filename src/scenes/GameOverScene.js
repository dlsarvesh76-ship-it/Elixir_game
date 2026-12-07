import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.levelId = data.levelId || 1;
    this.reason = data.reason || 'Production Failed!';
    this.elixirs = data.elixirs || 0;
    this.target = data.target || 0;
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x160e10, 0.95);

    const panel = this.add.graphics();
    panel.fillStyle(0x232129, 0.98);
    panel.fillRoundedRect(width / 2 - 240, height / 2 - 185, 480, 370, 18);
    panel.lineStyle(3, 0xe63946, 1);
    panel.strokeRoundedRect(width / 2 - 240, height / 2 - 185, 480, 370, 18);

    this.add.text(width / 2, height / 2 - 140, 'PRODUCTION FAILED', {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ff6b6b',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 75, this.reason, {
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffd147',
      align: 'center',
      wordWrap: { width: 420 },
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 10, `Elixirs Produced: ${this.elixirs} / ${this.target}`, {
      fontSize: '17px',
      color: '#e5e7eb',
    }).setOrigin(0.5);

    this._btn(width / 2, height / 2 + 60, 240, 48, `RETRY LEVEL ${this.levelId}`, 0xd97706, () => {
      SoundManager.playActivate();
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    this._btn(width / 2, height / 2 + 125, 240, 44, 'MAIN MENU', 0x4b5563, () => {
      SoundManager.playClick();
      this.scene.start('MainMenuScene');
    });
  }

  _btn(x, y, w, h, label, color, cb) {
    const g = this.add.graphics();
    g.fillStyle(color, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    g.lineStyle(2, 0xd49b35, 1);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);

    this.add.text(x, y, label, {
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).on('pointerdown', cb);
  }
}
