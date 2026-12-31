import type {
  AudioSettings,
  CharacterId,
  EnvironmentId,
  GameMode,
  PersistentSaveData,
  QualityLevel,
} from "@/types/game";

export const SAVE_STORAGE_KEY = "netaji_rush_save_v1";
export const CURRENT_SAVE_VERSION = 1;

const VALID_CHARACTERS: CharacterId[] = [
  "modi",
  "rahul",
  "yogi",
  "kejri",
  "mamata",
  "lalu",
  "chaiwala",
];

const VALID_ENVIRONMENTS: EnvironmentId[] = [
  "mumbai",
  "delhi",
  "gaon",
  "pahadi",
  "election",
];

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  masterVolume: 0.8,
  sfxVolume: 0.9,
  musicVolume: 0.45,
  ambientVolume: 0.35,
  muted: false,
  musicEnabled: true,
  sfxEnabled: true,
};

export function detectDefaultQuality(): QualityLevel {
  if (typeof window === "undefined") return "medium";
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (isMobile && (cores <= 4 || mem <= 2)) return "low";
  if (isMobile || cores <= 2) return "medium";
  return "high";
}

export function createDefaultSaveData(): PersistentSaveData {
  return {
    version: CURRENT_SAVE_VERSION,
    coins: 100,
    xp: 0,
    bestScores: {
      endless: 0,
      challenge40: 0,
      mission: 0,
      boss: 0,
    },
    unlockedCharacters: ["modi", "rahul", "yogi", "kejri"],
    unlockedEnvironments: ["mumbai", "delhi"],
    completedMissions: [],
    achievements: [],
    audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
    qualityLevel: detectDefaultQuality(),
    stats: {
      totalKicks: 0,
      totalDistance: 0,
      totalGames: 0,
      bossesDefeated: 0,
      highestCombo: 0,
    },
  };
}

function clamp01(val: unknown, fallback: number): number {
  if (typeof val !== "number" || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

function nonNegInt(val: unknown, fallback = 0): number {
  if (typeof val !== "number" || !Number.isFinite(val) || val < 0) {
    return fallback;
  }
  return Math.floor(val);
}

export function validateSaveData(raw: unknown): PersistentSaveData {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }

  const obj = raw as Record<string, unknown>;
  const bestScoresRaw =
    obj.bestScores && typeof obj.bestScores === "object"
      ? (obj.bestScores as Record<string, unknown>)
      : {};

  const bestScores: Record<GameMode, number> = {
    endless: nonNegInt(bestScoresRaw.endless, 0),
    challenge40: nonNegInt(bestScoresRaw.challenge40, 0),
    mission: nonNegInt(bestScoresRaw.mission, 0),
    boss: nonNegInt(bestScoresRaw.boss, 0),
  };

  const unlockedCharsRaw = Array.isArray(obj.unlockedCharacters)
    ? obj.unlockedCharacters
    : [];
  const unlockedCharacters = Array.from(
    new Set<CharacterId>([
      ...defaults.unlockedCharacters,
      ...unlockedCharsRaw.filter((c): c is CharacterId =>
        VALID_CHARACTERS.includes(c as CharacterId)
      ),
    ])
  );

  const unlockedEnvsRaw = Array.isArray(obj.unlockedEnvironments)
    ? obj.unlockedEnvironments
    : [];
  const unlockedEnvironments = Array.from(
    new Set<EnvironmentId>([
      ...defaults.unlockedEnvironments,
      ...unlockedEnvsRaw.filter((e): e is EnvironmentId =>
        VALID_ENVIRONMENTS.includes(e as EnvironmentId)
      ),
    ])
  );

  const completedMissions = Array.isArray(obj.completedMissions)
    ? obj.completedMissions.filter((m): m is string => typeof m === "string")
    : [];

  const achievements = Array.isArray(obj.achievements)
    ? obj.achievements.filter((a): a is string => typeof a === "string")
    : [];

  const audioRaw =
    obj.audioSettings && typeof obj.audioSettings === "object"
      ? (obj.audioSettings as Record<string, unknown>)
      : {};

  const audioSettings: AudioSettings = {
    masterVolume: clamp01(
      audioRaw.masterVolume,
      DEFAULT_AUDIO_SETTINGS.masterVolume
    ),
    sfxVolume: clamp01(audioRaw.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
    musicVolume: clamp01(
      audioRaw.musicVolume,
      DEFAULT_AUDIO_SETTINGS.musicVolume
    ),
    ambientVolume: clamp01(
      audioRaw.ambientVolume,
      DEFAULT_AUDIO_SETTINGS.ambientVolume
    ),
    muted:
      typeof audioRaw.muted === "boolean"
        ? audioRaw.muted
        : DEFAULT_AUDIO_SETTINGS.muted,
    musicEnabled:
      typeof audioRaw.musicEnabled === "boolean"
        ? audioRaw.musicEnabled
        : DEFAULT_AUDIO_SETTINGS.musicEnabled,
    sfxEnabled:
      typeof audioRaw.sfxEnabled === "boolean"
        ? audioRaw.sfxEnabled
        : DEFAULT_AUDIO_SETTINGS.sfxEnabled,
  };

  const qualityRaw = obj.qualityLevel;
  const qualityLevel: QualityLevel =
    qualityRaw === "low" || qualityRaw === "medium" || qualityRaw === "high"
      ? qualityRaw
      : defaults.qualityLevel;

  const statsRaw =
    obj.stats && typeof obj.stats === "object"
      ? (obj.stats as Record<string, unknown>)
      : {};

  return {
    version: CURRENT_SAVE_VERSION,
    coins: nonNegInt(obj.coins, defaults.coins),
    xp: nonNegInt(obj.xp, defaults.xp),
    bestScores,
    unlockedCharacters,
    unlockedEnvironments,
    completedMissions,
    achievements,
    audioSettings,
    qualityLevel,
    stats: {
      totalKicks: nonNegInt(statsRaw.totalKicks, 0),
      totalDistance: nonNegInt(statsRaw.totalDistance, 0),
      totalGames: nonNegInt(statsRaw.totalGames, 0),
      bossesDefeated: nonNegInt(statsRaw.bossesDefeated, 0),
      highestCombo: nonNegInt(statsRaw.highestCombo, 0),
    },
  };
}

export function loadSaveData(): PersistentSaveData {
  if (typeof window === "undefined") return createDefaultSaveData();
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed: unknown = JSON.parse(raw);
    return validateSaveData(parsed);
  } catch {
    return createDefaultSaveData();
  }
}

export function persistSaveData(data: PersistentSaveData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
