import Phaser from 'phaser';
import { SoundManager } from '../utils/SoundManager.js';
import { createUIButton } from '../utils/UIButton.js';

export class TutorialScene extends Phaser.Scene {
  constructor() {
    super('TutorialScene');
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x16151a);

    const panel = this.add.graphics();
    panel.fillStyle(0x232129, 0.96);
    panel.fillRoundedRect(50, 34, width - 100, height - 68, 16);
    panel.lineStyle(3, 0xd49b35, 1);
    panel.strokeRoundedRect(50, 34, width - 100, height - 68, 16);

    this.add.text(width / 2, 72, 'HOW TO PLAY — FOUNDRY OPERATOR GUIDE', {
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffd147',
    }).setOrigin(0.5);

    const cards = [
      {
        title: '1. VAPOR PROCESSING',
        icon: 'condenser_base',
        desc: 'Vapor orbs ride conveyor belts into Condenser Machines.\nPress SPACE (or click a Condenser) to condense Vapor into Liquid.\nLiquid flows into Glass Flasks to produce Pure Elixirs!',
      },
      {
        title: '2. TEMPERATURE CONTROL',
        icon: 'flask_shell',
        desc: 'Flasks heat up as liquid arrives and from foundry heat.\nIf any Flask reaches 100°C, it overheats and you lose!\nPress C near a Flask (or click COOL) to lower its temperature.',
      },
      {
        title: '3. CONVEYOR REVERSAL',
        icon: 'vapor_vent',
        desc: 'Every 3rd machine activation REVERSES adjacent conveyor belts!\nAdapt your timing, or press E to manually pick up & carry\nvapor/liquid items directly to a Condenser or Flask.',
      },
      {
        title: '4. MOLTEN SLAG CRUST',
        icon: 'slag_rim',
        desc: 'Molten slag cools over time and hardens into a Slag Crust.\nCrusts block conveyor belts and slow production!\nPress E / SPACE near slag (or click it) to reheat & melt it.',
      },
    ];

    cards.forEach((card, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = 85 + col * 410;
      const cy = 115 + row * 172;

      const box = this.add.graphics();
      box.fillStyle(0x18171d, 1);
      box.fillRoundedRect(cx, cy, 380, 152, 12);
      box.lineStyle(2, 0x45434c, 1);
      box.strokeRoundedRect(cx, cy, 380, 152, 12);

      this.add.image(cx + 46, cy + 76, card.icon).setScale(0.75);
      this.add.text(cx + 92, cy + 20, card.title, {
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ff9f1c',
      });
      this.add.text(cx + 92, cy + 46, card.desc, {
        fontSize: '12px',
        color: '#e5e7eb',
        lineSpacing: 5,
      });
    });

    this.add.text(width / 2, 474, 'WASD/Arrows = Move  |  E = Interact/Melt  |  SPACE = Activate  |  C = Cool  |  R = Restart  |  M = Mute  |  ESC = Pause', {
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setOrigin(0.5);

    createUIButton(this, width / 2 - 120, 524, 200, 44, 'START LEVEL 1', 0xd97706, () => {
      SoundManager.playActivate();
      this.scene.start('GameScene', { levelId: 1 });
    });

    createUIButton(this, width / 2 + 120, 524, 180, 44, 'MAIN MENU [ESC]', 0x4b5563, () => {
      SoundManager.playClick();
      this.scene.start('MainMenuScene');
    });

    this.input.keyboard.once('keydown-ESC', () => {
      SoundManager.playClick();
      this.scene.start('MainMenuScene');
    });
  }
}
