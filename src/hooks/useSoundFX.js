import { useRef, useCallback } from 'react';

class SoundEngine {
  constructor() { this.ctx = null; }
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
  }
  tone(freq, type = 'sine', dur = 0.15, vol = 0.08) {
    try {
      this.init();
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, this.ctx.currentTime);
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(); o.stop(this.ctx.currentTime + dur);
    } catch {}
  }
}

const engine = new SoundEngine();

export function useSoundFX() {
  const enabled = useRef(true);

  const play = useCallback((type) => {
    if (!enabled.current) return;
    switch (type) {
      case 'click':   engine.tone(650, 'sine', 0.06, 0.08); break;
      case 'scan':    engine.tone(880, 'triangle', 0.18, 0.12); break;
      case 'success':
        engine.tone(523.25, 'sine', 0.12, 0.12);
        setTimeout(() => engine.tone(659.25, 'sine', 0.12, 0.12), 120);
        setTimeout(() => engine.tone(783.99, 'sine', 0.25, 0.15), 240);
        break;
      case 'warning':
        engine.tone(320, 'sawtooth', 0.15, 0.1);
        setTimeout(() => engine.tone(280, 'sawtooth', 0.2, 0.12), 160);
        break;
      case 'alarm':
        for (let i = 0; i < 3; i++)
          setTimeout(() => engine.tone(400, 'square', 0.1, 0.15), i * 150);
        break;
    }
  }, []);

  const toggle = useCallback(() => {
    enabled.current = !enabled.current;
    return enabled.current;
  }, []);

  return { play, toggle, isEnabled: () => enabled.current };
}

