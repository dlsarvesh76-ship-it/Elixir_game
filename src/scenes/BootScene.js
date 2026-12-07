import Phaser from 'phaser';
import { TextureGenerator } from '../utils/TextureGenerator.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    TextureGenerator.generateAll(this);
    this.scene.start('MainMenuScene');
  }
}
