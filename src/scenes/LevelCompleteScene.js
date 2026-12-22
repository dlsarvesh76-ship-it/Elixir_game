import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';
import { createUIButton } from '../utils/UIButton.js';
import { TOTAL_LEVELS } from '../data/levels.js';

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
    this.isNewBest = Boolean(data.isNewBest);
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

    const isFinal = this.levelId >= TOTAL_LEVELS;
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

    if (this.isNewBest) {
      this.add.text(width / 2, height / 2 - 80, 'NEW BEST SCORE!', {
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#34d399',
      }).setOrigin(0.5);
    }

    const statsText = [
      `Elixirs Produced: ${this.elixirs} / ${this.target}`,
      `Time Remaining: ${Math.ceil(this.timeLeft)}s`,
      `Total Score: ${this.score}`,
    ].join('\n');

    this.add.text(width / 2, height / 2 - 20, statsText, {
      fontSize: '18px',
      color: '#f3e5d0',
      align: 'center',
      lineSpacing: 10,
    }).setOrigin(0.5);

    if (!isFinal) {
      createUIButton(this, width / 2, height / 2 + 65, 250, 48, `NEXT LEVEL (${this.levelId + 1})`, 0xd97706, () => {
        SoundManager.playActivate();
        this.scene.start('GameScene', { levelId: this.levelId + 1 });
      });

      this.input.keyboard.once('keydown-ENTER', () => {
        SoundManager.playActivate();
        this.scene.start('GameScene', { levelId: this.levelId + 1 });
      });
    } else {
      this.add.text(width / 2, height / 2 + 55, `You completed all ${TOTAL_LEVELS} Smelting Halls!`, {
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#34d399',
      }).setOrigin(0.5);
    }

    createUIButton(this, width / 2 - 115, height / 2 + 135, 200, 44, 'REPLAY [R]', 0x374151, () => {
      SoundManager.playClick();
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    createUIButton(this, width / 2 + 115, height / 2 + 135, 200, 44, 'MAIN MENU', 0x4b5563, () => {
      SoundManager.playClick();
      this.scene.start('MainMenuScene');
    });

    this.input.keyboard.once('keydown-R', () => {
      SoundManager.playClick();
      this.scene.start('GameScene', { levelId: this.levelId });
    });
  }
}
