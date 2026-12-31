import { create } from "zustand";
import { memeAudio } from "@/game/audio/MemeAudioEngine";
import { getCharacterById } from "@/game/characters/characterRoster";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { BOSS_CHALLENGE_CONFIG, MISSIONS } from "@/game/missions/missionConfigs";
import {
  createDefaultSaveData,
  loadSaveData,
  persistSaveData,
} from "@/lib/persistence";
import type {
  AudioSettings,
  CharacterId,
  EnvironmentId,
  GameMode,
  GameScreen,
  PersistentSaveData,
  QualityLevel,
  RunResult,
} from "@/types/game";

interface HudSnapshot {
  score: number;
  distance: number;
  timeRemaining: number;
  elapsedTime: number;
  kicks: number;
  dodges: number;
  combo: number;
  maxCombo: number;
  health: number;
  maxHealth: number;
  bossHealth: number;
  bossMaxHealth: number;
  calloutText: string;
  calloutId: number;
  missionProgress: number;
  missionTarget: number;
  rank: number;
  speedKmh: number;
  shieldActive: boolean;
  turboTimer: number;
  countdown: number;
  bossIntroActive: boolean;
}

interface GameStoreState {
  screen: GameScreen;
  selectedCharacter: CharacterId;
  selectedEnvironment: EnvironmentId;
  selectedMode: GameMode;
  selectedMissionId: string;
  runId: number;
  saveData: PersistentSaveData;
  hud: HudSnapshot;
  lastResult: RunResult | null;

