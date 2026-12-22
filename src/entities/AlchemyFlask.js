import Phaser from 'phaser';
import { ELEMENT_COLORS } from '../utils/TextureGenerator.js';

export class AlchemyFlask {
  constructor(scene, { x, y, color = 'amber', laneRow, onCool, onOverheat }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.color = color;
    this.laneRow = laneRow;
    this.onCool = onCool;
    this.onOverheat = onOverheat;

    this.temperature = 15; // 0 to 100
    this.fillLevel = 0;    // Visual fill animation
    this.overheated = false;
    this.selected = false;

    const palette = ELEMENT_COLORS[color] || ELEMENT_COLORS.amber;
    this.hexColor = palette.hex;

    this.container = scene.add.container(x, y);
    this.container.setDepth(22);

    this.selectionRing = scene.add.graphics();
    this.warningRing = scene.add.graphics();
    this.liquidGraphics = scene.add.graphics();
    this.shell = scene.add.image(0, 0, 'flask_shell');

    // Temperature bar above flask
    this.tempBg = scene.add.graphics();
    this.tempFill = scene.add.graphics();

    this.tempText = scene.add.text(0, -56, '15°C', {
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#f8fafc',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.coolBadge = scene.add.text(0, 50, 'COOL [C]', {
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#38bdf8',
      backgroundColor: '#0f172a',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.coolBadge.on('pointerdown', () => {
      if (this.onCool) this.onCool(this);
    });

    this.shell.setInteractive({ useHandCursor: true });
    this.shell.on('pointerdown', () => {
      if (this.onCool) this.onCool(this);
    });
    this.shell.on('pointerover', () => this.setSelected(true));
    this.shell.on('pointerout', () => this.setSelected(false));

    this.container.add([
      this.selectionRing,
      this.warningRing,
      this.liquidGraphics,
      this.shell,
      this.tempBg,
      this.tempFill,
      this.tempText,
      this.coolBadge,
    ]);

    this._drawTempBar();
    this._drawLiquid();
    this._drawWarningRing();
  }

  setSelected(val) {
    this.selected = val;
    this.selectionRing.clear();
    if (val) {
      this.selectionRing.lineStyle(3, 0x38bdf8, 0.95);
      this.selectionRing.strokeRoundedRect(-42, -46, 84, 96, 14);
    }
  }

  addHeat(amount) {
    if (this.overheated) return;
    this.temperature = Math.min(100, this.temperature + amount);
    this.fillLevel = Math.min(1, this.fillLevel + 0.35);

    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.12,
      scaleY: 1.12,
      duration: 120,
      yoyo: true,
    });

    if (this.temperature >= 100) {
      this.overheated = true;
      if (this.onOverheat) this.onOverheat(this);
    }
  }

  cool(amount) {
    if (this.overheated) return false;
    const prev = this.temperature;
    this.temperature = Math.max(10, this.temperature - amount);
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 0.94,
      scaleY: 1.06,
      duration: 130,
      yoyo: true,
    });
    return prev > 12;
  }

  update(dt, ambientHeat) {
    if (this.overheated) return;

    if (ambientHeat > 0) {
      this.temperature = Math.min(100, this.temperature + ambientHeat * dt);
      if (this.temperature >= 100) {
        this.overheated = true;
        if (this.onOverheat) this.onOverheat(this);
        return;
      }
    }

    if (this.fillLevel > 0.25) {
      this.fillLevel = Math.max(0.25, this.fillLevel - dt * 0.2);
    }

    this._drawTempBar();
    this._drawLiquid();
    this._drawWarningRing();
  }

  _drawWarningRing() {
    this.warningRing.clear();
    if (this.temperature >= 75) {
      const pulse = 0.45 + Math.sin(this.scene.time.now * 0.015) * 0.45;
      this.warningRing.lineStyle(3, 0xe63946, pulse);
      this.warningRing.strokeCircle(0, 3, 29);
    }
  }

  _drawLiquid() {
    const g = this.liquidGraphics;
    g.clear();
    const radius = 21;
    const clampedFill = Phaser.Math.Clamp(this.fillLevel, 0.12, 1);
    const centerY = 3; // relative to flask bulb center (y=46 in 86px sprite => +3 from center)
    const waterTopY = centerY + radius - radius * 2 * clampedFill;

    // Draw horizontal liquid slices clipped inside the circular bulb
    g.fillStyle(this.hexColor, 0.85);
    const step = 2;
    for (let y = Math.ceil(waterTopY); y <= centerY + radius; y += step) {
      const dy = y - centerY;
      if (Math.abs(dy) >= radius) continue;
      const halfW = Math.sqrt(radius * radius - dy * dy);
      g.fillRect(-halfW, y, halfW * 2, step + 0.5);
    }

    // Subtle meniscus highlight near liquid surface
    const surfaceDy = waterTopY - centerY;
    if (Math.abs(surfaceDy) < radius - 2) {
      const surfHalfW = Math.sqrt(radius * radius - surfaceDy * surfaceDy);
      g.fillStyle(0xffffff, 0.35);
      g.fillRect(-surfHalfW + 2, waterTopY, Math.max(0, surfHalfW * 2 - 4), 2);
    }
  }

  _drawTempBar() {
    const bg = this.tempBg;
    const fill = this.tempFill;
    bg.clear();
    fill.clear();

    const w = 60;
    const h = 8;
    const x = -w / 2;
    const y = -48;

    bg.fillStyle(0x0f172a, 0.9);
    bg.fillRoundedRect(x - 1, y - 1, w + 2, h + 2, 4);

    const pct = Phaser.Math.Clamp(this.temperature / 100, 0, 1);
    const barColor = pct >= 0.75 ? 0xe63946 : pct >= 0.5 ? 0xf59e0b : 0x38bdf8;
    fill.fillStyle(barColor, 1);
    fill.fillRoundedRect(x, y, Math.max(4, w * pct), h, 3);

    this.tempText.setText(`${Math.round(this.temperature)}°C`);
    if (pct >= 0.75) {
      this.tempText.setColor('#ff6b6b');
    } else {
      this.tempText.setColor('#f8fafc');
    }
  }

  destroy() {
    this.container.destroy(true);
  }
}
