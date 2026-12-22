import Phaser from 'phaser';
import { StorageManager } from '../utils/StorageManager.js';
import { SoundManager } from '../utils/SoundManager.js';
import { LEVELS, TOTAL_LEVELS } from '../data/levels.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
    this.overlayContainer = null;
  }

  create() {
    const { width, height } = this.scale;

    // Foundry dark background
    this.add.rectangle(width / 2, height / 2, width, height, 0x16151a);

    // Subtle floor grid
    for (let x = 0; x < width; x += 64) {
      for (let y = 0; y < height; y += 64) {
        this.add.image(x + 32, y + 32, 'floor_tile').setAlpha(0.35);
      }
    }

    // Glowing lava borders
    this.add.rectangle(width / 2, 16, width, 32, 0xff4500, 0.35);
    this.add.rectangle(width / 2, height - 16, width, 32, 0xff4500, 0.35);

    // Ambient floating embers
    this.add.particles(width / 2, height, 'particle_spark', {
      x: { min: -width / 2, max: width / 2 },
      y: 0,
      lifespan: 3800,
      speedY: { min: -90, max: -40 },
      speedX: { min: -20, max: 20 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.8, end: 0 },
      frequency: 140,
    });

    // Logo / Title Banner
    const titleBox = this.add.graphics();
    titleBox.fillStyle(0x232129, 0.92);
    titleBox.fillRoundedRect(width / 2 - 300, 56, 600, 128, 18);
    titleBox.lineStyle(3, 0xd49b35, 1);
    titleBox.strokeRoundedRect(width / 2 - 300, 56, 600, 128, 18);

    this.add.text(width / 2, 102, 'FOUNDRY SMELTING HALLS', {
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffd147',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(width / 2, 148, '2D Alchemical Factory & Thermal Puzzle', {
      fontSize: '16px',
      color: '#f3e5d0',
    }).setOrigin(0.5);

    // Decorative operator & flask
    this.add.image(width / 2 - 255, 120, 'operator').setScale(1.2);
    this.add.image(width / 2 + 255, 120, 'flask_shell').setScale(0.9);

    const unlocked = StorageManager.getUnlockedLevel();
    const totalStars = StorageManager.getTotalStars();
    const maxStars = TOTAL_LEVELS * 3;
    const totalScore = StorageManager.getTotalScore();

    this.add.text(width / 2, 200, `★ ${totalStars} / ${maxStars} Stars   •   Total Score: ${totalScore}`, {
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5);

    // Main Menu Buttons
    this._createButton(width / 2, 248, 280, 54, `PLAY (LEVEL ${unlocked})`, 0xd97706, () => {
      SoundManager.playActivate();
      this.scene.start('GameScene', { levelId: unlocked });
    });

    this._createButton(width / 2, 318, 280, 48, 'SELECT LEVEL (1–20)', 0x374151, () => {
      SoundManager.playClick();
      this._showLevelSelect();
    });

    this._createButton(width / 2, 384, 280, 48, 'HOW TO PLAY', 0x374151, () => {
      SoundManager.playClick();
      this.scene.start('TutorialScene');
    });

    this._createButton(width / 2, 450, 280, 48, 'SETTINGS', 0x374151, () => {
      SoundManager.playClick();
      this._showSettings();
    });

    this.add.text(width / 2, height - 42, 'Controls: WASD/Arrows Move • E Interact • SPACE Activate • C Cool • ESC Pause', {
      fontSize: '13px',
      color: '#9ca3af',
    }).setOrigin(0.5);
  }

  _createButton(x, y, w, h, label, bgColor, onClick) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (hover) => {
      bg.clear();
      bg.fillStyle(hover ? Phaser.Display.Color.ValueToColor(bgColor).brighten(18).color : bgColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(2, 0xd49b35, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    };
    draw(false);

    const text = this.add.text(0, 0, label, {
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', onClick);

    container.add([bg, text, hit]);
    return container;
  }

  _clearOverlay() {
    if (this.overlayContainer) {
      this.overlayContainer.destroy(true);
      this.overlayContainer = null;
    }
  }

  _showLevelSelect() {
    this._clearOverlay();
    const { width, height } = this.scale;
    const c = this.add.container(0, 0).setDepth(50);
    this.overlayContainer = c;

    const blocker = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78).setInteractive();
    c.add(blocker);

    const panel = this.add.graphics();
    panel.fillStyle(0x1f1e26, 1);
    panel.fillRoundedRect(width / 2 - 360, height / 2 - 230, 720, 460, 16);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(width / 2 - 360, height / 2 - 230, 720, 460, 16);
    c.add(panel);

    c.add(this.add.text(width / 2, height / 2 - 195, 'SELECT FOUNDRY HALL (1–20)', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5));

    const cols = 5;
    const startX = width / 2 - 240;
    const startY = height / 2 - 125;
    const gapX = 120;
    const gapY = 82;

    LEVELS.forEach((lvl, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = startX + col * gapX;
      const by = startY + row * gapY;

      const stats = StorageManager.getLevelStats(lvl.id);
      const box = this.add.graphics();
      box.fillStyle(stats.unlocked ? 0x2d2c38 : 0x18171d, 1);
      box.fillRoundedRect(bx - 48, by - 30, 96, 60, 10);
      box.lineStyle(2, stats.unlocked ? 0xd49b35 : 0x45434c, 1);
      box.strokeRoundedRect(bx - 48, by - 30, 96, 60, 10);
      c.add(box);

      const numTxt = this.add.text(bx, by - 8, stats.unlocked ? `LVL ${lvl.id}` : `🔒 ${lvl.id}`, {
        fontSize: '15px',
        fontStyle: 'bold',
        color: stats.unlocked ? '#f8fafc' : '#6b7280',
      }).setOrigin(0.5);
      c.add(numTxt);

      const starsStr = stats.stars > 0 ? '★'.repeat(stats.stars) + '☆'.repeat(3 - stats.stars) : '☆☆☆';
      const starTxt = this.add.text(bx, by + 10, starsStr, {
        fontSize: '12px',
        color: stats.stars > 0 ? '#ffd147' : '#4b5563',
      }).setOrigin(0.5);
      c.add(starTxt);

      if (stats.bestScore > 0) {
        c.add(this.add.text(bx, by + 24, `${stats.bestScore} pts`, {
          fontSize: '9px',
          color: '#94a3b8',
        }).setOrigin(0.5));
      }

      if (stats.unlocked) {
        const hit = this.add.zone(bx, by, 96, 60).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          SoundManager.playActivate();
          this.scene.start('GameScene', { levelId: lvl.id });
        });
        c.add(hit);
      }
    });

    const closeBtn = this._createButton(width / 2, height / 2 + 195, 160, 40, 'CLOSE', 0x4b5563, () => {
      SoundManager.playClick();
      this._clearOverlay();
    });
    c.add(closeBtn);
  }

  _showSettings(confirmReset = false) {
    this._clearOverlay();
    const { width, height } = this.scale;
    const c = this.add.container(0, 0).setDepth(50);
    this.overlayContainer = c;

    const blocker = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78).setInteractive();
    c.add(blocker);

    const panel = this.add.graphics();
    panel.fillStyle(0x1f1e26, 1);
    panel.fillRoundedRect(width / 2 - 240, height / 2 - 205, 480, 410, 16);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(width / 2 - 240, height / 2 - 205, 480, 410, 16);
    c.add(panel);

    c.add(this.add.text(width / 2, height / 2 - 170, 'SETTINGS', {
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5));

    const muteLabel = () => (StorageManager.getSettings().muted ? 'SOUND: MUTED' : 'SOUND: ON');
    const muteBtn = this._createButton(width / 2, height / 2 - 105, 280, 44, muteLabel(), 0x374151, () => {
      StorageManager.toggleMute();
      SoundManager.playClick();
      this._showSettings();
    });
    c.add(muteBtn);

    const volPct = Math.round((StorageManager.getSettings().sfxVolume ?? 0.7) * 100);
    const volBtn = this._createButton(width / 2, height / 2 - 48, 280, 44, `SFX VOLUME: ${volPct}%`, 0x374151, () => {
      const steps = [0.25, 0.5, 0.75, 1.0];
      const cur = StorageManager.getSettings().sfxVolume ?? 0.7;
      const next = steps.find((v) => v > cur + 0.01) ?? steps[0];
      StorageManager.setSfxVolume(next);
      SoundManager.playClick();
      this._showSettings();
    });
    c.add(volBtn);

    const touchLabel = () => `TOUCH CONTROLS: ${StorageManager.getSettings().touchControls.toUpperCase()}`;
    const touchBtn = this._createButton(width / 2, height / 2 + 9, 280, 44, touchLabel(), 0x374151, () => {
      const modes = ['auto', 'on', 'off'];
      const cur = StorageManager.getSettings().touchControls;
      const next = modes[(modes.indexOf(cur) + 1) % modes.length];
      StorageManager.updateSettings({ touchControls: next });
      SoundManager.playClick();
      this._showSettings();
    });
    c.add(touchBtn);

    const resetLabel = confirmReset ? 'CONFIRM RESET?' : 'RESET PROGRESS';
    const resetColor = confirmReset ? 0xdc2626 : 0x991b1b;
    const resetBtn = this._createButton(width / 2, height / 2 + 72, 280, 44, resetLabel, resetColor, () => {
      if (!confirmReset) {
        SoundManager.playWarning();
        this._showSettings(true);
        return;
      }
      StorageManager.resetProgress();
      SoundManager.playError();
      this._showSettings(false);
    });
    c.add(resetBtn);

    const closeBtn = this._createButton(width / 2, height / 2 + 148, 160, 40, 'BACK', 0x4b5563, () => {
      SoundManager.playClick();
      this._clearOverlay();
    });
    c.add(closeBtn);
  }
}