  hydrateSave: () => void;
  setScreen: (screen: GameScreen) => void;
  selectCharacter: (id: CharacterId) => void;
  unlockCharacter: (id: CharacterId) => boolean;
  selectEnvironment: (id: EnvironmentId) => void;
  unlockEnvironment: (id: EnvironmentId) => boolean;
  selectMode: (mode: GameMode) => void;
  selectMission: (missionId: string) => void;
  startGame: (modeOverride?: GameMode) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  finishRun: (result: Omit<RunResult, "bestScore" | "isNewBest">) => void;
  updateHud: (partial: Partial<HudSnapshot>) => void;
  updateAudioSettings: (partial: Partial<AudioSettings>) => void;
  setQualityLevel: (level: QualityLevel) => void;
}

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  distance: 0,
  timeRemaining: 40,
  elapsedTime: 0,
  kicks: 0,
  dodges: 0,
  combo: 0,
  maxCombo: 0,
  health: 3,
  maxHealth: 3,
  bossHealth: BOSS_CHALLENGE_CONFIG.maxHealth,
  bossMaxHealth: BOSS_CHALLENGE_CONFIG.maxHealth,
  calloutText: "",
  calloutId: 0,
  missionProgress: 0,
  missionTarget: 5,
  rank: 8,
  speedKmh: 85,
  shieldActive: false,
  turboTimer: 0,
  countdown: 0,
  bossIntroActive: false,
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  screen: "menu",
  selectedCharacter: "modi",
  selectedEnvironment: "mumbai",
  selectedMode: "endless",
  selectedMissionId: MISSIONS[0].id,
  runId: 0,
  saveData: createDefaultSaveData(),
  hud: { ...INITIAL_HUD },
  lastResult: null,

  hydrateSave: () => {
    const loaded = loadSaveData();
    memeAudio.updateSettings(loaded.audioSettings);
    set({ saveData: loaded });
  },

  setScreen: (screen) => {
    memeAudio.play("menu_click");
    set({ screen });
  },

  selectCharacter: (id) => {
    const { saveData } = get();
    if (!saveData.unlockedCharacters.includes(id)) return;
    memeAudio.play("menu_click");
    set({ selectedCharacter: id });
  },

  unlockCharacter: (id) => {
    const char = getCharacterById(id);
    const { saveData } = get();
    if (saveData.unlockedCharacters.includes(id)) return true;
    if (saveData.coins < char.unlockCost) return false;

    const updated: PersistentSaveData = {
      ...saveData,
      coins: saveData.coins - char.unlockCost,
      unlockedCharacters: [...saveData.unlockedCharacters, id],
    };
    persistSaveData(updated);
    memeAudio.play("victory");
    set({ saveData: updated, selectedCharacter: id });
    return true;
  },

  selectEnvironment: (id) => {
    const { saveData } = get();
    if (!saveData.unlockedEnvironments.includes(id)) return;
    memeAudio.play("menu_click");
    set({ selectedEnvironment: id });
  },

  unlockEnvironment: (id) => {
    const env = getEnvironmentById(id);
    const { saveData } = get();
    if (saveData.unlockedEnvironments.includes(id)) return true;
    if (saveData.coins < env.unlockCost) return false;

    const updated: PersistentSaveData = {
      ...saveData,
      coins: saveData.coins - env.unlockCost,
      unlockedEnvironments: [...saveData.unlockedEnvironments, id],
    };
    persistSaveData(updated);
    memeAudio.play("victory");
    set({ saveData: updated, selectedEnvironment: id });
    return true;
  },

  selectMode: (mode) => {
    memeAudio.play("menu_click");
    set({ selectedMode: mode });
  },

  selectMission: (missionId) => {
    const mission = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    memeAudio.play("menu_click");
    set({
      selectedMissionId: mission.id,
      selectedEnvironment: mission.environmentId,
      selectedMode: "mission",
    });
  },

  startGame: (modeOverride) => {
    const state = get();
    const mode = modeOverride ?? state.selectedMode;
    const mission =
      MISSIONS.find((m) => m.id === state.selectedMissionId) ?? MISSIONS[0];
    const envId =
      mode === "mission" ? mission.environmentId : state.selectedEnvironment;

    memeAudio.unlock();
    memeAudio.startMusic();

    set({
      selectedMode: mode,
      selectedEnvironment: envId,
      screen: "playing",
      runId: state.runId + 1,
      lastResult: null,
      hud: {
        ...INITIAL_HUD,
        timeRemaining: mode === "challenge40" ? 40 : 0,
        bossHealth: BOSS_CHALLENGE_CONFIG.maxHealth,
        bossMaxHealth: BOSS_CHALLENGE_CONFIG.maxHealth,
        missionProgress: 0,
        missionTarget: mode === "mission" ? mission.targetValue : 0,
      },
    });
  },

  pauseGame: () => {
    if (get().screen !== "playing") return;
    memeAudio.stopMusic();
    memeAudio.play("menu_click");
    set({ screen: "paused" });
  },

  resumeGame: () => {
    if (get().screen !== "paused") return;
    memeAudio.startMusic();
    memeAudio.play("menu_click");
    set({ screen: "playing" });
  },

  restartGame: () => {
    const { startGame, selectedMode } = get();
    startGame(selectedMode);
  },

  finishRun: (rawResult) => {
    memeAudio.stopMusic();
    const { saveData, selectedMissionId } = get();
    const prevBest = saveData.bestScores[rawResult.mode] ?? 0;
    const isNewBest = rawResult.score > prevBest;
    const bestScore = Math.max(prevBest, rawResult.score);

    const completedMissions = [...saveData.completedMissions];
    if (
      rawResult.mode === "mission" &&
      rawResult.won &&
      !completedMissions.includes(selectedMissionId)
    ) {
      completedMissions.push(selectedMissionId);
    }

    const achievements = [...saveData.achievements];
    if (rawResult.kicks >= 5 && !achievements.includes("first_5_kicks")) {
      achievements.push("first_5_kicks");
    }
    if (rawResult.maxCombo >= 5 && !achievements.includes("combo_king")) {
      achievements.push("combo_king");
    }
    if (rawResult.bossDefeated && !achievements.includes("boss_slayer")) {
      achievements.push("boss_slayer");
    }

    const updatedSave: PersistentSaveData = {
      ...saveData,
      coins: saveData.coins + rawResult.coinsEarned,
      xp: saveData.xp + rawResult.xpEarned,
      bestScores: {
        ...saveData.bestScores,
        [rawResult.mode]: bestScore,
      },
      completedMissions,
      achievements,
      stats: {
        totalKicks: saveData.stats.totalKicks + rawResult.kicks,
        totalDistance:
          saveData.stats.totalDistance + Math.floor(rawResult.distance),
        totalGames: saveData.stats.totalGames + 1,
        bossesDefeated:
          saveData.stats.bossesDefeated + (rawResult.bossDefeated ? 1 : 0),
        highestCombo: Math.max(
          saveData.stats.highestCombo,
          rawResult.maxCombo
        ),
      },
    };

    persistSaveData(updatedSave);
    memeAudio.play(rawResult.won ? "victory" : "defeat");

    set({
      saveData: updatedSave,
      screen: "gameOver",
      lastResult: {
        ...rawResult,
        bestScore,
        isNewBest,
      },
    });
  },

  updateHud: (partial) => {
    set((state) => ({
      hud: {
        ...state.hud,
        ...partial,
      },
    }));
  },

  updateAudioSettings: (partial) => {
    const { saveData } = get();
    const nextAudio: AudioSettings = {
      ...saveData.audioSettings,
      ...partial,
    };
    memeAudio.updateSettings(nextAudio);
    const updated: PersistentSaveData = {
      ...saveData,
      audioSettings: nextAudio,
    };
    persistSaveData(updated);
    set({ saveData: updated });
  },

  setQualityLevel: (level) => {
    const { saveData } = get();
    const updated: PersistentSaveData = {
      ...saveData,
      qualityLevel: level,
    };
    persistSaveData(updated);
    set({ saveData: updated });
  },
}));
