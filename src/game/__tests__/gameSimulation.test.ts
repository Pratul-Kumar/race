import { beforeEach, describe, expect, it } from "vitest";
import { memeAudio } from "@/game/audio/MemeAudioEngine";
import { CHARACTER_ROSTER, getCharacterById } from "@/game/characters/characterRoster";
import { GameSimulation, LANE_X } from "@/game/engine/GameSimulation";
import { ENVIRONMENTS } from "@/game/environments/environmentConfigs";

describe("GameSimulation Core Gameplay", () => {
  beforeEach(() => {
    memeAudio.updateSettings({
      masterVolume: 0.8,
      sfxVolume: 0.9,
      musicVolume: 0.4,
      ambientVolume: 0.3,
      muted: true,
      musicEnabled: false,
      sfxEnabled: true,
    });
  });

  it("supports NaMo 56 Ji and RaGa Express parody characters", () => {
    const modi = getCharacterById("modi");
    const rahul = getCharacterById("rahul");

    expect(modi.name).toBe("NaMo 56 Ji");
    expect(rahul.name).toBe("RaGa Express");
    expect(modi.movementClass).toBe("runner");
    expect(rahul.movementClass).toBe("runner");
    expect(CHARACTER_ROSTER.length).toBe(2);
    expect(ENVIRONMENTS.length).toBe(1);
  });

  it("switches lanes smoothly and clamps within 4 lanes (0..3)", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    expect(sim.player.lane).toBe(1);

    sim.moveLeft();
    expect(sim.player.lane).toBe(0);
    sim.moveLeft();
    expect(sim.player.lane).toBe(0);

    sim.moveRight();
    sim.moveRight();
    sim.moveRight();
    expect(sim.player.lane).toBe(3);
    sim.moveRight();
    expect(sim.player.lane).toBe(3);

    for (let i = 0; i < 25; i++) sim.update(0.03);
    expect(sim.player.x).toBeCloseTo(LANE_X[3], 1);
  });

  it("enforces kick cooldown, range, and triggers meme audio only on valid hit", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    const events: string[] = [];
    const unsub = memeAudio.subscribe((ev) => events.push(ev.category));

    sim.rivals = [];
    const kickedEmpty = sim.triggerKick();
    expect(kickedEmpty).toBe(true);
    expect(sim.kicks).toBe(0);
    expect(events.length).toBe(0);

    expect(sim.triggerKick()).toBe(false);

    for (let i = 0; i < 25; i++) sim.update(0.03);

    sim.rivals = [
      {
        id: 999,
        active: true,
        characterId: "rahul",
        name: "Rahul Ji",
        lane: sim.player.lane,
        x: sim.player.x,
        y: 0,
        z: sim.player.z - 2.2,
        speed: 10,
        kicked: false,
        countered: false,
        isTelegraphing: false,
        telegraphTimer: 0,
        telegraphCooldown: 0,
        comicBubble: "",
        reactionType: "fly_back",
        reactionTimer: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpin: 0,
        isBoss: false,
        opacity: 1,
        hasBounced: false,
      },
    ];

    const kickedHit = sim.triggerKick();
    expect(kickedHit).toBe(true);
    expect(sim.kicks).toBe(1);
    expect(sim.combo).toBe(1);
    expect(sim.rivals[0].kicked).toBe(true);
    expect(sim.score).toBeGreaterThanOrEqual(100);
    expect(events.some((e) => e.includes("kick"))).toBe(true);

    unsub();
  });

  it("triggers COUNTER! +300 when kicking a telegraphing rival", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    sim.rivals = [
      {
        id: 1001,
        active: true,
        characterId: "kejri",
        name: "Kejri Ji",
        lane: sim.player.lane,
        x: sim.player.x,
        y: 0,
        z: sim.player.z - 2.5,
        speed: 10,
        kicked: false,
        countered: false,
        isTelegraphing: true,
        telegraphTimer: 0.5,
        telegraphCooldown: 0,
        comicBubble: "",
        reactionType: "fly_back",
        reactionTimer: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpin: 0,
        isBoss: false,
        opacity: 1,
        hasBounced: false,
      },
    ];

    const hit = sim.triggerKick();
    expect(hit).toBe(true);
    expect(sim.rivals[0].countered).toBe(true);
    expect(sim.rivals[0].comicBubble).toBe("@#!?");
    expect(sim.calloutText).toContain("COUNTER! +300");
    expect(sim.score).toBeGreaterThanOrEqual(300);
  });

  it("activates Shield and Chai Turbo pickups", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    sim.traffic = [];
    sim.collectibles = [
      {
        id: 2001,
        active: true,
        kind: "shield",
        lane: sim.player.lane,
        x: sim.player.x,
        y: 1.0,
        z: sim.player.z,
        collected: false,
      },
      {
        id: 2002,
        active: true,
        kind: "chai_turbo",
        lane: sim.player.lane,
        x: sim.player.x,
        y: 1.0,
        z: sim.player.z,
        collected: false,
      },
    ];

    sim.update(0.02);
    expect(sim.player.shieldActive).toBe(true);
    expect(sim.player.turboTimer).toBeGreaterThan(3.5);
  });

  it("detects traffic collisions, reduces health, and triggers game over", () => {
    let finishReason = "";
    let finishedWon = true;
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
      onFinish: (res) => {
        finishReason = res.reason;
        finishedWon = res.won;
      },
    });

    for (let hit = 0; hit < 3; hit++) {
      sim.player.invulnTimer = 0;
      sim.traffic = [
        {
          id: 500 + hit,
          active: true,
          kind: "vehicle",
          vehicleType: "car",
          lane: sim.player.lane,
          x: sim.player.x,
          y: 0,
          z: sim.player.z,
          width: 1.7,
          height: 1.35,
          length: 3.6,
          speed: 0,
          color: "#eab308",
          dodged: false,
          jumpable: false,
        },
      ];
      sim.update(0.02);
    }

    expect(sim.finished).toBe(true);
    expect(finishedWon).toBe(false);
    expect(finishReason).toContain("Crashed");
  });

  it("never spawns traffic blocking all 4 lanes at the same Z slice", () => {
    const sim = new GameSimulation("rahul", "delhi", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    const byZ = new Map<number, Set<number>>();
    for (const item of sim.traffic) {
      const zKey = Math.round(item.z);
      if (!byZ.has(zKey)) byZ.set(zKey, new Set());
      byZ.get(zKey)!.add(item.lane);
    }
    for (const lanes of byZ.values()) {
      expect(lanes.size).toBeLessThanOrEqual(3);
    }
  });

  it("completes 40-second challenge when timer reaches 0", () => {
    let won = false;
    const sim = new GameSimulation("modi", "mumbai", "challenge40", "m1_kick_5", {
      skipCountdown: true,
      onFinish: (res) => {
        won = res.won;
      },
    });
    sim.traffic = [];
    for (let i = 0; i < 900; i++) {
      sim.traffic = [];
      sim.rivals = [];
      sim.update(0.05);
      if (sim.finished) break;
    }
    expect(sim.finished).toBe(true);
    expect(won).toBe(true);
    expect(sim.timeRemaining).toBe(0);
  });

  it("completes Mission Mode when target kicks are reached", () => {
    let completedId: string | undefined;
    const sim = new GameSimulation("modi", "mumbai", "mission", "m1_kick_5", {
      skipCountdown: true,
      onFinish: (res) => {
        completedId = res.missionCompleted;
      },
    });
    sim.traffic = [];
    for (let k = 0; k < 5; k++) {
      sim.player.kickCooldownTimer = 0;
      sim.player.isKicking = false;
      sim.rivals = [
        {
          id: 800 + k,
          active: true,
          characterId: "rahul",
          name: "Rahul Ji",
          lane: sim.player.lane,
          x: sim.player.x,
          y: 0,
          z: sim.player.z - 2,
          speed: 10,
          kicked: false,
          countered: false,
          isTelegraphing: false,
          telegraphTimer: 0,
          telegraphCooldown: 0,
          comicBubble: "",
          reactionType: "spin",
          reactionTimer: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          rotSpin: 0,
          isBoss: false,
          opacity: 1,
          hasBounced: false,
        },
      ];
      sim.triggerKick();
      sim.update(0.03);
    }

    expect(sim.finished).toBe(true);
    expect(completedId).toBe("m1_kick_5");
  });

  it("reduces boss health on kick and finishes when boss is defeated", () => {
    let bossDefeated = false;
    const sim = new GameSimulation("modi", "election", "boss", "m1_kick_5", {
      skipCountdown: true,
      onFinish: (res) => {
        bossDefeated = Boolean(res.bossDefeated);
      },
    });
    sim.traffic = [];
    expect(sim.boss.active).toBe(true);

    for (let i = 0; i < 6; i++) {
      sim.player.kickCooldownTimer = 0;
      sim.player.isKicking = false;
      sim.boss.x = sim.player.x;
      sim.boss.z = sim.player.z - 3;
      sim.triggerKick();
      if (sim.finished) break;
    }

    expect(sim.finished).toBe(true);
    expect(bossDefeated).toBe(true);
    expect(sim.boss.health).toBe(0);
  });

  it("kicks left with left leg/knockback when target is on the left, and right when on the right", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    sim.traffic = [];

    // 1. Target NPC on the LEFT
    sim.rivals = [
      {
        id: 3001,
        active: true,
        characterId: "rahul",
        name: "RaGa",
        lane: 0,
        x: sim.player.x - 1.8,
        y: 0,
        z: sim.player.z - 2.5,
        speed: 10,
        kicked: false,
        countered: false,
        isTelegraphing: false,
        telegraphTimer: 0,
        telegraphCooldown: 0,
        comicBubble: "",
        reactionType: "fly_back",
        reactionTimer: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpin: 0,
        isBoss: false,
        opacity: 1,
        hasBounced: false,
      },
    ];

    expect(sim.triggerKick()).toBe(true);
    expect(sim.player.kickSide).toBe("left");
    expect(sim.rivals[0].kicked).toBe(true);
    expect(sim.rivals[0].vx).toBeLessThan(0);
    expect(sim.rivals[0].rotSpin).toBeLessThan(0);

    // Step through arc: should bounce once and then fade out
    let sawBounce = false;
    let sawFade = false;
    for (let i = 0; i < 30; i++) {
      sim.update(0.05);
      const r = sim.rivals.find((x) => x.id === 3001);
      if (r) {
        if (r.hasBounced) sawBounce = true;
        if (r.opacity < 1) sawFade = true;
      }
    }
    expect(sawBounce).toBe(true);
    expect(sawFade).toBe(true);

    // 2. Target NPC on the RIGHT
    sim.player.kickCooldownTimer = 0;
    sim.player.isKicking = false;
    sim.rivals = [
      {
        id: 3002,
        active: true,
        characterId: "rahul",
        name: "RaGa",
        lane: 2,
        x: sim.player.x + 1.8,
        y: 0,
        z: sim.player.z - 2.5,
        speed: 10,
        kicked: false,
        countered: false,
        isTelegraphing: false,
        telegraphTimer: 0,
        telegraphCooldown: 0,
        comicBubble: "",
        reactionType: "fly_back",
        reactionTimer: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpin: 0,
        isBoss: false,
        opacity: 1,
        hasBounced: false,
      },
    ];

    expect(sim.triggerKick()).toBe(true);
    expect(sim.player.kickSide).toBe("right");
    expect(sim.rivals[0].kicked).toBe(true);
    expect(sim.rivals[0].vx).toBeGreaterThan(0);
    expect(sim.rivals[0].rotSpin).toBeGreaterThan(0);
  });

  it("starts near 60 km/h, ramps gradually, and caps at 100 km/h", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    const startKmh = sim.player.speed * 3.2;
    expect(startKmh).toBeGreaterThanOrEqual(58);
    expect(startKmh).toBeLessThanOrEqual(62);

    // Ramp for 150 seconds with turbo active -> must still cap at 100 km/h
    sim.player.turboTimer = 5;
    for (let i = 0; i < 3000; i++) {
      sim.traffic = [];
      sim.rivals = [];
      sim.update(0.05);
    }
    const maxKmh = sim.player.speed * 3.2;
    expect(maxKmh).toBeGreaterThan(95);
    expect(maxKmh).toBeLessThanOrEqual(100.1);
  });

  it("produces weighty jump with soft landing squash and slight lane lean", () => {
    const sim = new GameSimulation("modi", "mumbai", "endless", "m1_kick_5", {
      skipCountdown: true,
    });
    sim.traffic = [];
    sim.moveRight();
    sim.update(0.03);
    expect(Math.abs(sim.player.leanAngle)).toBeGreaterThan(0);
    expect(Math.abs(sim.player.leanAngle)).toBeLessThanOrEqual(0.22);

    sim.jump();
    expect(sim.player.isJumping).toBe(true);
    for (let i = 0; i < 30; i++) {
      sim.update(0.03);
      if (!sim.player.isJumping) break;
    }
    expect(sim.player.isJumping).toBe(false);
    expect(sim.player.landingTimer).toBeGreaterThan(0);
  });
});

