import Phaser from 'phaser';
import { TILE_SIZE } from '../data/levels.js';

export class ConveyorBelt {
  constructor(scene, { row, startCol, endCol, dir, reversible = false, gridOriginX, gridOriginY }) {
    this.scene = scene;
    this.row = row;
    this.startCol = startCol;
    this.endCol = endCol;
    this.dir = dir; // 1 = right, -1 = left
    this.reversible = reversible;
    this.gridOriginX = gridOriginX;
    this.gridOriginY = gridOriginY;

    this.y = gridOriginY + row * TILE_SIZE + TILE_SIZE / 2;
    this.startX = gridOriginX + startCol * TILE_SIZE;
    this.endX = gridOriginX + (endCol + 1) * TILE_SIZE;
    this.width = this.endX - this.startX;

    this.chevronOffset = 0;
    this.flashTimer = 0;

    this.container = scene.add.container(0, 0);
    this.bgGraphics = scene.add.graphics();
    this.chevronGraphics = scene.add.graphics();
    this.container.add([this.bgGraphics, this.chevronGraphics]);

    this._drawBase();
  }

  _drawBase() {
    const g = this.bgGraphics;
    g.clear();

    const top = this.y - 22;
    const h = 44;

    // Outer metallic frame
    g.fillStyle(0x1c1b22, 1);
    g.fillRoundedRect(this.startX + 4, top, this.width - 8, h, 8);
    g.lineStyle(2, this.reversible ? 0xd49b35 : 0x52505e, 1);
    g.strokeRoundedRect(this.startX + 4, top, this.width - 8, h, 8);

    // Inner belt track
    g.fillStyle(0x2d2c36, 1);
    g.fillRoundedRect(this.startX + 8, top + 5, this.width - 16, h - 10, 5);

    // Metallic end-cap rollers
    g.fillStyle(0x52505e, 1);
    g.fillRoundedRect(this.startX + 6, top + 3, 8, h - 6, 3);
    g.fillRoundedRect(this.endX - 14, top + 3, 8, h - 6, 3);
    g.fillStyle(0x9ca3af, 0.7);
    g.fillCircle(this.startX + 10, this.y, 2);
    g.fillCircle(this.endX - 10, this.y, 2);

    // Small reversible indicator badge on top border
    if (this.reversible) {
      const badge = this.scene.add.text(this.startX + this.width / 2, top - 2, '⇄ REV', {
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#fbbf24',
        backgroundColor: '#1b1a1e',
        padding: { x: 4, y: 1 },
      }).setOrigin(0.5);
      this.container.add(badge);
    }
  }

  reverse() {
    this.dir *= -1;
    this.flashTimer = 0.45;
  }

  update(dt, speed, isBlocked) {
    if (!isBlocked) {
      this.chevronOffset = (this.chevronOffset + this.dir * speed * dt * 0.6) % 28;
      if (this.chevronOffset < 0) this.chevronOffset += 28;
    }

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }

    this._drawChevrons(isBlocked);
  }

  _drawChevrons(isBlocked) {
    const g = this.chevronGraphics;
    g.clear();

    const color = this.flashTimer > 0
      ? 0xffd147
      : isBlocked
        ? 0xe63946
        : this.reversible
          ? 0xf59e0b
          : 0x38bdf8;
    const alpha = isBlocked ? 0.4 : 0.75;

    g.lineStyle(3, color, alpha);

    const minX = this.startX + 18;
    const maxX = this.endX - 18;
    const step = 28;

    for (let x = minX + this.chevronOffset; x < maxX; x += step) {
      const tipX = x + this.dir * 6;
      const tailX = x - this.dir * 5;
      g.beginPath();
      g.moveTo(tailX, this.y - 8);
      g.lineTo(tipX, this.y);
      g.lineTo(tailX, this.y + 8);
      g.strokePath();
    }
  }

  containsX(x) {
    return x >= this.startX && x <= this.endX;
  }

  destroy() {
    this.container.destroy(true);
  }
}
