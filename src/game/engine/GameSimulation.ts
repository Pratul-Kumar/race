import { memeAudio } from "@/game/audio/MemeAudioEngine";
import { getCharacterById } from "@/game/characters/characterRoster";
import { getEnvironmentById } from "@/game/environments/environmentConfigs";
import { BOSS_CHALLENGE_CONFIG, MISSIONS } from "@/game/missions/missionConfigs";
import {
  calculateCoinsEarned,
  calculateKickScore,
  SCORING_CONFIG,
} from "@/game/scoring/scoringEngine";
import type {
  AnimationState,
  AudioCategory,
  CharacterConfig,
  CharacterId,
  CollectibleEntity,
  EnvironmentConfig,
  EnvironmentId,
  GameMode,
  KickType,
  LaneIndex,
  MissionConfig,
  ObstacleType,
  ReactionType,
  RivalEntity,
  RunResult,
  TrafficEntity,
  TrafficVehicleType,
} from "@/types/game";

export const LANE_WIDTH = 3.2;
export const LANE_X: Record<LaneIndex, number> = {
  [-1]: -LANE_WIDTH,
  [0]: 0,
  [1]: LANE_WIDTH,
};

export const KICK_RANGE_Z = 5.5;
export const KICK_RANGE_X = 2.6;

const REACTION_TYPES: ReactionType[] = [
  "fly_back",
  "spin",
  "stumble",
  "side_fall",
  "bounce",
  "dramatic",
];

const VEHICLE_DIMS: Record<
  TrafficVehicleType,
  { w: number; h: number; l: number; speed: number; colors: string[] }
> = {
  car: {
    w: 1.7,
    h: 1.35,
    l: 3.6,
    speed: 10,
    colors: ["#eab308", "#ef4444", "#3b82f6", "#f8fafc"],
  },
  auto: {
    w: 1.4,
    h: 1.65,
    l: 2.6,
    speed: 8,
    colors: ["#16a34a", "#facc15"],
  },
  bus: {
    w: 2.2,
    h: 2.6,
    l: 7.0,
    speed: 9,
    colors: ["#dc2626", "#2563eb", "#f97316"],
  },
  truck: {
    w: 2.1,
    h: 2.5,
    l: 6.2,
    speed: 8,
    colors: ["#ca8a04", "#0f766e", "#b91c1c"],
  },
  motorcycle: {
    w: 0.85,
    h: 1.3,
    l: 2.1,
    speed: 13,
    colors: ["#111827", "#dc2626", "#2563eb"],
  },
  tractor: {
    w: 1.9,
    h: 2.1,
    l: 3.8,
    speed: 6,
    colors: ["#15803d", "#dc2626"],
  },
  police: {
    w: 1.8,
    h: 1.5,
    l: 3.9,
    speed: 12,
    colors: ["#1e3a8a"],
  },
  vip: {
    w: 1.9,
    h: 1.5,
    l: 4.4,
    speed: 12,
    colors: ["#0f172a", "#f8fafc"],
  },
};

const OBSTACLE_DIMS: Record<
  ObstacleType,
  { w: number; h: number; l: number; jumpable: boolean; color: string }
> = {
  barricade: { w: 2.2, h: 1.1, l: 0.7, jumpable: true, color: "#facc15" },
  pothole: { w: 1.8, h: 0.15, l: 1.8, jumpable: true, color: "#18181b" },
  cone: { w: 0.7, h: 0.9, l: 0.7, jumpable: true, color: "#f97316" },
  construction: { w: 2.0, h: 1.4, l: 1.4, jumpable: false, color: "#ea580c" },
  divider: { w: 1.5, h: 1.0, l: 2.2, jumpable: true, color: "#94a3b8" },
  stall: { w: 2.2, h: 2.0, l: 2.0, jumpable: false, color: "#db2777" },
  animal: { w: 1.4, h: 1.3, l: 1.8, jumpable: true, color: "#f5f5f4" },
  fallen_object: { w: 1.8, h: 1.2, l: 1.6, jumpable: true, color: "#57534e" },
};

export interface PlayerSimState {
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  vy: number;
  speed: number;
  baseSpeed: number;
  leanAngle: number;
  animState: AnimationState;
  isJumping: boolean;
  isSliding: boolean;
  slideTimer: number;
  isKicking: boolean;
  kickTimer: number;
  kickDuration: number;
  kickCooldownTimer: number;
  kickHitApplied: boolean;
  hitTimer: number;
  invulnTimer: number;
  health: number;
  maxHealth: number;
}

