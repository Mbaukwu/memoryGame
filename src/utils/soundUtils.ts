// Web Audio API synth sound manager (zero external asset downloads)

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = "sine",
    gainValue: number = 0.08,
    delaySec: number = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 20), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainValue, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playFlip(): void {
    this.playTone(320, 580, 0.07, "triangle", 0.06);
  }

  public playMatch(): void {
    // Harmonious C major chord chime
    this.playTone(523.25, 523.25, 0.16, "sine", 0.07, 0);
    this.playTone(659.25, 659.25, 0.18, "sine", 0.07, 0.06);
    this.playTone(783.99, 783.99, 0.24, "sine", 0.08, 0.12);
  }

  public playMismatch(): void {
    // Soft low double-buzz
    this.playTone(190, 150, 0.11, "triangle", 0.07, 0);
    this.playTone(160, 125, 0.13, "triangle", 0.07, 0.12);
  }

  public playTimeoutFlip(): void {
    this.playTone(400, 220, 0.14, "sine", 0.05, 0);
  }

  public playShuffleWarning(): void {
    this.playTone(660, 880, 0.1, "square", 0.035, 0);
  }

  public playShuffleExecute(): void {
    this.playTone(280, 720, 0.18, "triangle", 0.07, 0);
    this.playTone(720, 340, 0.18, "triangle", 0.06, 0.14);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      this.playTone(freq, freq, 0.24, "triangle", 0.08, index * 0.09);
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((freq, index) => {
      this.playTone(freq, freq * 0.96, 0.22, "sawtooth", 0.04, index * 0.12);
    });
  }
}

export const soundManager = new SoundManager();
