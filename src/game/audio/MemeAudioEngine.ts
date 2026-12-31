import type {
  AudioCategory,
  AudioEventRecord,
  AudioSettings,
} from "@/types/game";

type AudioEventListener = (event: AudioEventRecord) => void;

const MP3_PATHS: Partial<Record<AudioCategory, string>> = {
  normal_kick: "/punch-gaming-sound-effect-hd_RzlG1GE.mp3",
  powerful_kick: "/punch-gaming-sound-effect-hd_RzlG1GE.mp3",
  double_kick: "/punch-gaming-sound-effect-hd_RzlG1GE.mp3",
  combo_kick: "/maja-aaya.mp3",
  perfect_kick: "/maja-aaya.mp3",
  counter_kick: "/maja-aaya.mp3",
  boss_kick: "/rahul gandhi khatam audio.mp3",
  victory: "/rahul gandhi khatam audio.mp3",
  player_kicked: "/when some npc kick main char.mp3",
  collision: "/shocked-sound-effect.mp3",
  defeat: "/when player died.mp3",
  boss_intro: "/something unexpted happedn.mp3",
  crowd_reaction: "/something unexpted happedn.mp3",
  credits: "/credit seen.mp3",
};

const PRIORITY_MAP: Record<AudioCategory, number> = {
  boss_kick: 100,
  boss_intro: 98,
  counter_kick: 96,
  victory: 95,
  defeat: 95,
  perfect_kick: 90,
  player_kicked: 88,
  combo_kick: 80,
  powerful_kick: 75,
  double_kick: 75,
  collision: 70,
  crowd_reaction: 60,
  normal_kick: 50,
  rival_knockback: 45,
  chai_turbo: 65,
  shield_pickup: 60,
  countdown_beep: 55,
  countdown_go: 70,
  credits: 70,
  coin: 30,
  jump: 25,
  dodge: 25,
  menu_click: 20,
};

const COOLDOWN_MS: Partial<Record<AudioCategory, number>> = {
  normal_kick: 200,
  rival_knockback: 250,
  coin: 120,
  dodge: 750,
  jump: 220,
  crowd_reaction: 1800,
};

// Strict 1-second pause after any MP3 clip finishes before the next can start
const POST_CLIP_PAUSE_MS = 1000;

class MemeAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    masterVolume: 0.8,
    sfxVolume: 0.9,
    musicVolume: 0.45,
    ambientVolume: 0.35,
    muted: false,
    musicEnabled: true,
    sfxEnabled: true,
  };
  private lastPlayedAt: Map<AudioCategory, number> = new Map();
  private lastPriorityPlayed = { priority: 0, time: 0 };
  private musicInterval: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private isMusicPlaying = false;
  private djProximity = 0;
  private listeners: Set<AudioEventListener> = new Set();
  private recentEvents: AudioEventRecord[] = [];

  // Strict single-channel audio lock: only 1 clip plays at a time, then 1s pause
  private activeClipEl: HTMLAudioElement | null = null;
  private pendingClip: { src: string; volume: number } | null = null;
  private isClipLocked = false;
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;
  private mp3Cache: Map<string, HTMLAudioElement> = new Map();

  public updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (this.settings.muted || !this.settings.musicEnabled) {
      this.stopMusic();
    }
    if (this.settings.muted) {
      this.resetAudioQueue();
    }
  }

  private resetAudioQueue(): void {
    if (this.activeClipEl) {
      this.activeClipEl.pause();
      this.activeClipEl.currentTime = 0;
      this.activeClipEl = null;
    }
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    this.pendingClip = null;
    this.isClipLocked = false;
  }

  public unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (typeof Audio !== "undefined" && this.mp3Cache.size === 0) {
      for (const path of new Set(Object.values(MP3_PATHS))) {
        if (!path) continue;
        try {
          const el = new Audio(encodeURI(path));
          el.preload = "auto";
          this.mp3Cache.set(path, el);
        } catch {
          // Ignore in headless environments
        }
      }
    }
  }

  public subscribe(listener: AudioEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRecentEvents(): AudioEventRecord[] {
    return this.recentEvents;
  }

  public setDjProximity(proximity01: number): void {
    this.djProximity = Math.max(0, Math.min(1, proximity01));
  }

  public play(category: AudioCategory, callout?: string): boolean {
    const now = Date.now();
    const cooldown = COOLDOWN_MS[category] ?? 120;
    const prev = this.lastPlayedAt.get(category) ?? 0;
    if (now - prev < cooldown) {
      return false;
    }

    const priority = PRIORITY_MAP[category] ?? 40;
    if (
      now - this.lastPriorityPlayed.time < 120 &&
      priority < this.lastPriorityPlayed.priority
    ) {
      return false;
    }

    this.lastPlayedAt.set(category, now);
    this.lastPriorityPlayed = { priority, time: now };

    const record: AudioEventRecord = {
      category,
      timestamp: now,
      callout,
    };
    this.recentEvents = [...this.recentEvents.slice(-19), record];
    this.listeners.forEach((fn) => fn(record));

    if (this.settings.muted || !this.settings.sfxEnabled) {
      return true;
    }

    this.unlock();

    const vol = Math.max(
      0.01,
      Math.min(1, this.settings.masterVolume * this.settings.sfxVolume)
    );

    // Play at most ONE MP3 clip at a time, followed by a strict 1-second pause
    const mp3Path = MP3_PATHS[category];
    if (mp3Path && typeof Audio !== "undefined") {
      this.enqueueSingleClip(mp3Path, vol);
      return true;
    }

    // Subtle synthesized SFX only when not overlapping an active MP3 clip
    if (!this.ctx || this.isClipLocked) return true;
    try {
      this.synthesizeCategory(category, vol);
    } catch {
      // Fail gracefully
    }
    return true;
  }

  private enqueueSingleClip(path: string, volume: number): void {
    if (this.isClipLocked) {
      // Keep only the latest single pending clip while locked
      this.pendingClip = { src: path, volume };
      return;
    }
    this.playLockedClip(path, volume);
  }

  private playLockedClip(path: string, volume: number): void {
    this.isClipLocked = true;
    try {
      const el = new Audio(encodeURI(path));
      el.volume = Math.max(0, Math.min(1, volume));
      this.activeClipEl = el;

      const scheduleNextAfterPause = () => {
        this.activeClipEl = null;
        if (this.pauseTimer) clearTimeout(this.pauseTimer);
        // Wait 1 full second after audio finishes before playing next clip
        this.pauseTimer = setTimeout(() => {
          this.pauseTimer = null;
          this.isClipLocked = false;
          const next = this.pendingClip;
          this.pendingClip = null;
          if (next && !this.settings.muted && this.settings.sfxEnabled) {
            this.playLockedClip(next.src, next.volume);
          }
        }, POST_CLIP_PAUSE_MS);
      };

      el.onended = scheduleNextAfterPause;
      el.onerror = scheduleNextAfterPause;
      el.play().catch(scheduleNextAfterPause);
    } catch {
      this.isClipLocked = false;
      this.activeClipEl = null;
    }
  }

  public startMusic(): void {
    if (this.isMusicPlaying) return;
    if (this.settings.muted || !this.settings.musicEnabled) return;
    this.unlock();
    this.isMusicPlaying = true;
    this.musicStep = 0;

    this.musicInterval = setInterval(() => {
      if (
        !this.ctx ||
        this.settings.muted ||
        !this.settings.musicEnabled ||
        this.ctx.state !== "running"
      ) {
        return;
      }
      const vol =
        this.settings.masterVolume * this.settings.musicVolume * 0.28;
      if (vol <= 0.005) return;

      const step = this.musicStep % 8;
      const bassNotes = [110, 110, 146.83, 130.81, 110, 164.81, 146.83, 130.81];
      const leadNotes = [440, 0, 523.25, 587.33, 0, 659.25, 587.33, 523.25];

      if (step === 0 || step === 3 || step === 4 || step === 6) {
        this.playTone(135, 52, 0.11, "sine", vol * 1.15);
      }
      this.playTone(
        bassNotes[step],
        bassNotes[step] * 0.96,
        0.14,
        "triangle",
        vol * 0.7
      );
      const lead = leadNotes[step];
      if (lead > 0) {
        this.playTone(lead, lead * 1.02, 0.09, "square", vol * 0.2);
      }

      if (this.djProximity > 0.08 && step % 2 === 0) {
        const djVol =
          this.settings.masterVolume *
          this.settings.musicVolume *
          this.djProximity *
          0.45;
        this.playTone(85, 38, 0.16, "sawtooth", djVol);
      }

      this.musicStep++;
    }, 190);
  }

  public stopMusic(): void {
    this.isMusicPlaying = false;
    this.djProximity = 0;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  private synthesizeCategory(category: AudioCategory, vol: number): void {
    const jitter = 0.93 + Math.random() * 0.14;
    switch (category) {
      case "countdown_beep":
        this.playTone(520, 520, 0.14, "sine", vol * 0.55);
        break;
      case "countdown_go":
        this.playTone(784, 1046.5, 0.28, "triangle", vol * 0.7);
        break;
      case "chai_turbo":
        this.playNoiseBurst(0.28, vol * 0.45);
        this.playTone(280, 960, 0.26, "sine", vol * 0.5);
        break;
      case "shield_pickup":
        this.playTone(440, 880, 0.18, "triangle", vol * 0.5);
        this.playTone(660, 1320, 0.2, "sine", vol * 0.45, 0.06);
        break;
      case "normal_kick":
      case "powerful_kick":
      case "double_kick":
        this.playTone(200 * jitter, 55, 0.18, "sawtooth", vol * 0.65);
        break;
      case "combo_kick":
      case "perfect_kick":
      case "counter_kick":
        this.playTone(440, 880, 0.16, "triangle", vol * 0.55);
        this.playTone(660, 1320, 0.18, "sine", vol * 0.55, 0.08);
        break;
      case "rival_knockback":
        this.playTone(380 * jitter, 1050 * jitter, 0.22, "sine", vol * 0.35);
        break;
      case "jump":
        this.playTone(260, 540, 0.14, "sine", vol * 0.4);
        break;
      case "coin":
        this.playTone(987.77, 987.77, 0.07, "sine", vol * 0.4);
        this.playTone(1318.51, 1318.51, 0.14, "sine", vol * 0.45, 0.06);
        break;
      case "menu_click":
        this.playTone(620, 820, 0.06, "sine", vol * 0.3);
        break;
      default:
        break;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqEnd),
      t + duration
    );

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playNoiseBurst(duration: number, volume: number): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(t);
  }
}

export const memeAudio = new MemeAudioEngine();
