import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';
import { StorageManager } from '../utils/StorageManager.js';
import { createUIButton } from '../utils/UIButton.js';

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
    panel.fillRoundedRect(width / 2 - 200, height / 2 - 190, 400, 380, 16);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(width / 2 - 200, height / 2 - 190, 400, 380, 16);

    this.add.text(width / 2, height / 2 - 148, 'PAUSED', {
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 - 112, `Foundry Hall Level ${this.levelId}`, {
      fontSize: '15px',
      color: '#cbd5e1',
    }).setOrigin(0.5);

    createUIButton(this, width / 2, height / 2 - 58, 240, 46, 'RESUME [ESC]', 0xd97706, () => {
      SoundManager.playClick();
      this._resumeGame();
    }, { fontSize: '17px' });

    const muteBtn = createUIButton(
      this,
      width / 2,
      height / 2,
      240,
      44,
      StorageManager.getSettings().muted ? 'SOUND: MUTED [M]' : 'SOUND: ON [M]',
      0x374151,
      () => {
        const next = StorageManager.toggleMute();
        if (!next.muted) SoundManager.playClick();
        const labelText = muteBtn.list[1];
        if (labelText) labelText.setText(next.muted ? 'SOUND: MUTED [M]' : 'SOUND: ON [M]');
      },
      { fontSize: '16px' }
    );

    createUIButton(this, width / 2, height / 2 + 58, 240, 44, 'RESTART [R]', 0x374151, () => {
      SoundManager.playClick();
      this.scene.stop('GameScene');
      this.scene.start('GameScene', { levelId: this.levelId });
    }, { fontSize: '16px' });

    createUIButton(this, width / 2, height / 2 + 116, 240, 44, 'MAIN MENU', 0x4b5563, () => {
      SoundManager.playClick();
      this.scene.stop('GameScene');
      this.scene.start('MainMenuScene');
    }, { fontSize: '16px' });

    this.input.keyboard.once('keydown-ESC', () => {
      this._resumeGame();
    });

    this.input.keyboard.once('keydown-R', () => {
      SoundManager.playClick();
      this.scene.stop('GameScene');
      this.scene.start('GameScene', { levelId: this.levelId });
    });

    this.input.keyboard.on('keydown-M', () => {
      const next = StorageManager.toggleMute();
      if (!next.muted) SoundManager.playClick();
      const labelText = muteBtn.list[1];
      if (labelText) labelText.setText(next.muted ? 'SOUND: MUTED [M]' : 'SOUND: ON [M]');
    });
  }

  _resumeGame() {
    this.scene.resume('GameScene');
    this.scene.stop();
  }
}
