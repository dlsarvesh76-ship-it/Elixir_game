export const PALETTE = {
  charcoal: 0x1b1a1e,
  darkGrey: 0x2b2a30,
  midGrey: 0x45434c,
  lightMetal: 0x7c7a86,
  brass: 0xd49b35,
  orange: 0xff7b1c,
  yellow: 0xffd147,
  red: 0xe63946,
  lavaGlow: 0xff4500,
  cyan: 0x38bdf8,
  emerald: 0x34d399,
  purple: 0xc084fc,
  white: 0xf8f9fa,
};

export const ELEMENT_COLORS = {
  amber: { hex: 0xff9f1c, css: '#ff9f1c', label: 'Amber' },
  azure: { hex: 0x38bdf8, css: '#38bdf8', label: 'Azure' },
  emerald: { hex: 0x34d399, css: '#34d399', label: 'Emerald' },
  crimson: { hex: 0xf43f5e, css: '#f43f5e', label: 'Crimson' },
};

export class TextureGenerator {
  static generateAll(scene) {
    if (scene.textures.exists('particle_soft')) return;

    this._createParticles(scene);
    this._createFloorTile(scene);
    this._createOperator(scene);
    this._createCondenser(scene);
    this._createVaporVent(scene);
    this._createFlask(scene);
    this._createSlagPool(scene);
    this._createElixirIcon(scene);
  }

  static _createParticles(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Soft white circle for steam/glow/sparks
    g.fillStyle(0xffffff, 1);
    g.fillCircle(16, 16, 14);
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(16, 16, 16);
    g.generateTexture('particle_soft', 32, 32);
    g.clear();

    // Small crisp spark
    g.fillStyle(0xffd147, 1);
    g.fillCircle(6, 6, 5);
    g.generateTexture('particle_spark', 12, 12);
    g.destroy();
  }

  static _createFloorTile(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const s = 64;
    g.fillStyle(0x232227, 1);
    g.fillRect(0, 0, s, s);
    g.lineStyle(2, 0x18171b, 1);
    g.strokeRect(1, 1, s - 2, s - 2);
    // Subtle metallic rivets
    g.fillStyle(0x3a3842, 1);
    g.fillCircle(7, 7, 2);
    g.fillCircle(s - 7, 7, 2);
    g.fillCircle(7, s - 7, 2);
    g.fillCircle(s - 7, s - 7, 2);
    g.generateTexture('floor_tile', s, s);
    g.destroy();
  }

  static _createOperator(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 52;
    const h = 56;
    const cx = w / 2;

    // Shadow
    g.fillStyle(0x000000, 0.35);
    g.fillEllipse(cx, 50, 32, 10);

    // Boots
    g.fillStyle(0x1f1d24, 1);
    g.fillRoundedRect(15, 40, 9, 10, 3);
    g.fillRoundedRect(28, 40, 9, 10, 3);

    // Body / Apron
    g.fillStyle(0x4a5568, 1);
    g.fillRoundedRect(13, 22, 26, 22, 6);
    g.fillStyle(0xd97706, 1);
    g.fillRoundedRect(16, 24, 20, 18, 4);

    // Belt
    g.fillStyle(0x2d2a32, 1);
    g.fillRect(13, 35, 26, 4);
    g.fillStyle(0xffd147, 1);
    g.fillRect(23, 35, 6, 4);

    // Head
    g.fillStyle(0xf6d5b0, 1);
    g.fillCircle(cx, 16, 11);

    // Hard hat / Foundry helmet
    g.fillStyle(0xf59e0b, 1);
    g.fillEllipse(cx, 10, 26, 12);
    g.fillStyle(0xd97706, 1);
    g.fillRect(11, 10, 30, 4);

    // Goggles
    g.fillStyle(0x1e293b, 1);
    g.fillRoundedRect(15, 13, 9, 7, 2);
    g.fillRoundedRect(28, 13, 9, 7, 2);
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(19.5, 16.5, 2.5);
    g.fillCircle(32.5, 16.5, 2.5);

    g.generateTexture('operator', w, h);
    g.destroy();
  }

