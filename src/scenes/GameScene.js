import Phaser from 'phaser';
import { getLevelConfig, GRID_COLS, GRID_ROWS, TILE_SIZE } from '../data/levels.js';
import { ConveyorBelt } from '../entities/ConveyorBelt.js';
import { VaporItem } from '../entities/VaporItem.js';
import { CondenserMachine } from '../entities/CondenserMachine.js';
import { AlchemyFlask } from '../entities/AlchemyFlask.js';
import { SlagPool } from '../entities/SlagPool.js';
import { SoundManager } from '../utils/SoundManager.js';
import { StorageManager } from '../utils/StorageManager.js';
import { ELEMENT_COLORS } from '../utils/TextureGenerator.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.levelId = data?.levelId || 1;
    this.level = getLevelConfig(this.levelId);
  }

  create() {
    const { width, height } = this.scale;

    this.gridOriginX = Math.floor((width - GRID_COLS * TILE_SIZE) / 2);
    this.gridOriginY = 92;

    this.elixirsProduced = 0;
    this.timeRemaining = this.level.timeLimit;
    this.activationCount = 0;
    this.spawnTimer = 1.0; // First vapor spawns quickly
    this.warningCooldown = 0;
    this.ended = false;
    this.carriedItem = null;
    this.comboStreak = 0;
    this.comboTimer = 0;
    this.comboBonusScore = 0;

    this.belts = [];
    this.items = [];
    this.condensers = [];
    this.flasks = [];
    this.slagPools = [];
    this.vents = [];

    this.touchDir = { x: 0, y: 0 };

    this._buildEnvironment(width, height);
    this._buildLevelEntities();
    this._buildPlayer();
    this._buildHUD(width);
    this._setupInput();
    this._setupTouchControls(width, height);

    if (this.level.tutorialTips && this.level.tutorialTips.length > 0) {
      this._showBanner(this.level.tutorialTips[0], '#ffd147', 4000);
      this.tipIndex = 1;
      this.tipTimer = this.time.addEvent({
        delay: 5500,
        repeat: this.level.tutorialTips.length - 2,
        callback: () => {
          if (this.ended) return;
          const tip = this.level.tutorialTips[this.tipIndex];
          if (tip) this._showBanner(tip, '#38bdf8', 4200);
          this.tipIndex++;
        },
      });
    }

    this.events.once('shutdown', this._cleanup, this);
  }

  _buildEnvironment(width, height) {
    // Dark foundry backdrop
    this.add.rectangle(width / 2, height / 2, width, height, 0x141318);

    // Molten lava trenches along top and bottom of factory floor
    this.add.rectangle(width / 2, this.gridOriginY - 8, GRID_COLS * TILE_SIZE + 16, 16, 0xff4500, 0.55);
    this.add.rectangle(width / 2, this.gridOriginY + GRID_ROWS * TILE_SIZE + 8, GRID_COLS * TILE_SIZE + 16, 16, 0xff4500, 0.55);

    // Floor tiles
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tx = this.gridOriginX + c * TILE_SIZE + TILE_SIZE / 2;
        const ty = this.gridOriginY + r * TILE_SIZE + TILE_SIZE / 2;
        this.add.image(tx, ty, 'floor_tile');
      }
    }

    // Outer metallic frame
    const frame = this.add.graphics();
    frame.lineStyle(4, 0x52505e, 1);
    frame.strokeRect(
      this.gridOriginX - 2,
      this.gridOriginY - 2,
      GRID_COLS * TILE_SIZE + 4,
      GRID_ROWS * TILE_SIZE + 4
    );

    // Ambient foundry embers
    this.add.particles(width / 2, height - 20, 'particle_spark', {
      x: { min: -380, max: 380 },
      lifespan: 2400,
      speedY: { min: -55, max: -25 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.6, end: 0 },
      frequency: 260,
    }).setDepth(5);
  }

  _buildLevelEntities() {
    // Build Conveyor Belts, Vents, Condensers, and Flasks per lane
    for (const lane of this.level.lanes) {
      const belt = new ConveyorBelt(this, {
        row: lane.row,
        startCol: lane.startCol,
        endCol: lane.endCol,
        dir: lane.dir,
        reversible: Boolean(lane.reversible && this.level.enableReversal),
        gridOriginX: this.gridOriginX,
        gridOriginY: this.gridOriginY,
      });
      this.belts.push(belt);

      const y = this.gridOriginY + lane.row * TILE_SIZE + TILE_SIZE / 2;

      // Vapor Vent
      const ventX = this.gridOriginX + lane.ventCol * TILE_SIZE + TILE_SIZE / 2;
      const ventSprite = this.add.image(ventX, y, 'vapor_vent').setDepth(18);
      const colorHex = (ELEMENT_COLORS[lane.color] || ELEMENT_COLORS.amber).hex;
      const ventGlow = this.add.image(ventX, y, 'particle_soft')
        .setTint(colorHex)
        .setAlpha(0.45)
        .setScale(0.9)
        .setDepth(19);
      this.vents.push({ x: ventX, y, row: lane.row, color: lane.color, sprite: ventSprite, glow: ventGlow });

      // Condenser Machines
      for (const cCol of lane.condenserCols) {
        const cx = this.gridOriginX + cCol * TILE_SIZE + TILE_SIZE / 2;
        const condenser = new CondenserMachine(this, {
          x: cx,
          y,
          color: lane.color,
          laneRow: lane.row,
          onActivate: (m) => this._activateCondenser(m),
        });
        this.condensers.push(condenser);
      }

      // Alchemy Flask
      const fx = this.gridOriginX + lane.flaskCol * TILE_SIZE + TILE_SIZE / 2;
      const flask = new AlchemyFlask(this, {
        x: fx,
        y,
        color: lane.color,
        laneRow: lane.row,
        onCool: (f) => this._coolFlask(f),
        onOverheat: (f) => this._handleGameOver(`Flask Overheated! (${ELEMENT_COLORS[f.color]?.label || ''} Flask reached 100°C)`),
      });
      this.flasks.push(flask);
    }

    // Build Slag Pools
    if (this.level.enableSlag && this.level.slagPools) {
      for (const sp of this.level.slagPools) {
        const sx = this.gridOriginX + sp.col * TILE_SIZE + TILE_SIZE / 2;
        const sy = this.gridOriginY + sp.row * TILE_SIZE + TILE_SIZE / 2;
        const pool = new SlagPool(this, {
          x: sx,
          y: sy,
          col: sp.col,
          row: sp.row,
          coolRate: this.level.slagCoolRate || 7,
          onMelt: (p) => this._meltSlag(p),
          onCrustFormed: () => this._onSlagCrustFormed(),
        });
        this.slagPools.push(pool);
      }
    }
  }

  _buildPlayer() {
    const startX = this.gridOriginX + (GRID_COLS / 2) * TILE_SIZE;
    const startY = this.gridOriginY + (GRID_ROWS / 2) * TILE_SIZE;

    this.player = this.add.image(startX, startY, 'operator').setDepth(30);
    this.playerCarryRing = this.add.graphics().setDepth(29);
  }

  _buildHUD(width) {
    // Top HUD bar
    const hudBg = this.add.graphics().setDepth(40);
    hudBg.fillStyle(0x1b1a20, 0.94);
    hudBg.fillRect(0, 0, width, 76);
    hudBg.lineStyle(2, 0xd49b35, 1);
    hudBg.lineBetween(0, 76, width, 76);

    // Level Title
    this.add.text(18, 14, `LEVEL ${this.level.id}: ${this.level.name.toUpperCase()}`, {
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setDepth(41);

    this.add.text(18, 38, this.level.subtitle, {
      fontSize: '12px',
      color: '#cbd5e1',
    }).setDepth(41);

    // Elixir Counter
    this.add.image(385, 38, 'elixir_icon').setDepth(41);
    this.elixirText = this.add.text(408, 22, `0 / ${this.level.targetElixirs}`, {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#34d399',
    }).setDepth(41);

    this.streakText = this.add.text(408, 48, '', {
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setDepth(41);

    // Timer
    this.timerText = this.add.text(535, 26, this._formatTime(this.timeRemaining), {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setDepth(41);

    // Belt Reversal Counter
    this.reversalText = this.add.text(645, 18, '', {
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f59e0b',
    }).setDepth(41);

    // Slag Crust Counter
    this.crustText = this.add.text(645, 40, '', {
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fb7185',
    }).setDepth(41);

    this._refreshHUD();

    // Pause Button
    const pauseBg = this.add.graphics().setDepth(41);
    pauseBg.fillStyle(0x374151, 1);
    pauseBg.fillRoundedRect(width - 108, 18, 90, 40, 8);
    pauseBg.lineStyle(2, 0xd49b35, 1);
    pauseBg.strokeRoundedRect(width - 108, 18, 90, 40, 8);

    this.add.text(width - 63, 38, 'PAUSE', {
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(42);

    this.add.zone(width - 63, 38, 90, 40)
      .setInteractive({ useHandCursor: true })
      .setDepth(43)
      .on('pointerdown', () => this._pauseGame());

    // Toast / Banner text
    this.bannerText = this.add.text(width / 2, this.scale.height - 26, '', {
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffd147',
      backgroundColor: '#1b1a20',
      padding: { x: 12, y: 5 },
    }).setOrigin(0.5).setDepth(45).setAlpha(0);
  }

  _setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      c: Phaser.Input.Keyboard.KeyCodes.C,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      m: Phaser.Input.Keyboard.KeyCodes.M,
      r: Phaser.Input.Keyboard.KeyCodes.R,
    });

    this.keys.e.on('down', () => this._handleInteractKey());
    this.keys.space.on('down', () => this._handleActivateKey());
    this.keys.c.on('down', () => this._handleCoolKey());
    this.keys.esc.on('down', () => this._pauseGame());
    this.keys.m.on('down', () => this._toggleMute());
    this.keys.r.on('down', () => this._quickRestart());
  }

  _toggleMute() {
    const next = StorageManager.toggleMute();
    if (!next.muted) SoundManager.playClick();
    this._showBanner(next.muted ? 'SOUND MUTED [M]' : 'SOUND ON [M]', next.muted ? '#fb7185' : '#34d399', 1500);
  }

  _quickRestart() {
    if (this.ended) return;
    SoundManager.playClick();
    this.scene.restart({ levelId: this.levelId });
  }

  _setupTouchControls(width, height) {
    const mode = StorageManager.getSettings().touchControls;
    const isTouchDevice = this.sys.game.device.input.touch;
    const showTouch = mode === 'on' || (mode === 'auto' && isTouchDevice);
    if (!showTouch) return;

    const baseAlpha = 0.55;
    const makePadBtn = (x, y, label, dx, dy) => {
      const btn = this.add.circle(x, y, 22, 0x374151, baseAlpha)
        .setStrokeStyle(2, 0xd49b35)
        .setDepth(60)
        .setInteractive();
      this.add.text(x, y, label, { fontSize: '14px', fontStyle: 'bold', color: '#fff' })
        .setOrigin(0.5).setDepth(61);
      btn.on('pointerdown', () => { this.touchDir.x = dx; this.touchDir.y = dy; });
      btn.on('pointerup', () => { this.touchDir.x = 0; this.touchDir.y = 0; });
      btn.on('pointerout', () => { this.touchDir.x = 0; this.touchDir.y = 0; });
    };

    makePadBtn(74, height - 102, '▲', 0, -1);
    makePadBtn(74, height - 34, '▼', 0, 1);
    makePadBtn(38, height - 68, '◀', -1, 0);
    makePadBtn(110, height - 68, '▶', 1, 0);

    const makeActionBtn = (x, y, label, color, cb) => {
      const btn = this.add.circle(x, y, 26, color, 0.72)
        .setStrokeStyle(2, 0xffffff)
        .setDepth(60)
        .setInteractive();
      this.add.text(x, y, label, { fontSize: '12px', fontStyle: 'bold', color: '#fff' })
        .setOrigin(0.5).setDepth(61);
      btn.on('pointerdown', cb);
    };

    makeActionBtn(width - 150, height - 52, 'ACT', 0xd97706, () => this._handleActivateKey());
    makeActionBtn(width - 92, height - 52, 'USE', 0x059669, () => this._handleInteractKey());
    makeActionBtn(width - 36, height - 52, 'COOL', 0x0284c7, () => this._handleCoolKey());
  }

  _handleInteractKey() {
    if (this.ended) return;

    // 1. If near a crusted slag pool, melt it
    const nearestSlag = this._findNearest(this.slagPools, 78);
    if (nearestSlag && (nearestSlag.isCrusted || nearestSlag.heat < 60)) {
      this._meltSlag(nearestSlag);
      return;
    }

    // 2. If carrying an item, try to deliver to nearby flask or condenser
    if (this.carriedItem) {
      const nearFlask = this._findNearest(this.flasks, 84);
      if (nearFlask && this.carriedItem.state === 'liquid') {
        this._deliverToFlask(this.carriedItem, nearFlask);
        this.carriedItem = null;
        return;
      }

      const nearCondenser = this._findNearest(this.condensers, 84);
      if (nearCondenser && this.carriedItem.state === 'vapor') {
        this.carriedItem.setPosition(nearCondenser.x, nearCondenser.y);
        this.carriedItem.carried = false;
        this.carriedItem = null;
        this._activateCondenser(nearCondenser);
        return;
      }

      // Drop on nearest belt and align laneRow
      const dropBelt = this.belts
        .filter((b) => b.containsX(this.player.x))
        .sort((a, b) => Math.abs(a.y - this.player.y) - Math.abs(b.y - this.player.y))[0];
      if (dropBelt && Math.abs(dropBelt.y - this.player.y) <= TILE_SIZE * 1.1) {
        this.carriedItem.laneRow = dropBelt.row;
        this.carriedItem.setPosition(
          Phaser.Math.Clamp(this.player.x, dropBelt.startX + 28, dropBelt.endX - 28),
          dropBelt.y
        );
      } else {
        this.carriedItem.setPosition(this.player.x, this.player.y);
      }
      this.carriedItem.carried = false;
      this.carriedItem = null;
      SoundManager.playClick();
      return;
    }

    // 3. Pick up nearest item
    const nearItem = this._findNearest(this.items.filter((i) => !i.carried), 72);
    if (nearItem) {
      nearItem.carried = true;
      this.carriedItem = nearItem;
      SoundManager.playClick();
      return;
    }

    // 4. Otherwise activate nearest condenser
    const nearCond = this._findNearest(this.condensers, 86);
    if (nearCond) {
      this._activateCondenser(nearCond);
    }
  }

  _handleActivateKey() {
    if (this.ended) return;
    const nearCond = this._findNearest(this.condensers, 92);
    const nearSlag = this._findNearest(this.slagPools, 82);

    if (nearSlag && nearSlag.isCrusted && (!nearCond || Phaser.Math.Distance.Between(this.player.x, this.player.y, nearSlag.x, nearSlag.y) < Phaser.Math.Distance.Between(this.player.x, this.player.y, nearCond.x, nearCond.y))) {
      this._meltSlag(nearSlag);
      return;
    }

    if (nearCond) {
      this._activateCondenser(nearCond);
    } else if (nearSlag) {
      this._meltSlag(nearSlag);
    }
  }

  _handleCoolKey() {
    if (this.ended) return;
    let target = this._findNearest(this.flasks, 110);
    if (!target && this.flasks.length > 0) {
      // Cool the hottest flask so C is always responsive
      target = [...this.flasks].sort((a, b) => b.temperature - a.temperature)[0];
    }
    if (target) {
      this._coolFlask(target);
    }
  }

  _activateCondenser(condenser) {
    if (this.ended || condenser.cooldown > 0) return;

    // Find vapor item near this condenser (or carried by player if nearby)
    let vapor = this.items.find(
      (item) => !item.destroyed && item.state === 'vapor' &&
        Phaser.Math.Distance.Between(item.x, item.y, condenser.x, condenser.y) <= 58
    );

    if (!vapor && this.carriedItem && this.carriedItem.state === 'vapor' &&
      Phaser.Math.Distance.Between(this.player.x, this.player.y, condenser.x, condenser.y) <= 88) {
      vapor = this.carriedItem;
      vapor.carried = false;
      vapor.setPosition(condenser.x, condenser.y);
      this.carriedItem = null;
    }

    if (vapor) {
      vapor.condense();
      condenser.triggerPulse(true);
      SoundManager.playCondense();
      this._spawnSteam(condenser.x, condenser.y, 0x38bdf8);
      this._showFloatingText(condenser.x, condenser.y - 36, 'CONDENSED!', '#34d399');
    } else {
      condenser.triggerPulse(false);
      SoundManager.playActivate();
      this._showFloatingText(condenser.x, condenser.y - 36, 'NO VAPOR', '#fbbf24');
    }

    // Every 3rd machine activation reverses adjacent reversible conveyor belts
    if (this.level.enableReversal) {
      this.activationCount++;
      if (this.activationCount % 3 === 0) {
        this._reverseBelts();
      }
      this._refreshHUD();
    }
  }

  _reverseBelts() {
    let reversedAny = false;
    for (const belt of this.belts) {
      if (belt.reversible) {
        belt.reverse();
        reversedAny = true;
      }
    }
    if (reversedAny) {
      SoundManager.playBeltReverse();
      this.cameras.main.shake(140, 0.004);
      this._showBanner('CONVEYOR BELTS REVERSED!', '#f59e0b', 2200);
    }
  }

  _coolFlask(flask) {
    if (this.ended) return;
    const cooled = flask.cool(this.level.coolAmount || 36);
    SoundManager.playCool();
    this._spawnSteam(flask.x, flask.y - 16, 0xbae6fd);
    if (cooled) {
      this._showFloatingText(flask.x, flask.y - 68, 'COOLED!', '#38bdf8');
    }
  }

  _meltSlag(pool) {
    if (this.ended) return;
    const wasCrusted = pool.reheat();
    SoundManager.playSlagMelt();
    this._spawnSteam(pool.x, pool.y, 0xff9f1c);
    this._showFloatingText(pool.x, pool.y - 36, wasCrusted ? 'CRUST MELTED!' : 'REHEATED!', '#ffd147');
    this._refreshHUD();
  }

  _onSlagCrustFormed() {
    SoundManager.playSlagCrust();
    this.cameras.main.shake(180, 0.006);
    this._showBanner('SLAG CRUST FORMED! Melt it before belts jam!', '#ff6b6b', 2500);
    this._refreshHUD();

    const crustCount = this.slagPools.filter((p) => p.isCrusted).length;
    if (crustCount > (this.level.maxCrusts ?? 2)) {
      this._handleGameOver('Excessive Slag Crust Accumulation!');
    }
  }

  _deliverToFlask(item, flask) {
    item.destroy();
    this.elixirsProduced++;
    if (this.comboTimer > 0) {
      this.comboStreak++;
    } else {
      this.comboStreak = 1;
    }
    this.comboTimer = 8.0;

    const bonus = this.comboStreak >= 2 ? (this.comboStreak - 1) * 50 : 0;
    this.comboBonusScore += bonus;
    SoundManager.playElixir();

    this._spawnSteam(flask.x, flask.y - 20, flask.hexColor);
    const label = this.comboStreak >= 2
      ? `+1 ELIXIR! x${this.comboStreak} (+${bonus})`
      : '+1 PURE ELIXIR!';
    this._showFloatingText(flask.x, flask.y - 72, label, this.comboStreak >= 2 ? '#ffd147' : '#34d399');

    if (this.level.heatPerDrop > 0) {
      flask.addHeat(this.level.heatPerDrop);
    }

    this._refreshHUD();

    if (!this.ended && this.elixirsProduced >= this.level.targetElixirs) {
      this._handleLevelComplete();
    }
  }

  update(time, rawDelta) {
    if (this.ended) return;
    const dt = Math.min(rawDelta / 1000, 0.05);

    // 1. Timer
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.timerText.setText(this._formatTime(this.timeRemaining));
    if (this.timeRemaining <= 15) {
      this.timerText.setColor('#ff6b6b');
      const pulse = 1 + Math.sin(time * 0.012) * 0.08;
      this.timerText.setScale(pulse);
    } else if (this.timeRemaining <= 30) {
      this.timerText.setColor('#fbbf24');
      this.timerText.setScale(1);
    } else {
      this.timerText.setScale(1);
    }
    if (this.timeRemaining <= 0) {
      this._handleGameOver('Time Expired! Production quota not met.');
      return;
    }

    // 2. Player movement & combo decay
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0 && this.comboStreak > 0) {
        this.comboStreak = 0;
        this._refreshHUD();
      }
    }
    this._updatePlayer(dt);

    // 3. Spawn vapor orbs
    const crustCount = this.slagPools.filter((p) => p.isCrusted).length;
    const efficiency = Math.max(0.45, 1 - crustCount * 0.2);

    this.spawnTimer -= dt * efficiency;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.level.spawnInterval;
      this._spawnVaporWave();
    }

    // 4. Update Slag Pools
    for (const pool of this.slagPools) {
      pool.update(dt);
    }

    // 5. Update Belts
    for (const belt of this.belts) {
      const blocked = this.slagPools.some((p) => p.row === belt.row && p.isCrusted);
      belt.update(dt, this.level.beltSpeed * efficiency, blocked);
    }

    // 6. Update Items along belts
    this._updateItems(dt, efficiency);

    // 7. Update Condensers
    for (const cond of this.condensers) {
      const hasVapor = this.items.some(
        (i) => !i.destroyed && i.state === 'vapor' &&
          Phaser.Math.Distance.Between(i.x, i.y, cond.x, cond.y) <= 58
      );
      cond.update(dt, hasVapor);
    }

    // 8. Update Flasks & Thermal Alarm
    let anyHot = false;
    for (const flask of this.flasks) {
      flask.update(dt, this.level.ambientHeat || 0);
      if (flask.temperature >= 75) anyHot = true;
    }

    if (anyHot) {
      this.warningCooldown -= dt;
      if (this.warningCooldown <= 0) {
        this.warningCooldown = 1.6;
        SoundManager.playWarning();
      }
    }
  }

  _updatePlayer(dt) {
    let vx = this.touchDir.x;
    let vy = this.touchDir.y;

    if (this.cursors.left.isDown || this.keys.a.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.keys.d.isDown) vx = 1;

    if (this.cursors.up.isDown || this.keys.w.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.keys.s.isDown) vy = 1;

    if (vx !== 0 && vy !== 0) {
      const inv = 1 / Math.SQRT2;
      vx *= inv;
      vy *= inv;
    }

    const speed = 260;
    const minX = this.gridOriginX + 24;
    const maxX = this.gridOriginX + GRID_COLS * TILE_SIZE - 24;
    const minY = this.gridOriginY + 24;
    const maxY = this.gridOriginY + GRID_ROWS * TILE_SIZE - 24;

    this.player.x = Phaser.Math.Clamp(this.player.x + vx * speed * dt, minX, maxX);
    this.player.y = Phaser.Math.Clamp(this.player.y + vy * speed * dt, minY, maxY);

    this.playerCarryRing.clear();
    if (this.carriedItem && !this.carriedItem.destroyed) {
      this.carriedItem.setPosition(this.player.x, this.player.y - 34);
      this.playerCarryRing.lineStyle(3, this.carriedItem.hexColor, 0.75);
      this.playerCarryRing.strokeCircle(this.player.x, this.player.y + 10, 22);
    }
  }

  _spawnVaporWave() {
    if (this.items.length >= 16) return;
    const vent = Phaser.Utils.Array.GetRandom(this.vents);
    if (!vent) return;

    // Avoid overlapping right on top of vent
    const crowded = this.items.some(
      (i) => !i.destroyed && Phaser.Math.Distance.Between(i.x, i.y, vent.x, vent.y) < 42
    );
    if (crowded) return;

    const item = new VaporItem(this, {
      x: vent.x,
      y: vent.y,
      color: vent.color,
      laneRow: vent.row,
    });
    this.items.push(item);
  }

  _updateItems(dt, efficiency) {
    const speed = this.level.beltSpeed * efficiency;

    for (const item of this.items) {
      if (item.destroyed) continue;
      item.update(dt);
      if (item.carried) continue;

      const belt = this.belts.find((b) => b.row === item.laneRow && b.containsX(item.x));
      if (belt) {
        // Check if blocked by crusted slag ahead
        const blockedBySlag = this.slagPools.some(
          (p) => p.row === belt.row && p.isCrusted && Math.abs(p.x - item.x) < 38
        );

        if (!blockedBySlag) {
          const nextX = item.x + belt.dir * speed * dt;
          item.setPosition(
            Phaser.Math.Clamp(nextX, belt.startX + 28, belt.endX - 28),
            belt.y
          );
        }
      }

      // Check delivery to Flask
      if (item.state === 'liquid') {
        const flask = this.flasks.find(
          (f) => Phaser.Math.Distance.Between(item.x, item.y, f.x, f.y) <= 44
        );
        if (flask) {
          this._deliverToFlask(item, flask);
        }
      }
    }

    this.items = this.items.filter((i) => !i.destroyed);
  }

  _findNearest(list, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const obj of list) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, obj.x, obj.y);
      if (d < bestDist) {
        bestDist = d;
        best = obj;
      }
    }
    return best;
  }

  _spawnSteam(x, y, tint = 0xffffff) {
    const emitter = this.add.particles(x, y, 'particle_soft', {
      speed: { min: 25, max: 75 },
      angle: { min: 220, max: 320 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 500,
      tint,
      quantity: 8,
    }).setDepth(35);
    emitter.explode(8);
    this.time.delayedCall(600, () => {
      if (emitter && emitter.active) emitter.destroy();
    });
  }

  _showFloatingText(x, y, msg, color = '#ffd147') {
    const txt = this.add.text(x, y, msg, {
      fontSize: '13px',
      fontStyle: 'bold',
      color,
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(50);

    this.tweens.add({
      targets: txt,
      y: y - 28,
      alpha: 0,
      duration: 850,
      onComplete: () => txt.destroy(),
    });
  }

  _showBanner(msg, color = '#ffd147', duration = 3000) {
    if (!this.bannerText || !this.bannerText.active) return;
    this.bannerText.setText(msg);
    this.bannerText.setColor(color);
    this.bannerText.setAlpha(1);
    if (this.bannerTween) this.bannerTween.stop();
    this.bannerTween = this.tweens.add({
      targets: this.bannerText,
      alpha: 0,
      delay: duration,
      duration: 400,
    });
  }

  _refreshHUD() {
    this.elixirText.setText(`${this.elixirsProduced} / ${this.level.targetElixirs}`);
    if (this.streakText) {
      this.streakText.setText(this.comboStreak >= 2 ? `STREAK x${this.comboStreak}!` : '');
    }

    if (this.level.enableReversal) {
      const rem = 3 - (this.activationCount % 3);
      this.reversalText.setText(`Belt Reversal: in ${rem} act.`);
      this.reversalText.setColor(rem === 1 ? '#fb7185' : '#f59e0b');
    } else {
      this.reversalText.setText('Belt Reversal: OFF');
      this.reversalText.setColor('#64748b');
    }

    if (this.level.enableSlag) {
      const crusts = this.slagPools.filter((p) => p.isCrusted).length;
      const maxC = this.level.maxCrusts ?? 2;
      this.crustText.setText(`Slag Crusts: ${crusts} / ${maxC}`);
      this.crustText.setColor(crusts >= maxC ? '#ff6b6b' : crusts > 0 ? '#fbbf24' : '#94a3b8');
    } else {
      this.crustText.setText('Slag Crusts: OFF');
      this.crustText.setColor('#64748b');
    }
  }

  _formatTime(sec) {
    const s = Math.ceil(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  _pauseGame() {
    if (this.ended) return;
    SoundManager.playClick();
    this.scene.pause();
    this.scene.launch('PauseScene', { levelId: this.levelId });
  }

  _handleLevelComplete() {
    if (this.ended) return;
    this.ended = true;

    const timeBonus = Math.round(this.timeRemaining * 15);
    const avgTemp = this.flasks.reduce((acc, f) => acc + f.temperature, 0) / Math.max(1, this.flasks.length);
    const thermalBonus = Math.round((100 - avgTemp) * 5);
    const score = this.elixirsProduced * 150 + timeBonus + thermalBonus + this.comboBonusScore;

    const ratio = this.timeRemaining / this.level.timeLimit;
    const stars = ratio >= 0.4 ? 3 : ratio >= 0.18 ? 2 : 1;

    const { isNewBest } = StorageManager.recordLevelWin(this.levelId, score, stars);
    SoundManager.playLevelComplete();

    this.time.delayedCall(350, () => {
      this.scene.start('LevelCompleteScene', {
        levelId: this.levelId,
        elixirs: this.elixirsProduced,
        target: this.level.targetElixirs,
        timeLeft: this.timeRemaining,
        score,
        stars,
        isNewBest,
      });
    });
  }

  _handleGameOver(reason) {
    if (this.ended) return;
    this.ended = true;
    SoundManager.playGameOver();
    this.cameras.main.shake(280, 0.01);

    this.time.delayedCall(350, () => {
      this.scene.start('GameOverScene', {
        levelId: this.levelId,
        reason,
        elixirs: this.elixirsProduced,
        target: this.level.targetElixirs,
      });
    });
  }

  _cleanup() {
    if (this.tipTimer) this.tipTimer.remove(false);
    if (this.bannerTween) this.bannerTween.stop();

    for (const b of this.belts) b.destroy();
    for (const i of this.items) i.destroy();
    for (const c of this.condensers) c.destroy();
    for (const f of this.flasks) f.destroy();
    for (const s of this.slagPools) s.destroy();

    this.belts = [];
    this.items = [];
    this.condensers = [];
    this.flasks = [];
    this.slagPools = [];
    this.vents = [];
    this.carriedItem = null;
  }
}