export interface BossSimState {
  active: boolean;
  lane: LaneIndex;
  x: number;
  z: number;
  health: number;
  maxHealth: number;
  attackTimer: number;
  hitFlashTimer: number;
  taunt: string;
}

export interface SimulationCallbacks {
  onHudSync?: () => void;
  onFinish?: (result: Omit<RunResult, "bestScore" | "isNewBest">) => void;
}

export class GameSimulation {
  public character: CharacterConfig;
  public environment: EnvironmentConfig;
  public mode: GameMode;
  public mission: MissionConfig;

  public player: PlayerSimState;
  public boss: BossSimState;
  public traffic: TrafficEntity[] = [];
  public rivals: RivalEntity[] = [];
  public collectibles: CollectibleEntity[] = [];

  public score = 0;
  public distance = 0;
  public elapsedTime = 0;
  public timeRemaining = 40;
  public kicks = 0;
  public dodges = 0;
  public combo = 0;
  public maxCombo = 0;
  public comboTimer = 0;
  public calloutText = "";
  public calloutId = 0;
  public screenShake = 0;
  public finished = false;

  private nextEntityId = 1;
  private spawnZCursor = -45;
  private rivalSpawnCursor = -38;
  private collectibleCursor = -28;
  private lastHudSync = 0;
  private callbacks: SimulationCallbacks;

  constructor(
    characterId: CharacterId,
    environmentId: EnvironmentId,
    mode: GameMode,
    missionId: string,
    callbacks: SimulationCallbacks = {}
  ) {
    this.character = getCharacterById(characterId);
    this.environment = getEnvironmentById(environmentId);
    this.mode = mode;
    this.mission =
      MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    this.callbacks = callbacks;

    const classSpeedBonus =
      this.character.movementClass === "motorcycle"
        ? 4
        : this.character.movementClass === "vehicle"
          ? 2.5
          : 0;
    const baseSpeed = 19 + this.character.stats.speed * 1.15 + classSpeedBonus;
    const maxHealth = this.character.movementClass === "vehicle" ? 4 : 3;

    this.player = {
      lane: 0,
      x: 0,
      y: 0,
      z: 0,
      vy: 0,
      speed: baseSpeed,
      baseSpeed,
      leanAngle: 0,
      animState: "run",
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      isKicking: false,
      kickTimer: 0,
      kickDuration: 0.36,
      kickCooldownTimer: 0,
      kickHitApplied: false,
      hitTimer: 0,
      invulnTimer: 0,
      health: maxHealth,
      maxHealth,
    };

    this.boss = {
      active: mode === "boss",
      lane: 0,
      x: 0,
      z: -15,
      health: BOSS_CHALLENGE_CONFIG.maxHealth,
      maxHealth: BOSS_CHALLENGE_CONFIG.maxHealth,
      attackTimer: BOSS_CHALLENGE_CONFIG.attackInterval,
      hitFlashTimer: 0,
      taunt: BOSS_CHALLENGE_CONFIG.taunts[0],
    };

    this.timeRemaining = mode === "challenge40" ? 40 : 0;

    // Pre-populate initial highway ahead so gameplay starts immediately with action
    for (let i = 0; i < 6; i++) {
      this.spawnTrafficRow();
    }
    for (let i = 0; i < 3; i++) {
      this.spawnRival();
    }
    for (let i = 0; i < 4; i++) {
      this.spawnCollectibleRow();
    }
  }

  public moveLeft(): void {
    if (this.finished) return;
    if (this.player.lane > -1) {
      this.player.lane = (this.player.lane - 1) as LaneIndex;
      memeAudio.play("dodge");
    }
  }

  public moveRight(): void {
    if (this.finished) return;
    if (this.player.lane < 1) {
      this.player.lane = (this.player.lane + 1) as LaneIndex;
      memeAudio.play("dodge");
    }
  }

  public jump(): void {
    if (this.finished) return;
    if (!this.player.isJumping && this.player.y <= 0.02) {
      this.player.isJumping = true;
      this.player.isSliding = false;
      this.player.vy =
        this.character.movementClass === "runner" ? 11.5 : 9.8;
      this.player.animState = "jump";
      memeAudio.play("jump");
    }
  }