  static _createCondenser(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 72;
    const h = 72;

    // Base chassis
    g.fillStyle(0x33313b, 1);
    g.fillRoundedRect(4, 10, w - 8, h - 14, 10);
    g.lineStyle(3, 0x6b6878, 1);
    g.strokeRoundedRect(4, 10, w - 8, h - 14, 10);

    // Brass pipes on top
    g.fillStyle(0xd49b35, 1);
    g.fillRoundedRect(14, 2, 12, 14, 3);
    g.fillRoundedRect(46, 2, 12, 14, 3);

    // Center chamber window
    g.fillStyle(0x16151a, 1);
    g.fillCircle(36, 40, 16);
    g.lineStyle(3, 0xd49b35, 1);
    g.strokeCircle(36, 40, 16);

    // Corner rivets
    g.fillStyle(0x9ca3af, 1);
    g.fillCircle(12, 18, 2.5);
    g.fillCircle(60, 18, 2.5);
    g.fillCircle(12, 60, 2.5);
    g.fillCircle(60, 60, 2.5);

    g.generateTexture('condenser_base', w, h);
    g.destroy();
  }

  static _createVaporVent(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 64;
    const h = 64;

    g.fillStyle(0x2d2b35, 1);
    g.fillRoundedRect(6, 6, 52, 52, 12);
    g.lineStyle(3, 0xd49b35, 1);
    g.strokeRoundedRect(6, 6, 52, 52, 12);

    // Vent grate
    g.fillStyle(0x121116, 1);
    g.fillCircle(32, 32, 18);
    g.lineStyle(3, 0x52505e, 1);
    g.lineBetween(18, 24, 46, 24);
    g.lineBetween(16, 32, 48, 32);
    g.lineBetween(18, 40, 46, 40);

    g.generateTexture('vapor_vent', w, h);
    g.destroy();
  }

  static _createFlask(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 74;
    const h = 86;

    // Pedestal
    g.fillStyle(0x3a3844, 1);
    g.fillRoundedRect(10, 68, 54, 14, 4);
    g.lineStyle(2, 0xd49b35, 1);
    g.strokeRoundedRect(10, 68, 54, 14, 4);

    // Flask neck
    g.fillStyle(0x94a3b8, 0.25);
    g.fillRoundedRect(27, 6, 20, 18, 4);
    g.lineStyle(3, 0xcbd5e1, 0.9);
    g.strokeRoundedRect(27, 6, 20, 18, 4);

    // Flask rim
    g.fillStyle(0xd49b35, 1);
    g.fillRoundedRect(23, 3, 28, 6, 3);

    // Flask bulb outline
    g.fillStyle(0x0f172a, 0.45);
    g.fillCircle(37, 46, 24);
    g.lineStyle(3, 0xe2e8f0, 0.9);
    g.strokeCircle(37, 46, 24);

    // Glass highlight
    g.lineStyle(2, 0xffffff, 0.45);
    g.beginPath();
    g.arc(37, 46, 19, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(250));
    g.strokePath();

    g.generateTexture('flask_shell', w, h);
    g.destroy();
  }

  static _createSlagPool(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = 68;
    const h = 68;

    // Outer stone rim
    g.fillStyle(0x2a262c, 1);
    g.fillRoundedRect(2, 2, w - 4, h - 4, 16);
    g.lineStyle(2, 0x4b4452, 1);
    g.strokeRoundedRect(2, 2, w - 4, h - 4, 16);

    g.generateTexture('slag_rim', w, h);
    g.destroy();
  }

  static _createElixirIcon(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xd49b35, 1);
    g.fillRect(11, 2, 10, 5);
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(16, 18, 10);
    g.lineStyle(2, 0xffffff, 0.9);
    g.strokeCircle(16, 18, 10);
    g.fillStyle(0xffffff, 0.7);
    g.fillCircle(12, 14, 3);
    g.generateTexture('elixir_icon', 32, 32);
    g.destroy();
  }
}
