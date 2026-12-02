// Audio manager supporting custom audio files in /public/sounds/ with automatic Web Audio synth fallback

export type SoundEffectKey =
  | "flip"
  | "match"
  | "mismatch"
  | "timeout"
  | "shuffleWarning"
  | "shuffle"
  | "victory"
  | "gameover";

const CUSTOM_SOUND_PATHS: Record<SoundEffectKey, string> = {
  flip: "/sounds/flip.mp3",
  match: "/sounds/match.mp3",
  mismatch: "/sounds/mismatch.mp3",
  timeout: "/sounds/timeout.mp3",
  shuffleWarning: "/sounds/shuffle-warning.mp3",
  shuffle: "/sounds/shuffle.mp3",
  victory: "/sounds/victory.mp3",
  gameover: "/sounds/gameover.mp3",
};

export type MusicTrack = "menu" | "game";

const MUSIC_TRACK_PATHS: Record<MusicTrack, string> = {
  menu: "/sounds/bgm-menu.mp3",
  game: "/sounds/bgm-game.mp3",
};

const MENU_VOLUME = 0.26;
const DUCKED_VOLUME = 0.08;

class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private audioUnlocked: boolean = false;
  private customBuffers = new Map<SoundEffectKey, AudioBuffer>();
  private musicAudios: Partial<Record<MusicTrack, HTMLAudioElement>> = {};
  private musicAvailable: Partial<Record<MusicTrack, boolean>> = {};
  private currentTrack: MusicTrack | null = null;
  private desiredTrack: MusicTrack = "menu";
  private musicDucked: boolean = false;
  private unlockRetryAttached: boolean = false;
  private hasPreloaded: boolean = false;

  public setEnabled(enabled: boolean): void {
    this.setSfxEnabled(enabled);
  }

  public isEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.pauseMusic();
      return;
    }

    if (this.audioUnlocked && this.desiredTrack) {
      this.playMusic(this.desiredTrack);
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  private getContext(forceCreate = false): AudioContext | null {
    if ((!this.sfxEnabled && !forceCreate) || typeof window === "undefined") return null;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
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

  public async unlockAudio(): Promise<void> {
    this.audioUnlocked = true;
    const ctx = this.getContext(true);
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection
      }
    }
  }

  public async preloadSounds(): Promise<void> {
    if (this.hasPreloaded || typeof window === "undefined") return;
    this.hasPreloaded = true;

    const entries = Object.entries(CUSTOM_SOUND_PATHS) as [SoundEffectKey, string][];
    const musicEntries = Object.entries(MUSIC_TRACK_PATHS) as [MusicTrack, string][];

    await Promise.allSettled([
      ...entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          const contentType = res.headers.get("content-type") || "";
          // Vite SPA fallback returns index.html (text/html) for missing files; ignore non-audio responses
          if (!res.ok || !contentType.startsWith("audio/")) return;

          const arrayBuffer = await res.arrayBuffer();
          const ctx = this.getContext(true);
          if (!ctx) return;

          const decoded = await ctx.decodeAudioData(arrayBuffer);
          this.customBuffers.set(key, decoded);
        } catch {
          // Fallback to Web Audio synth automatically
        }
      }),
      ...musicEntries.map(async ([track, url]) => {
        try {
          const res = await fetch(url, { method: "HEAD" });
          const contentType = res.headers.get("content-type") || "";
          const available = res.ok && contentType.startsWith("audio/");
          this.musicAvailable[track] = available;
          if (available) {
            this.getOrCreateMusicAudio(track);
          }
        } catch {
          this.musicAvailable[track] = false;
        }
      }),
    ]);
  }

  private getOrCreateMusicAudio(track: MusicTrack): HTMLAudioElement {
    const existing = this.musicAudios[track];
    if (existing) return existing;

    const audio = new Audio(MUSIC_TRACK_PATHS[track]);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = this.getTargetMusicVolume();
    this.musicAudios[track] = audio;
    return audio;
  }

  private getTargetMusicVolume(): number {
    return this.musicDucked ? DUCKED_VOLUME : MENU_VOLUME;
  }

  private attachGestureRetry(): void {
    if (this.unlockRetryAttached || typeof window === "undefined") return;
    this.unlockRetryAttached = true;

    const retry = () => {
      this.unlockRetryAttached = false;
      this.audioUnlocked = true;
      if (this.musicEnabled && this.desiredTrack) {
        this.playMusic(this.desiredTrack);
      }
    };

    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });
  }

  public playMusic(track: MusicTrack): void {
    this.desiredTrack = track;
    if (!this.musicEnabled || typeof window === "undefined") return;
    if (this.musicAvailable[track] === false) return;

    const otherTrack: MusicTrack = track === "menu" ? "game" : "menu";
    const otherAudio = this.musicAudios[otherTrack];
    if (otherAudio && !otherAudio.paused) {
      otherAudio.pause();
      otherAudio.currentTime = 0;
    }

    const audio = this.getOrCreateMusicAudio(track);
    audio.volume = this.getTargetMusicVolume();

    if (this.currentTrack === track && !audio.paused) {
      return;
    }

    this.currentTrack = track;
    void audio
      .play()
      .then(() => {
        this.audioUnlocked = true;
      })
      .catch(() => {
        this.attachGestureRetry();
      });
  }

  public playMenuMusic(): void {
    this.musicDucked = false;
    this.playMusic("menu");
  }

  public playGameMusic(): void {
    this.playMusic("game");
  }

  public setMusicDucked(ducked: boolean): void {
    this.musicDucked = ducked;
    if (this.currentTrack) {
      const audio = this.musicAudios[this.currentTrack];
      if (audio) {
        audio.volume = this.getTargetMusicVolume();
      }
    }
  }

  public startWelcomeAudio(): void {
    this.audioUnlocked = true;
    if (this.musicEnabled) {
      this.playMenuMusic();
    }

    if (this.sfxEnabled && this.musicAvailable.menu === false) {
      // Soft welcome chime fallback if menu music file is unavailable
      this.playTone(440, 440, 0.14, "sine", 0.05, 0);
      this.playTone(554.37, 554.37, 0.16, "sine", 0.05, 0.08);
      this.playTone(659.25, 659.25, 0.22, "sine", 0.055, 0.16);
    }
  }

  public pauseMusic(): void {
    if (this.currentTrack) {
      const audio = this.musicAudios[this.currentTrack];
      if (audio && !audio.paused) {
        audio.pause();
      }
    }
  }

  public stopBgm(): void {
    (Object.values(this.musicAudios) as (HTMLAudioElement | undefined)[]).forEach(
      (audio) => {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      }
    );
    this.currentTrack = null;
  }

  private playCustomBuffer(key: SoundEffectKey): boolean {
    if (!this.sfxEnabled) return true;
    const buffer = this.customBuffers.get(key);
    if (!buffer) return false;

    const ctx = this.getContext();
    if (!ctx) return false;

    try {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.7;
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return true;
    } catch {
      return false;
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
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(freqEnd, 20),
        now + durationSec
      );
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
    if (this.playCustomBuffer("flip")) return;
    this.playTone(320, 580, 0.07, "triangle", 0.06);
  }

  public playMatch(): void {
    if (this.playCustomBuffer("match")) return;
    this.playTone(523.25, 523.25, 0.16, "sine", 0.07, 0);
    this.playTone(659.25, 659.25, 0.18, "sine", 0.07, 0.06);
    this.playTone(783.99, 783.99, 0.24, "sine", 0.08, 0.12);
  }

  public playMismatch(): void {
    if (this.playCustomBuffer("mismatch")) return;
    this.playTone(190, 150, 0.11, "triangle", 0.07, 0);
    this.playTone(160, 125, 0.13, "triangle", 0.07, 0.12);
  }

  public playTimeoutFlip(): void {
    if (this.playCustomBuffer("timeout")) return;
    this.playTone(400, 220, 0.14, "sine", 0.05, 0);
  }

  public playShuffleWarning(): void {
    if (this.playCustomBuffer("shuffleWarning")) return;
    this.playTone(660, 880, 0.1, "square", 0.035, 0);
  }

  public playShuffleExecute(): void {
    if (this.playCustomBuffer("shuffle")) return;
    this.playTone(280, 720, 0.18, "triangle", 0.07, 0);
    this.playTone(720, 340, 0.18, "triangle", 0.06, 0.14);
  }

  public playVictory(): void {
    if (this.playCustomBuffer("victory")) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      this.playTone(freq, freq, 0.24, "triangle", 0.08, index * 0.09);
    });
  }

  public playGameOver(): void {
    if (this.playCustomBuffer("gameover")) return;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((freq, index) => {
      this.playTone(freq, freq * 0.96, 0.22, "sawtooth", 0.04, index * 0.12);
    });
  }
}

export const soundManager = new SoundManager();
