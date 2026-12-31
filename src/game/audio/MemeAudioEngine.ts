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
  dodge: "/horn.mp3",
  credits: "/credit seen.mp3",
};

const VOICE_CATEGORIES = new Set<AudioCategory>([
  "combo_kick",
  "perfect_kick",
  "counter_kick",
  "boss_kick",
  "boss_intro",
  "victory",
  "defeat",
  "player_kicked",
  "crowd_reaction",
  "credits",
]);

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
  normal_kick: 140,
  rival_knockback: 180,
  coin: 80,
  dodge: 750,
  jump: 180,
  crowd_reaction: 1400,
};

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

  // Layer 4: Strict voice lock & queue so meme voice clips never overlap
  private activeVoiceEl: HTMLAudioElement | null = null;
  private voiceQueue: { src: string; volume: number }[] = [];
  private isVoiceLocked = false;
  private mp3Cache: Map<string, HTMLAudioElement> = new Map();

  public updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (this.settings.muted || !this.settings.musicEnabled) {
      this.stopMusic();
    }
    if (this.settings.muted && this.activeVoiceEl) {
      this.activeVoiceEl.pause();
      this.isVoiceLocked = false;
      this.voiceQueue = [];
    }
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
    // Pre-warm MP3 cache once on user gesture
    if (typeof Audio !== "undefined" && this.mp3Cache.size === 0) {
      for (const path of new Set(Object.values(MP3_PATHS))) {
        if (!path) continue;
        try {
          const el = new Audio(encodeURI(path));
          el.preload = "auto";
          this.mp3Cache.set(path, el);
        } catch {
          // Ignore in headless/non-audio environments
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
    const cooldown = COOLDOWN_MS[category] ?? 90;
    const prev = this.lastPlayedAt.get(category) ?? 0;
    if (now - prev < cooldown) {
      return false;
    }

    const priority = PRIORITY_MAP[category] ?? 40;
    if (
      now - this.lastPriorityPlayed.time < 90 &&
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

    // Layer 3 & 4: Play uploaded MP3 if mapped
    const mp3Path = MP3_PATHS[category];
    if (mp3Path && typeof Audio !== "undefined") {
      if (VOICE_CATEGORIES.has(category)) {
        // Also play crisp kick thud for kick voice stingers
        if (
          category === "combo_kick" ||
          category === "perfect_kick" ||
          category === "counter_kick" ||
          category === "boss_kick"
        ) {
          this.playSfxClip("/punch-gaming-sound-effect-hd_RzlG1GE.mp3", vol);
        }
        this.enqueueVoiceClip(mp3Path, vol);
      } else {
        this.playSfxClip(mp3Path, vol * 0.85);
      }
      return true;
    }

    // Fallback / synthesized crisp SFX (countdown, jump, coin, chai_turbo, etc.)
    if (!this.ctx) return true;
    try {
      this.synthesizeCategory(category, vol);
    } catch {
      // Fail gracefully
    }
    return true;
  }

  private playSfxClip(path: string, volume: number): void {
    try {
      const el = new Audio(encodeURI(path));
      el.volume = Math.max(0, Math.min(1, volume));
      el.play().catch(() => {});
    } catch {
      // Ignore autoplay/headless errors
    }
  }

  private enqueueVoiceClip(path: string, volume: number): void {
    // Cap queue to 2 items so stale voices don't pile up
    if (this.voiceQueue.length >= 2) {
      this.voiceQueue.shift();
    }
    this.voiceQueue.push({ src: path, volume });
    if (!this.isVoiceLocked) {
      this.drainVoiceQueue();
    }
  }

  private drainVoiceQueue(): void {
    const next = this.voiceQueue.shift();
    if (!next) {
      this.isVoiceLocked = false;
      this.activeVoiceEl = null;
      return;
    }
    this.isVoiceLocked = true;
    try {
      const el = new Audio(encodeURI(next.src));
      el.volume = Math.max(0, Math.min(1, next.volume));
      this.activeVoiceEl = el;
      const unlockAndNext = () => {
        this.isVoiceLocked = false;
        this.activeVoiceEl = null;
        this.drainVoiceQueue();
      };
      el.onended = unlockAndNext;
      el.onerror = unlockAndNext;
      el.play().catch(unlockAndNext);
    } catch {
      this.isVoiceLocked = false;
    }
  }

  // Layer 1 (Desi Dhol/Synth Loop) + Layer 2 (Proximity-faded DJ Truck Bass)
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

      // Dhol kick on 0, 3, 4, 6
      if (step === 0 || step === 3 || step === 4 || step === 6) {
        this.playTone(135, 52, 0.11, "sine", vol * 1.15);
      }
      // Bass pulse
      this.playTone(
        bassNotes[step],
        bassNotes[step] * 0.96,
        0.14,
        "triangle",
        vol * 0.7
      );
      // Peppy desi synth melody
      const lead = leadNotes[step];
      if (lead > 0) {
        this.playTone(lead, lead * 1.02, 0.09, "square", vol * 0.2);
      }

      // Layer 2: Proximity-faded heavy DJ truck sub-bass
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
        // Boost whoosh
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
        this.playTone(300, 150, 0.16, "triangle", vol * 0.45);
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
