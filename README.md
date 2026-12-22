# Foundry Smelting Halls

A 2D alchemical factory and thermal management puzzle game built with **Phaser 3** and **Vite**.

## Overview

Run the Foundry Smelting Halls across **20 handcrafted levels**. Guide vapor orbs along conveyor belts into Condenser Machines, deliver condensed liquid vials into Alchemy Flasks, keep flasks below `100°C`, adapt to reversing belts, and melt cooling slag crusts before they jam production.

## Controls

| Action | Key / Input |
| :--- | :--- |
| Move Operator | `WASD` or Arrow Keys (or on-screen touch D-pad) |
| Pick Up / Drop / Melt Slag | `E` |
| Activate Condenser / Melt Slag | `SPACE` (or click machine/pool) |
| Cool Nearest / Hottest Flask | `C` (or click flask / `COOL` badge) |
| Quick Restart Level | `R` |
| Toggle Sound Mute | `M` |
| Pause / Resume / Close Overlay | `ESC` |
| Quick Start / Next / Retry | `ENTER` |

## Features

- **20 Progressive Levels** introducing thermal management, belt reversals, molten slag crusts, and multi-lane crossflows
- **Combo Streak Scoring** for rapid consecutive elixir deliveries
- **Procedural Web Audio SFX** with mute toggle and adjustable volume (`25%`–`100%`)
- **Persistent Progress** via `localStorage` tracking unlocked levels, best scores, stars (`★ / 60`), and settings
- **Touch Controls** with `Auto`, `On`, and `Off` modes
- **Visual Feedback** including liquid fill meniscus, overheat warning rings, cooldown progress arcs, operator carry rings, low-timer pulsing, and micro camera shakes

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.js
    ├── data/
    │   └── levels.js
    ├── entities/
    │   ├── AlchemyFlask.js
    │   ├── CondenserMachine.js
    │   ├── ConveyorBelt.js
    │   ├── SlagPool.js
    │   └── VaporItem.js
    ├── scenes/
    │   ├── BootScene.js
    │   ├── GameOverScene.js
    │   ├── GameScene.js
    │   ├── LevelCompleteScene.js
    │   ├── MainMenuScene.js
    │   ├── PauseScene.js
    │   └── TutorialScene.js
    ├── styles/
    │   └── main.css
    └── utils/
        ├── SoundManager.js
        ├── StorageManager.js
        ├── TextureGenerator.js
        └── UIButton.js
```

## Development

```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```
