import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super('LevelCompleteScene');
  }

  init(data) {
    this.levelId = data.levelId || 1;
    this.elixirs = data.elixirs || 0;
    this.target = data.target || 0;
    this.timeLeft = data.timeLeft || 0;
    this.score = data.score || 0;
    this.stars = data.stars || 1;
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x121116, 0.94);

    // Celebratory sparks
    this.add.particles(width / 2, 120, 'particle_spark', {
      speed: { min: 60, max: 180 },
      angle: { min: 0, max: 360 },
      lifespan: 1200,
      scale: { start: 0.9, end: 0 },
      frequency: 90,
    });

    const panel = this.add.graphics();
    panel.fillStyle(0x232129, 0.98);
    panel.fillRoundedRect(width / 2 - 250, height / 2 - 210, 500, 420, 18);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(width / 2 - 250, height / 2 - 210, 500, 420, 18);

    const isFinal = this.levelId >= 20;
    this.add.text(width / 2, height / 2 - 165, isFinal ? 'FOUNDRY MASTERED!' : `LEVEL ${this.levelId} COMPLETE!`, {
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5);

    const starStr = '★'.repeat(this.stars) + '☆'.repeat(3 - this.stars);
    this.add.text(width / 2, height / 2 - 115, starStr, {
      fontSize: '36px',
      color: '#ffd147',
    }).setOrigin(0.5);

    const statsText = [
      `Elixirs Produced: ${this.elixirs} / ${this.target}`,
      `Time Remaining: ${Math.ceil(this.timeLeft)}s`,
      `Total Score: ${this.score}`,
    ].join('\n');

    this.add.text(width / 2, height / 2 - 35, statsText, {
      fontSize: '18px',
      color: '#f3e5d0',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5);

    if (!isFinal) {
      this._btn(width / 2, height / 2 + 65, 250, 48, `NEXT LEVEL (${this.levelId + 1})`, 0xd97706, () => {
        SoundManager.playActivate();
        this.scene.start('GameScene', { levelId: this.levelId + 1 });
      });
    } else {
      this.add.text(width / 2, height / 2 + 55, 'You completed all 20 Smelting Halls!', {
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#34d399',
      }).setOrigin(0.5);
    }

    this._btn(width / 2 - 115, height / 2 + 135, 200, 44, 'REPLAY LEVEL', 0x374151, () => {
      SoundManager.playClick();
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    this._btn(width / 2 + 115, height / 2 + 135, 200, 44, 'MAIN MENU', 0x4b5563, () => {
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
