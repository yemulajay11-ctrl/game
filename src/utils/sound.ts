export type SoundEffect =
  | 'tap'
  | 'reveal'
  | 'imposter'
  | 'hide'
  | 'tick'
  | 'alarm'
  | 'victory'
  | 'imposter-win';

const SOUND_PATHS: Record<SoundEffect, string> = {
  tap: '/sounds/tap.wav',
  reveal: '/sounds/reveal.wav',
  imposter: '/sounds/imposter.wav',
  hide: '/sounds/hide.wav',
  tick: '/sounds/tick.wav',
  alarm: '/sounds/alarm.wav',
  victory: '/sounds/victory.wav',
  'imposter-win': '/sounds/imposter-win.wav',
};

class SoundEngine {
  private muted = false;
  private cache = new Map<SoundEffect, HTMLAudioElement>();
  private audioCtx: AudioContext | null = null;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  preloadAll() {
    if (typeof window === 'undefined') return;
    (Object.keys(SOUND_PATHS) as SoundEffect[]).forEach((key) => {
      if (!this.cache.has(key)) {
        const audio = new Audio(SOUND_PATHS[key]);
        audio.preload = 'auto';
        this.cache.set(key, audio);
      }
    });
  }

  play(effect: SoundEffect, volume = 0.7) {
    if (this.muted || typeof window === 'undefined') return;

    try {
      let base = this.cache.get(effect);
      if (!base) {
        base = new Audio(SOUND_PATHS[effect]);
        this.cache.set(effect, base);
      }
      const instance = base.cloneNode(true) as HTMLAudioElement;
      instance.volume = Math.max(0, Math.min(1, volume));
      const p = instance.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          this.playSynthFallback(effect);
        });
      }
    } catch {
      this.playSynthFallback(effect);
    }
  }

  private playSynthFallback(effect: SoundEffect) {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) {
        this.audioCtx = new Ctx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      const freqMap: Record<SoundEffect, number> = {
        tap: 560,
        reveal: 740,
        imposter: 185,
        hide: 320,
        tick: 940,
        alarm: 880,
        victory: 880,
        'imposter-win': 240,
      };
      osc.type = effect === 'imposter' || effect === 'imposter-win' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freqMap[effect], now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }
}

export const soundEngine = new SoundEngine();
