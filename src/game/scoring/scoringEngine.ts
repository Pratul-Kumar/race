import type { KickType } from "@/types/game";

export const SCORING_CONFIG = {
  normalKick: 100,
  perfectKick: 200,
  counterKick: 300,
  powerfulKick: 150,
  doubleKick: 180,
  spinKick: 160,
  finisherKick: 250,
  successfulDodge: 50,
  bonusCollection: 50,
  bossHit: 150,
  bossDefeat: 500,
  distancePointsPerMeter: 2,
  comboWindowSeconds: 3.5,
  maxComboMultiplier: 5,
  coinsPer100Score: 5,
} as const;

export function getComboMultiplier(combo: number): number {
  if (combo <= 1) return 1;
  return Math.min(
    SCORING_CONFIG.maxComboMultiplier,
    1 + (combo - 1) * 0.25
  );
}

export function calculateKickScore(
  kickType: KickType,
  combo: number,
  isPerfectTiming: boolean
): number {
  let base: number = SCORING_CONFIG.normalKick;
  if (kickType === "counter") {
    base = SCORING_CONFIG.counterKick;
  } else if (isPerfectTiming) {
    base = SCORING_CONFIG.perfectKick;
  } else {
    switch (kickType) {
      case "powerful":
        base = SCORING_CONFIG.powerfulKick;
        break;
      case "double":
        base = SCORING_CONFIG.doubleKick;
        break;
      case "spin":
        base = SCORING_CONFIG.spinKick;
        break;
      case "finisher":
        base = SCORING_CONFIG.finisherKick;
        break;
      case "boss_hit":
        base = SCORING_CONFIG.bossHit;
        break;
      default:
        base = SCORING_CONFIG.normalKick;
    }
  }
  return Math.round(base * getComboMultiplier(combo));
}

export function calculateCoinsEarned(
  score: number,
  kicks: number,
  wonBonus = 0
): number {
  return Math.max(
    10,
    Math.floor((score / 100) * SCORING_CONFIG.coinsPer100Score) +
      kicks * 4 +
      wonBonus
  );
}
