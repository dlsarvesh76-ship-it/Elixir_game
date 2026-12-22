import { TOTAL_LEVELS } from '../data/levels.js';

const STORAGE_KEY = 'foundry_smelting_halls_save_v1';

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  scores: {},       // { [levelId]: number }
  stars: {},        // { [levelId]: 1 | 2 | 3 }
  settings: {
    sfxVolume: 0.7,
    muted: false,
    touchControls: 'auto', // 'auto' | 'on' | 'off'
  },
};

export class StorageManager {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, parsed.unlockedLevel || 1),
        scores: parsed.scores || {},
        stars: parsed.stars || {},
        settings: {
          ...DEFAULT_SAVE.settings,
          ...(parsed.settings || {}),
        },
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  static save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  static getUnlockedLevel() {
    return this.load().unlockedLevel;
  }

  static recordLevelWin(levelId, score, stars) {
    const data = this.load();
    if (levelId >= data.unlockedLevel && levelId < TOTAL_LEVELS) {
      data.unlockedLevel = levelId + 1;
    }
    const isNewBest = !data.scores[levelId] || score > data.scores[levelId];
    if (isNewBest) {
      data.scores[levelId] = score;
    }
    if (!data.stars[levelId] || stars > data.stars[levelId]) {
      data.stars[levelId] = stars;
    }
    this.save(data);
    return { data, isNewBest };
  }

  static getTotalStars() {
    const data = this.load();
    return Object.values(data.stars).reduce((sum, s) => sum + (Number(s) || 0), 0);
  }

  static getTotalScore() {
    const data = this.load();
    return Object.values(data.scores).reduce((sum, s) => sum + (Number(s) || 0), 0);
  }

  static getLevelStats(levelId) {
    const data = this.load();
    return {
      unlocked: levelId <= data.unlockedLevel,
      bestScore: data.scores[levelId] || 0,
      stars: data.stars[levelId] || 0,
    };
  }

  static getSettings() {
    return this.load().settings;
  }

  static updateSettings(partial) {
    const data = this.load();
    data.settings = { ...data.settings, ...partial };
    this.save(data);
    return data.settings;
  }

  static setSfxVolume(volume) {
    const clamped = Math.max(0, Math.min(1, Number(volume) || 0));
    return this.updateSettings({ sfxVolume: Math.round(clamped * 100) / 100 });
  }

  static toggleMute() {
    const cur = this.getSettings();
    return this.updateSettings({ muted: !cur.muted });
  }

  static resetProgress() {
    const data = this.load();
    const fresh = structuredClone(DEFAULT_SAVE);
    fresh.settings = data.settings;
    this.save(fresh);
    return fresh;
  }
}