  public slide(): void {
    if (this.finished) return;
    if (this.player.isJumping) {
      // Fast-fall
      this.player.vy = Math.min(this.player.vy, -14);
      return;
    }
    if (!this.player.isSliding) {
      this.player.isSliding = true;
      this.player.slideTimer = 0.55;
      this.player.animState = "slide";
    }
  }

  public triggerKick(): boolean {
    if (this.finished) return false;
    if (this.player.kickCooldownTimer > 0 || this.player.isKicking) {
      return false;
    }

    this.player.isKicking = true;
    this.player.kickTimer = 0;
    this.player.kickHitApplied = false;
    this.player.kickCooldownTimer = this.character.stats.kickCooldown;
    this.player.animState = "kick";

    // Immediate hit check for ultra-responsive arcade feel, plus window during kick
    this.evaluateKickHit();
    return true;
  }

  public update(dtRaw: number): void {
    if (this.finished) return;
    const dt = Math.min(dtRaw, 0.05);

    this.elapsedTime += dt;
    this.screenShake = Math.max(0, this.screenShake - dt * 3.5);

    // 40-second challenge timer
    if (this.mode === "challenge40") {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.endGame(true, "40-Second Challenge Complete!");
        return;
      }
    }

    // Difficulty scaling
    const difficultyMultiplier =
      1 + Math.min(0.65, this.elapsedTime / 90);
    const targetSpeed = this.player.baseSpeed * difficultyMultiplier;
    this.player.speed += (targetSpeed - this.player.speed) * dt * 2;

    // Move forward (negative Z is forward on highway)
    const dz = this.player.speed * dt;
    this.player.z -= dz;
    this.distance += dz;
    this.score += dz * SCORING_CONFIG.distancePointsPerMeter * 0.2;

    // Smooth lane X interpolation
    const targetX = LANE_X[this.player.lane];
    const handlingFactor = 9 + this.character.stats.handling * 0.9;
    const dx = targetX - this.player.x;
    this.player.x += dx * Math.min(1, dt * handlingFactor);
    this.player.leanAngle = Math.max(-0.45, Math.min(0.45, -dx * 0.14));

    // Jump physics
    if (this.player.isJumping) {
      this.player.y += this.player.vy * dt;
      this.player.vy -= 28 * dt;
      if (this.player.y <= 0) {
        this.player.y = 0;
        this.player.vy = 0;
        this.player.isJumping = false;
      }
    }

    // Slide timer
    if (this.player.isSliding) {
      this.player.slideTimer -= dt;
      if (this.player.slideTimer <= 0) {
        this.player.isSliding = false;
      }
    }

    // Kick state & hit frame window
    if (this.player.kickCooldownTimer > 0) {
      this.player.kickCooldownTimer = Math.max(
        0,
        this.player.kickCooldownTimer - dt
      );
    }
    if (this.player.isKicking) {
      this.player.kickTimer += dt;
      if (!this.player.kickHitApplied && this.player.kickTimer >= 0.06) {
        this.evaluateKickHit();
      }
      if (this.player.kickTimer >= this.player.kickDuration) {
        this.player.isKicking = false;
      }
    }

    // Hit / Invulnerability timers
    if (this.player.hitTimer > 0) {
      this.player.hitTimer = Math.max(0, this.player.hitTimer - dt);
    }
    if (this.player.invulnTimer > 0) {
      this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    }

