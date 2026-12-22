import Phaser from 'phaser';
import { ELEMENT_COLORS } from '../utils/TextureGenerator.js';

export class VaporItem {
  constructor(scene, { x, y, color = 'amber', laneRow }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.color = color;
    this.laneRow = laneRow;
    this.state = 'vapor'; // 'vapor' | 'liquid'
    this.carried = false;
    this.age = 0;
    this.destroyed = false;

    const palette = ELEMENT_COLORS[color] || ELEMENT_COLORS.amber;
    this.hexColor = palette.hex;

    this.container = scene.add.container(x, y);
    this.container.setDepth(15);

    this.glow = scene.add.image(0, 0, 'particle_soft')
      .setTint(this.hexColor)
      .setAlpha(0.45)
      .setScale(1.25);

    this.graphic = scene.add.graphics();
    this.label = scene.add.text(0, 0, 'V', {
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.container.add([this.glow, this.graphic, this.label]);
    this._redraw();
  }

  _redraw() {
    const g = this.graphic;
    g.clear();

    if (this.state === 'vapor') {
      // Swirly gas orb
      g.fillStyle(this.hexColor, 0.85);
      g.fillCircle(0, 0, 14);
      g.lineStyle(2, 0xffffff, 0.75);
      g.strokeCircle(0, 0, 14);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(-4, -4, 4);
      this.label.setText('V');
    } else {
      // Condensed liquid vial
      g.fillStyle(0x1e293b, 0.9);
      g.fillRoundedRect(-10, -14, 20, 26, 6);
      g.fillStyle(this.hexColor, 1);
      g.fillRoundedRect(-8, -6, 16, 16, 4);
      g.lineStyle(2, 0xe2e8f0, 0.95);
      g.strokeRoundedRect(-10, -14, 20, 26, 6);
      // Cork
      g.fillStyle(0xd49b35, 1);
      g.fillRect(-6, -18, 12, 5);
      this.label.setText('L');
    }
  }

  condense() {
    if (this.state === 'liquid') return false;
    this.state = 'liquid';
    this._redraw();
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 120,
      yoyo: true,
    });
    return true;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    this.container.setPosition(x, y);
  }

  update(dt) {
    if (this.destroyed) return;
    this.age += dt;
    const pulse = 1 + Math.sin(this.age * 6) * 0.08;
    this.glow.setScale(1.25 * pulse);

    // Subtle floating bob for vapor orbs, grounded feel for liquid vials
    const bobOffset = this.state === 'vapor' ? Math.sin(this.age * 4.5) * 3 : 0;
    this.graphic.y = bobOffset;
    this.label.y = bobOffset;
    this.glow.y = bobOffset;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.container.destroy(true);
  }
}
