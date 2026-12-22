import Phaser from 'phaser';

export class SlagPool {
  constructor(scene, { x, y, col, row, coolRate = 7, onMelt, onCrustFormed }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.col = col;
    this.row = row;
    this.coolRate = coolRate;
    this.onMelt = onMelt;
    this.onCrustFormed = onCrustFormed;

    this.heat = 100; // 100 = molten, 0 = hard crust
    this.isCrusted = false;
    this.selected = false;
    this.animTime = Math.random() * 10;

    this.container = scene.add.container(x, y);
    this.container.setDepth(12);

    this.rim = scene.add.image(0, 0, 'slag_rim');
    this.lavaGraphics = scene.add.graphics();
    this.selectionRing = scene.add.graphics();

    this.statusLabel = scene.add.text(0, 36, 'MOLTEN', {
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#ff9f1c',
      backgroundColor: '#1b1a1e',
      padding: { x: 4, y: 1 },
    }).setOrigin(0.5);

    this.container.add([this.rim, this.lavaGraphics, this.selectionRing, this.statusLabel]);

    this.rim.setInteractive({ useHandCursor: true });
    this.rim.on('pointerdown', () => {
      if (this.onMelt) this.onMelt(this);
    });
    this.rim.on('pointerover', () => this.setSelected(true));
    this.rim.on('pointerout', () => this.setSelected(false));

    this._redraw();
  }

  setSelected(val) {
    this.selected = val;
    this.selectionRing.clear();
    if (val) {
      this.selectionRing.lineStyle(3, 0xff9f1c, 0.95);
      this.selectionRing.strokeRoundedRect(-36, -36, 72, 72, 14);
    }
  }

  reheat() {
    const wasCrusted = this.isCrusted;
    this.heat = 100;
    this.isCrusted = false;
    this._redraw();

    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.12,
      scaleY: 1.12,
      duration: 120,
      yoyo: true,
    });
    return wasCrusted;
  }

  update(dt) {
    this.animTime += dt;
    if (!this.isCrusted) {
      this.heat = Math.max(0, this.heat - this.coolRate * dt);
      if (this.heat <= 0) {
        this.isCrusted = true;
        this.lavaGraphics.x = 0;
        if (this.onCrustFormed) this.onCrustFormed(this);
      } else if (this.heat < 25) {
        this.lavaGraphics.x = Math.sin(this.animTime * 42) * 1.4;
      } else {
        this.lavaGraphics.x = 0;
      }
      this._redraw();
    }
  }

  _redraw() {
    const g = this.lavaGraphics;
    g.clear();

    if (this.isCrusted) {
      // Hard dark jagged slag crust
      g.fillStyle(0x3f3d46, 1);
      g.fillRoundedRect(-24, -24, 48, 48, 10);
      g.lineStyle(2, 0x18171c, 1);
      g.lineBetween(-16, -12, 12, 14);
      g.lineBetween(14, -14, -12, 16);
      g.lineStyle(2, 0xe63946, 0.85);
      g.strokeRoundedRect(-24, -24, 48, 48, 10);

      this.statusLabel.setText('CRUST! [MELT]');
      this.statusLabel.setColor('#ff6b6b');
    } else {
      const pct = this.heat / 100;
      const pulse = Math.sin(this.animTime * 4) * 0.08;
      const color = pct > 0.45 ? 0xff5400 : 0xb45309;
      g.fillStyle(color, Math.min(1, 0.88 + pulse));
      g.fillRoundedRect(-24, -24, 48, 48, 12);
      g.fillStyle(0xffd147, Phaser.Math.Clamp(0.32 + pct * 0.45 + pulse, 0.1, 1));
      g.fillCircle(-6, -4, 7.5 + pulse * 10);
      g.fillCircle(8, 7, 5.5 + pulse * 8);

      this.statusLabel.setText(`${Math.round(this.heat)}%`);
      this.statusLabel.setColor(pct > 0.35 ? '#ffd147' : '#fb7185');
    }
  }

  destroy() {
    this.container.destroy(true);
  }
}