    // Combo window
    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }

    // Update animation state priority
    if (this.player.hitTimer > 0) {
      this.player.animState = "hit";
    } else if (this.player.isKicking) {
      this.player.animState = "kick";
    } else if (this.player.isJumping) {
      this.player.animState = "jump";
    } else if (this.player.isSliding) {
      this.player.animState = "slide";
    } else {
      this.player.animState = "run";
    }

    this.updateTraffic(dt);
    this.updateRivals(dt);
    this.updateCollectibles();
    if (this.boss.active) {
      this.updateBoss(dt);
    }

    // Check Mission completion
    if (this.mode === "mission") {
      const progress = this.getMissionProgress();
      if (progress >= this.mission.targetValue) {
        this.endGame(true, `Mission Complete: ${this.mission.title}!`);
        return;
      }
    }

    this.lastHudSync += dt;
    if (this.lastHudSync >= 0.08) {
      this.lastHudSync = 0;
      this.callbacks.onHudSync?.();
    }
  }

  public getMissionProgress(): number {
    switch (this.mission.objectiveType) {
      case "kicks":
        return this.kicks;
      case "dodges":
        return this.dodges;
      case "combo":
        return this.maxCombo;
      case "survive_seconds":
        return Math.floor(this.elapsedTime);
      case "distance":
        return Math.floor(this.distance);
      case "boss_defeat":
        return this.boss.health <= 0 ? 1 : 0;
    }
  }

  private evaluateKickHit(): void {
    // 1. Check Boss hit first
    if (this.boss.active && this.boss.health > 0) {
      const dz = this.player.z - this.boss.z;
      const dx = Math.abs(this.player.x - this.boss.x);
      if (dz >= -1.5 && dz <= KICK_RANGE_Z + 1.5 && dx <= KICK_RANGE_X + 0.5) {
        this.player.kickHitApplied = true;
        this.applyBossHit();
        return;
      }
    }

    // 2. Check Rivals in range
    let hitRival: RivalEntity | null = null;
    let bestDist = Infinity;

    for (const r of this.rivals) {
      if (!r.active || r.kicked) continue;
      const dz = this.player.z - r.z; // positive when rival is ahead
      const dx = Math.abs(this.player.x - r.x);
      if (dz >= -1.2 && dz <= KICK_RANGE_Z && dx <= KICK_RANGE_X) {
        const dist = Math.hypot(dx, dz);
        if (dist < bestDist) {
          bestDist = dist;
          hitRival = r;
        }
      }
    }

    if (hitRival) {
      this.player.kickHitApplied = true;
      this.applyRivalKick(hitRival, bestDist < 2.8);
    }
  }

  private applyRivalKick(rival: RivalEntity, isPerfect: boolean): void {
    rival.kicked = true;
    rival.reactionTimer = 0;
    rival.reactionType =
      REACTION_TYPES[Math.floor(Math.random() * REACTION_TYPES.length)];

    const sideDir = rival.x >= this.player.x ? 1 : -1;
    rival.vx = sideDir * (11 + this.character.stats.kickPower * 0.8);
    rival.vy = 9 + this.character.stats.kickPower * 0.6;
    rival.vz = -18 - this.character.stats.kickPower * 1.2;
    rival.rotSpin = sideDir * 12;

    this.kicks += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = SCORING_CONFIG.comboWindowSeconds;

    const kickType: KickType = this.character.specialKickType;
    const points = calculateKickScore(kickType, this.combo, isPerfect);
    this.score += points;
    this.screenShake = 0.35;

    const callouts = this.character.kickCallouts;
    const callout =
      isPerfect
        ? `PERFECT! +${points}`
        : this.combo >= 3
          ? `${this.combo}x COMBO! ${callouts[this.combo % callouts.length]}`
          : `${callouts[this.kicks % callouts.length]} +${points}`;

    this.calloutText = callout;
    this.calloutId += 1;

    // Trigger meme audio ONLY on valid kick!
    let audioCat: AudioCategory = "normal_kick";
    if (isPerfect) {
      audioCat = "perfect_kick";
    } else if (this.combo >= 3) {
      audioCat = "combo_kick";
    } else if (kickType === "powerful") {
      audioCat = "powerful_kick";
    } else if (kickType === "double") {
      audioCat = "double_kick";
    }
    memeAudio.play(audioCat, callout);
    memeAudio.play("rival_knockback");
    if (this.combo >= 4) {
      memeAudio.play("crowd_reaction");
    }

    this.callbacks.onHudSync?.();
  }

  private applyBossHit(): void {
    const damage = 15 + this.character.stats.kickPower * 1.2;
    this.boss.health = Math.max(0, this.boss.health - damage);
    this.boss.hitFlashTimer = 0.35;
    this.boss.z -= 7; // Boss gets knocked forward slightly

    this.kicks += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = SCORING_CONFIG.comboWindowSeconds;

    const points = calculateKickScore("boss_hit", this.combo, false);
    this.score += points;
    this.screenShake = 0.5;
    this.calloutText = `BOSS SMASH! +${points}`;
    this.calloutId += 1;

    memeAudio.play("boss_kick", this.calloutText);

    if (this.boss.health <= 0) {
      this.score += SCORING_CONFIG.bossDefeat;
      this.endGame(true, `${BOSS_CHALLENGE_CONFIG.name} Defeated!`);
    } else {
      this.callbacks.onHudSync?.();
    }
  }

  private updateTraffic(dt: number): void {
    const playerZ = this.player.z;

    for (const item of this.traffic) {
      if (!item.active) continue;

      if (item.kind === "vehicle") {
        // Traffic moves forward (negative Z) at its own slower pace
        item.z -= item.speed * dt;
      }

      // Recycle behind camera
      if (item.z > playerZ + 18) {
        if (!item.dodged) {
          item.dodged = true;
          this.dodges += 1;
          this.score += SCORING_CONFIG.successfulDodge;
        }
        item.active = false;
        continue;
      }

      // Collision check
      if (this.player.invulnTimer <= 0) {
        const halfW = (item.width + 0.85) * 0.5;
        const halfL = (item.length + 1.1) * 0.5;
        const dx = Math.abs(this.player.x - item.x);
        const dz = Math.abs(this.player.z - item.z);

        const jumpClears =
          item.jumpable && this.player.y > item.height * 0.65;

        if (dx < halfW && dz < halfL && !jumpClears) {
          this.handlePlayerCollision(item);
        }
      }
    }

    // Remove inactive and spawn new rows ahead
    this.traffic = this.traffic.filter((t) => t.active);
    while (this.spawnZCursor > playerZ - 140) {
      this.spawnTrafficRow();
    }
  }

  private handlePlayerCollision(item: TrafficEntity): void {
    item.active = false;
    this.player.health = Math.max(0, this.player.health - 1);
    this.player.hitTimer = 0.45;
    this.player.invulnTimer = 1.35;
    this.combo = 0;
    this.screenShake = 0.6;
    this.calloutText = "ARRE BAAP RE!";
    this.calloutId += 1;

    memeAudio.play("collision", "ARRE BAAP RE!");

    if (this.player.health <= 0) {
      this.player.animState = "defeat";
      this.endGame(false, "Crashed on the Highway!");
    } else {
      this.callbacks.onHudSync?.();
    }
  }

  private updateRivals(dt: number): void {
    const playerZ = this.player.z;

    for (const r of this.rivals) {
      if (!r.active) continue;

      if (r.kicked) {
        r.reactionTimer += dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy -= 24 * dt;
        r.z += r.vz * dt;
        if (r.y < 0) {
          r.y = 0;
          r.vy = Math.abs(r.vy) * 0.4;
        }
        if (r.reactionTimer > 1.35) {
          r.active = false;
        }
      } else {
        // Rival moves forward slower than player so player catches up to kick
        r.z -= r.speed * dt;
        if (r.z > playerZ + 12) {
          r.active = false;
        }
      }
    }

    this.rivals = this.rivals.filter((r) => r.active);
    while (this.rivalSpawnCursor > playerZ - 120) {
      this.spawnRival();
    }
  }

  private updateCollectibles(): void {
    const playerZ = this.player.z;

    for (const c of this.collectibles) {
      if (!c.active) continue;
      if (c.z > playerZ + 12) {
        c.active = false;
        continue;
      }
      const dx = Math.abs(this.player.x - c.x);
      const dz = Math.abs(this.player.z - c.z);
      if (dx < 1.35 && dz < 1.5 && this.player.y < 2.2) {
        c.active = false;
        c.collected = true;
        this.score += SCORING_CONFIG.bonusCollection;
        memeAudio.play("coin");
      }
    }

    this.collectibles = this.collectibles.filter((c) => c.active);
    while (this.collectibleCursor > playerZ - 110) {
      this.spawnCollectibleRow();
    }
  }

  private updateBoss(dt: number): void {
    // Keep boss ahead of player
    const targetBossZ = this.player.z - 12.5;
    this.boss.z += (targetBossZ - this.boss.z) * Math.min(1, dt * 4);
    this.boss.hitFlashTimer = Math.max(0, this.boss.hitFlashTimer - dt);

    const targetBossX = LANE_X[this.boss.lane];
    this.boss.x += (targetBossX - this.boss.x) * Math.min(1, dt * 5);

    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0) {
      this.boss.attackTimer = BOSS_CHALLENGE_CONFIG.attackInterval;
      // Boss switches lane and drops a jumpable barricade
      const lanes: LaneIndex[] = [-1, 0, 1];
      const nextLane = lanes[Math.floor(Math.random() * lanes.length)];
      this.boss.lane = nextLane;
      this.boss.taunt =
        BOSS_CHALLENGE_CONFIG.taunts[
          Math.floor(Math.random() * BOSS_CHALLENGE_CONFIG.taunts.length)
        ];

      this.traffic.push({
        id: this.nextEntityId++,
        active: true,
        kind: "obstacle",
        obstacleType: "barricade",
        lane: nextLane,
        x: LANE_X[nextLane],
        y: 0,
        z: this.boss.z + 2,
        width: 2.0,
        height: 1.0,
        length: 0.7,
        speed: 0,
        color: "#facc15",
        dodged: false,
        jumpable: true,
      });
    }
  }

  private spawnTrafficRow(): void {
    const lanes: LaneIndex[] = [-1, 0, 1];
    // Fairness guarantee: never occupy all 3 lanes at the same Z slice!
    const count = Math.random() < 0.48 ? 2 : 1;
    const shuffled = [...lanes].sort(() => Math.random() - 0.5);
    const chosenLanes = shuffled.slice(0, count);

    for (const lane of chosenLanes) {
      const isObstacle = Math.random() < 0.34;
      if (isObstacle) {
        const obsPool = this.environment.obstacleTypes;
        const obsType = obsPool[Math.floor(Math.random() * obsPool.length)];
        const dims = OBSTACLE_DIMS[obsType];
        this.traffic.push({
          id: this.nextEntityId++,
          active: true,
          kind: "obstacle",
          obstacleType: obsType,
          lane,
          x: LANE_X[lane],
          y: 0,
          z: this.spawnZCursor,
          width: dims.w,
          height: dims.h,
          length: dims.l,
          speed: 0,
          color: dims.color,
          dodged: false,
          jumpable: dims.jumpable,
        });
      } else {
        const vehPool = this.environment.trafficTypes;
        const vehType = vehPool[Math.floor(Math.random() * vehPool.length)];
        const dims = VEHICLE_DIMS[vehType];
        const color =
          dims.colors[Math.floor(Math.random() * dims.colors.length)];
        this.traffic.push({
          id: this.nextEntityId++,
          active: true,
          kind: "vehicle",
          vehicleType: vehType,
          lane,
          x: LANE_X[lane],
          y: 0,
          z: this.spawnZCursor,
          width: dims.w,
          height: dims.h,
          length: dims.l,
          speed: dims.speed,
          color,
          dodged: false,
          jumpable: false,
        });
      }
    }

    const gap = Math.max(17, 25 - Math.min(6, this.elapsedTime * 0.08));
    this.spawnZCursor -= gap;
  }

  private spawnRival(): void {
    const lanes: LaneIndex[] = [-1, 0, 1];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    // Ensure Rahul Ji appears frequently as a rival, plus other characters
    const rivalPool: CharacterId[] =
      this.character.id === "rahul"
        ? ["modi", "kejri", "yogi", "lalu"]
        : ["rahul", "rahul", "kejri", "yogi", "mamata"];
    const charId = rivalPool[Math.floor(Math.random() * rivalPool.length)];
    const cfg = getCharacterById(charId);

    this.rivals.push({
      id: this.nextEntityId++,
      active: true,
      characterId: charId,
      name: cfg.shortName,
      lane,
      x: LANE_X[lane],
      y: 0,
      z: this.rivalSpawnCursor,
      speed: 9 + Math.random() * 3,
      kicked: false,
      reactionType: "fly_back",
      reactionTimer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rotSpin: 0,
      isBoss: false,
    });

    this.rivalSpawnCursor -= 18 + Math.random() * 10;
  }

  private spawnCollectibleRow(): void {
    const lanes: LaneIndex[] = [-1, 0, 1];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    for (let i = 0; i < 3; i++) {
      this.collectibles.push({
        id: this.nextEntityId++,
        active: true,
        kind: i === 1 ? "ladoo" : "coin",
        lane,
        x: LANE_X[lane],
        y: 0.9,
        z: this.collectibleCursor - i * 2.4,
        collected: false,
      });
    }
    this.collectibleCursor -= 24;
  }

  private endGame(won: boolean, reason: string): void {
    if (this.finished) return;
    this.finished = true;
    const finalScore = Math.floor(this.score);
    const coinsEarned = calculateCoinsEarned(
      finalScore,
      this.kicks,
      won ? 60 : 0
    );
    const xpEarned = Math.floor(finalScore * 0.15) + this.kicks * 10;

    this.callbacks.onFinish?.({
      mode: this.mode,
      score: finalScore,
      distance: Math.floor(this.distance),
      kicks: this.kicks,
      maxCombo: this.maxCombo,
      dodges: this.dodges,
      coinsEarned,
      xpEarned,
      won,
      reason,
      missionCompleted:
        this.mode === "mission" && won ? this.mission.id : undefined,
      bossDefeated: this.mode === "boss" && won,
    });
  }
}
