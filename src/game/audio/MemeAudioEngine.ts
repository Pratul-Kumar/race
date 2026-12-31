import type {
  AudioCategory,
  AudioEventRecord,
  AudioSettings,
} from "@/types/game";

type AudioEventListener = (event: AudioEventRecord) => void;

const PRIORITY_MAP: Record<AudioCategory, number> = {
  boss_kick: 100,
  perfect_kick: 90,
  victory: 95,
  defeat: 95,
  combo_kick: 80,
  powerful_kick: 75,
  double_kick: 75,
  crowd_reaction: 60,
  normal_kick: 50,
  rival_knockback: 45,
  collision: 70,
  coin: 30,
  jump: 25,
  dodge: 25,
  menu_click: 20,
};

const COOLDOWN_MS: Partial<Record<AudioCategory, number>> = {
  normal_kick: 140,
  rival_knockback: 180,
  coin: 80,
  dodge: 200,
  jump: 180,
  crowd_reaction: 1200,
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
  private listeners: Set<AudioEventListener> = new Set();
  private recentEvents: AudioEventRecord[] = [];

  public updateSettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (this.settings.muted || !this.settings.musicEnabled) {
      this.stopMusic();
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
  }

  public subscribe(listener: AudioEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRecentEvents(): AudioEventRecord[] {
    return this.recentEvents;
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
    if (!this.ctx) return true;

    const vol = Math.max(
      0.01,
      this.settings.masterVolume * this.settings.sfxVolume
    );
    try {
      this.synthesizeCategory(category, vol);
    } catch {
      // Fail gracefully if audio node creation fails
    }
    return true;
  }

  public startMusic(): void {
    if (this.isMusicPlaying) return;
    if (this.settings.muted || !this.settings.musicEnabled) return;
    this.unlock();
    this.isMusicPlaying = true;
    this.musicStep = 0;

    // Energetic Indian-arcade dhol & synth bass groove (140 BPM -> ~214ms eighth note)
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
        this.playTone(130, 52, 0.11, "sine", vol * 1.15);
      }
      // Bass pulse
      this.playTone(
        bassNotes[step],
        bassNotes[step] * 0.96,
        0.14,
        "triangle",
        vol * 0.7
      );
      // Peppy melody note
      const lead = leadNotes[step];
      if (lead > 0) {
        this.playTone(lead, lead * 1.02, 0.09, "square", vol * 0.22);
      }
      this.musicStep++;
    }, 200);
  }

  public stopMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  private synthesizeCategory(category: AudioCategory, vol: number): void {
    const jitter = 0.93 + Math.random() * 0.14;
    switch (category) {
      case "normal_kick":
        // Punchy thwack + comedic boing
        this.playTone(220 * jitter, 65, 0.13, "sawtooth", vol * 0.55);
        this.playTone(320 * jitter, 640 * jitter, 0.18, "sine", vol * 0.45, 0.04);
        break;
      case "powerful_kick":
        // Heavy Dishoom!
        this.playTone(180 * jitter, 42, 0.24, "sawtooth", vol * 0.75);
        this.playTone(540 * jitter, 140, 0.2, "square", vol * 0.4, 0.02);
        this.playNoiseBurst(0.14, vol * 0.45);
        break;
      case "double_kick":
        // Rapid dhishum-dhishum
        this.playTone(240 * jitter, 80, 0.1, "sawtooth", vol * 0.55);
        this.playTone(290 * jitter, 90, 0.12, "sawtooth", vol * 0.55, 0.1);
        this.playTone(480, 720, 0.15, "sine", vol * 0.4, 0.14);
        break;
      case "combo_kick":
        // Rising arcade combo arpeggio
        this.playTone(330 * jitter, 330, 0.08, "triangle", vol * 0.5);
        this.playTone(440 * jitter, 440, 0.08, "triangle", vol * 0.5, 0.06);
        this.playTone(660 * jitter, 880, 0.16, "sine", vol * 0.55, 0.12);
        break;
      case "perfect_kick":
        // Crisp ting + heroic chord
        this.playTone(880, 1320, 0.18, "sine", vol * 0.55);
        this.playTone(523.25, 523.25, 0.22, "triangle", vol * 0.45, 0.03);
        this.playTone(659.25, 659.25, 0.22, "triangle", vol * 0.45, 0.05);
        break;
      case "boss_kick":
        // Deep impact + siren sting
        this.playTone(150, 38, 0.28, "sawtooth", vol * 0.8);
        this.playTone(720, 960, 0.14, "square", vol * 0.35, 0.04);
        this.playTone(960, 720, 0.16, "square", vol * 0.35, 0.18);
        break;
      case "rival_knockback":
        // Cartoon slide whistle up-down
        this.playTone(380 * jitter, 1050 * jitter, 0.22, "sine", vol * 0.35);
        break;
      case "crowd_reaction":
        // Synthesized cheer swell
        this.playNoiseBurst(0.35, vol * 0.35);
        this.playTone(440, 587.33, 0.25, "triangle", vol * 0.35);
        break;
      case "victory":
        this.playTone(523.25, 523.25, 0.12, "triangle", vol * 0.55);
        this.playTone(659.25, 659.25, 0.12, "triangle", vol * 0.55, 0.11);
        this.playTone(783.99, 783.99, 0.14, "triangle", vol * 0.55, 0.22);
        this.playTone(1046.5, 1046.5, 0.35, "sine", vol * 0.65, 0.34);
        break;
      case "defeat":
        // Sad trombone wah-wah-waaah
        this.playTone(311.13, 293.66, 0.22, "sawtooth", vol * 0.45);
        this.playTone(277.18, 261.63, 0.22, "sawtooth", vol * 0.45, 0.24);
        this.playTone(246.94, 185.0, 0.45, "sawtooth", vol * 0.45, 0.48);
        break;
      case "jump":
        this.playTone(260, 540, 0.14, "sine", vol * 0.4);
        break;
      case "dodge":
        this.playTone(420, 620, 0.09, "triangle", vol * 0.32);
        break;
      case "coin":
        this.playTone(987.77, 987.77, 0.07, "sine", vol * 0.4);
        this.playTone(1318.51, 1318.51, 0.14, "sine", vol * 0.45, 0.06);
        break;
      case "collision":
        this.playTone(140, 45, 0.25, "sawtooth", vol * 0.7);
        this.playNoiseBurst(0.22, vol * 0.5);
        break;
      case "menu_click":
        this.playTone(620, 820, 0.06, "sine", vol * 0.3);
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
