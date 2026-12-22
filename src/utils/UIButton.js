import Phaser from 'phaser';

/**
 * Creates a styled interactive button container with hover and press feedback.
 */
export function createUIButton(scene, x, y, w, h, label, bgColor, onClick, options = {}) {
  const {
    fontSize = '16px',
    borderColor = 0xd49b35,
    textColor = '#f8fafc',
    radius = 10,
  } = options;

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const hoverColor = Phaser.Display.Color.ValueToColor(bgColor).brighten(18).color;

  const draw = (fill) => {
    bg.clear();
    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    bg.lineStyle(2, borderColor, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
  };
  draw(bgColor);

  const text = scene.add.text(0, 0, label, {
    fontSize,
    fontStyle: 'bold',
    color: textColor,
  }).setOrigin(0.5);

  const hit = scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  hit.on('pointerover', () => {
    draw(hoverColor);
    container.setScale(1.03);
  });
  hit.on('pointerout', () => {
    draw(bgColor);
    container.setScale(1);
  });
  hit.on('pointerdown', () => {
    container.setScale(0.97);
    if (onClick) onClick();
  });
  hit.on('pointerup', () => {
    container.setScale(1.03);
  });

  container.add([bg, text, hit]);
  return container;
}
