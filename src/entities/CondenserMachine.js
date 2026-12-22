import Phaser from 'phaser';
import { ELEMENT_COLORS } from '../utils/TextureGenerator.js';

export class CondenserMachine {
  constructor(scene, { x, y, color = 'amber', laneRow, onActivate }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.color = color;
    this.laneRow = laneRow;
    this.onActivate = onActivate;
    this.cooldown = 0;
    this.maxCooldown = 0.25;
    this.selected = false;

    const palette = ELEMENT_COLORS[color] || ELEMENT_COLORS.amber;
    this.hexColor = palette.hex;

    this.container = scene.add.container(x, y);
    this.container.setDepth(20);

    this.selectionRing = scene.add.graphics();
    this.cooldownRing = scene.add.graphics();
    this.baseSprite = scene.add.image(0, 0, 'condenser_base');
    this.coreGlow = scene.add.image(0, 4, 'particle_soft')
      .setTint(this.hexColor)
      .setScale(0.95)
      .setAlpha(0.7);

    this.statusText = scene.add.text(0, -44, 'CONDENSE', {
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#ffd147',
      backgroundColor: '#1b1a1e',
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5);

    this.container.add([this.selectionRing, this.baseSprite, this.coreGlow, this.cooldownRing, this.statusText]);

    this.baseSprite.setInteractive({ useHandCursor: true });
    this.baseSprite.on('pointerdown', () => {
      if (this.onActivate) this.onActivate(this);
    });
    this.baseSprite.on('pointerover', () => {
      this.setSelected(true);
    });
    this.baseSprite.on('pointerout', () => {
      this.setSelected(false);
    });

    this._drawRing();
  }

  setSelected(val) {
    this.selected = val;
    this._drawRing();
  }

  _drawRing() {
    const g = this.selectionRing;
    g.clear();
    if (this.selected) {
      g.lineStyle(3, 0xffd147, 0.95);
      g.strokeRoundedRect(-40, -40, 80, 80, 14);
    }
  }

  triggerPulse(success) {
    this.cooldown = this.maxCooldown;
    this.scene.tweens.add({
      targets: this.container,
      scaleX: success ? 1.15 : 0.95,
      scaleY: success ? 1.15 : 0.95,
      duration: 110,
      yoyo: true,
    });
    this.coreGlow.setTint(success ? 0xffffff : 0xe63946);
    this.scene.time.delayedCall(140, () => {
      if (this.coreGlow && this.coreGlow.active) {
        this.coreGlow.setTint(this.hexColor);
      }
    });
  }

  update(dt, hasNearbyVapor) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }

    this.cooldownRing.clear();
    if (this.cooldown > 0) {
      const pct = this.cooldown / this.maxCooldown;
      const startAngle = Phaser.Math.DegToRad(-90);
      const endAngle = startAngle + Phaser.Math.PI2 * pct;
      this.cooldownRing.lineStyle(3, 0xffd147, 0.9);
      this.cooldownRing.beginPath();
      this.cooldownRing.arc(0, 4, 21, startAngle, endAngle, false);
      this.cooldownRing.strokePath();
    }

    if (hasNearbyVapor) {
      this.coreGlow.setAlpha(0.85 + Math.sin(this.scene.time.now * 0.012) * 0.15);
      this.statusText.setColor('#34d399');
      this.statusText.setText('READY [SPACE]');
    } else {
      this.coreGlow.setAlpha(0.35);
      this.statusText.setColor('#cbd5e1');
      this.statusText.setText('CONDENSER');
    }
  }

  destroy() {
    this.container.destroy(true);
  }
}
