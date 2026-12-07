import { StorageManager } from './StorageManager.js';

class SoundManagerImpl {
  constructor() {
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _getGain() {
    const settings = StorageManager.getSettings();
    if (settings.muted) return 0;
    return Math.max(0, Math.min(1, settings.sfxVolume ?? 0.7));
  }

  _playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.15, gain = 0.2, delay = 0 }) {
    const master = this._getGain();
    if (master <= 0) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(gain * master, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._playTone({ freq: 520, endFreq: 720, type: 'triangle', duration: 0.06, gain: 0.12 });
  }

  playActivate() {
    this._playTone({ freq: 240, endFreq: 520, type: 'sawtooth', duration: 0.14, gain: 0.14 });
    this._playTone({ freq: 640, endFreq: 880, type: 'sine', duration: 0.12, gain: 0.12, delay: 0.05 });
  }

  playCondense() {
    this._playTone({ freq: 720, endFreq: 360, type: 'sine', duration: 0.2, gain: 0.16 });
  }

  playElixir() {
    this._playTone({ freq: 523.25, type: 'sine', duration: 0.12, gain: 0.18, delay: 0 });
    this._playTone({ freq: 659.25, type: 'sine', duration: 0.12, gain: 0.18, delay: 0.07 });
    this._playTone({ freq: 783.99, type: 'triangle', duration: 0.22, gain: 0.2, delay: 0.14 });
  }

  playCool() {
    this._playTone({ freq: 900, endFreq: 300, type: 'sine', duration: 0.25, gain: 0.16 });
    this._playTone({ freq: 600, endFreq: 220, type: 'triangle', duration: 0.22, gain: 0.1, delay: 0.04 });
  }

  playBeltReverse() {
    this._playTone({ freq: 180, endFreq: 110, type: 'square', duration: 0.15, gain: 0.14 });
    this._playTone({ freq: 260, endFreq: 340, type: 'square', duration: 0.12, gain: 0.12, delay: 0.12 });
  }

  playSlagCrust() {
    this._playTone({ freq: 140, endFreq: 70, type: 'sawtooth', duration: 0.25, gain: 0.18 });
  }

  playSlagMelt() {
    this._playTone({ freq: 220, endFreq: 480, type: 'triangle', duration: 0.2, gain: 0.15 });
  }

  playWarning() {
    this._playTone({ freq: 880, endFreq: 660, type: 'square', duration: 0.12, gain: 0.12 });
  }

  playError() {
    this._playTone({ freq: 200, endFreq: 110, type: 'sawtooth', duration: 0.18, gain: 0.16 });
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, type: 'triangle', duration: 0.22, gain: 0.2, delay: idx * 0.1 });
    });
  }

  playGameOver() {
    const notes = [330, 293.66, 246.94, 185];
    notes.forEach((n, idx) => {
      this._playTone({ freq: n, type: 'sawtooth', duration: 0.25, gain: 0.16, delay: idx * 0.13 });
    });
  }
}

export const SoundManager = new SoundManagerImpl();
