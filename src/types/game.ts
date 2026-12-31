export type MovementClass = "runner" | "motorcycle" | "vehicle";

export type GameMode = "endless" | "challenge40" | "mission" | "boss";

export type GameScreen =
  | "menu"
  | "characterSelect"
  | "environmentSelect"
  | "modeSelect"
  | "playing"
  | "paused"
  | "gameOver"
  | "settings"
  | "credits";

export type QualityLevel = "low" | "medium" | "high";

export type LaneIndex = 0 | 1 | 2 | 3;

export type CharacterId =
  | "modi"
  | "rahul"
  | "yogi"
  | "kejri"
  | "mamata"
  | "lalu"
  | "chaiwala";

export type EnvironmentId =
  | "mumbai"
  | "delhi"
  | "gaon"
  | "pahadi"
  | "election";

export type AnimationState =
  | "idle"
  | "run"
  | "jump"
  | "slide"
  | "kick"
  | "hit"
  | "fall"
  | "recovery"
  | "victory"
  | "defeat";

export type KickType =
  | "normal"
  | "powerful"
  | "double"
  | "spin"
  | "counter"
  | "boss_hit"
  | "finisher";

export type ReactionType =
  | "fly_back"
  | "spin"
  | "stumble"
  | "side_fall"
  | "bounce"
  | "dramatic";

export type AudioCategory =
  | "normal_kick"
  | "powerful_kick"
  | "double_kick"
  | "combo_kick"
  | "perfect_kick"
  | "counter_kick"
  | "boss_kick"
  | "boss_intro"
  | "rival_knockback"
  | "crowd_reaction"
  | "victory"
  | "defeat"
  | "jump"
  | "dodge"
  | "coin"
  | "shield_pickup"
  | "chai_turbo"
  | "countdown_beep"
  | "countdown_go"
  | "collision"
  | "player_kicked"
  | "credits"
  | "menu_click";

export interface CharacterStats {
  speed: number; // 1-10
  acceleration: number; // 1-10
  handling: number; // 1-10
  kickPower: number; // 1-10
  kickCooldown: number; // seconds (e.g. 0.45 - 0.8)
  stability: number; // 1-10
}

export interface CharacterAppearance {
  skinTone: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  hairColor: string;
  hasBeard: boolean;
  beardColor?: string;
  hasGlasses: boolean;
  hasSunglasses?: boolean;
  hasMuffler?: boolean;
  hasTurban?: boolean;
  vehicleColor?: string;
  vehicleAccent?: string;
}

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  shortName: string;
  tagline: string;
  satireDisclaimer: string;
  movementClass: MovementClass;
  specialAbilityName: string;
  specialAbilityDesc: string;
  specialKickType: KickType;
  unlockCost: number; // 0 = unlocked by default
  soundProfile: "heroic" | "energetic" | "thunder" | "quirky" | "fiery";
  stats: CharacterStats;
  appearance: CharacterAppearance;
  kickCallouts: string[];
}

export type TrafficVehicleType =
  | "car"
  | "bus"
  | "truck"
  | "dj_truck"
  | "auto"
  | "motorcycle"
  | "tractor"
  | "police"
  | "vip";

export type ObstacleType =
  | "barricade"
  | "police_naka"
  | "pothole"
  | "cone"
  | "construction"
  | "divider"
  | "stall"
  | "animal"
  | "fallen_object";

export interface EnvironmentConfig {
  id: EnvironmentId;
  name: string;
  subtitle: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Extreme";
  unlockCost: number;
  skyTopColor: string;
  skyBottomColor: string;
  fogColor: string;
  roadColor: string;
  laneMarkingColor: string;
  shoulderColor: string;
  groundColor: string;
  ambientLightColor: string;
  sunColor: string;
  trafficTypes: TrafficVehicleType[];
  obstacleTypes: ObstacleType[];
  cameraOffsetZ: number;
  cameraOffsetY: number;
  propTheme: "mumbai" | "delhi" | "gaon" | "pahadi" | "election";
}

export type MissionObjectiveType =
  | "kicks"
  | "dodges"
  | "combo"
  | "survive_seconds"
  | "distance"
  | "boss_defeat";

export interface MissionConfig {
  id: string;
  title: string;
  description: string;
  environmentId: EnvironmentId;
  objectiveType: MissionObjectiveType;
  targetValue: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface BossConfig {
  id: string;
  name: string;
  title: string;
  characterId: CharacterId;
  maxHealth: number;
  speedFactor: number;
  attackInterval: number;
  taunts: string[];
}

export interface TrafficEntity {
  id: number;
  active: boolean;
  kind: "vehicle" | "obstacle";
  vehicleType?: TrafficVehicleType;
  obstacleType?: ObstacleType;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  length: number;
  speed: number;
  color: string;
  dodged: boolean;
  jumpable: boolean;
}

export interface RivalEntity {
  id: number;
  active: boolean;
  characterId: CharacterId;
  name: string;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  speed: number;
  kicked: boolean;
  countered: boolean;
  isTelegraphing: boolean;
  telegraphTimer: number;
  telegraphCooldown: number;
  comicBubble: string;
  reactionType: ReactionType;
  reactionTimer: number;
  vx: number;
  vy: number;
  vz: number;
  rotSpin: number;
  isBoss: boolean;
  opacity: number;
  hasBounced: boolean;
}

export interface CollectibleEntity {
  id: number;
  active: boolean;
  kind: "coin" | "ladoo" | "shield" | "chai_turbo";
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface AudioSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  ambientVolume: number;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface AudioEventRecord {
  category: AudioCategory;
  timestamp: number;
  callout?: string;
}

export interface PersistentSaveData {
  version: number;
  coins: number;
  xp: number;
  bestScores: Record<GameMode, number>;
  unlockedCharacters: CharacterId[];
  unlockedEnvironments: EnvironmentId[];
  completedMissions: string[];
  achievements: string[];
  audioSettings: AudioSettings;
  qualityLevel: QualityLevel;
  stats: {
    totalKicks: number;
    totalDistance: number;
    totalGames: number;
    bossesDefeated: number;
    highestCombo: number;
  };
}

export interface RunResult {
  mode: GameMode;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  distance: number;
  kicks: number;
  maxCombo: number;
  dodges: number;
  coinsEarned: number;
  xpEarned: number;
  won: boolean;
  reason: string;
  missionCompleted?: string;
  bossDefeated?: boolean;
}
