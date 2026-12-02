class GameSfxEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    delaySec: number,
    durationSec: number,
    gainPeak: number,
    type: OscillatorType = 'sine'
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playTap(): void {
    this.playTone(392.0, 0, 0.12, 0.04, 'sine');
  }

  public playSuccess(): void {
    // Soft C5 -> E5 -> G5 music-box chime
    this.playTone(523.25, 0, 0.35, 0.06, 'sine');
    this.playTone(659.25, 0.08, 0.42, 0.06, 'sine');
    this.playTone(783.99, 0.16, 0.55, 0.055, 'triangle');
  }

  public playTryAgain(): void {
    // Warm, non-jarring soft descending note (E4 -> D4)
    this.playTone(329.63, 0, 0.22, 0.04, 'sine');
    this.playTone(293.66, 0.1, 0.28, 0.035, 'sine');
  }

  public playVictory(): void {
    // Gentle bedtime celebratory arpeggio
    this.playTone(523.25, 0, 0.4, 0.055, 'sine');
    this.playTone(659.25, 0.1, 0.45, 0.055, 'sine');
    this.playTone(783.99, 0.2, 0.5, 0.055, 'sine');
    this.playTone(1046.5, 0.32, 0.85, 0.05, 'triangle');
  }
}

export const gameSfx = new GameSfxEngine();
