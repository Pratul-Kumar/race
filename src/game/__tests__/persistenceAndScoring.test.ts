import { describe, expect, it } from "vitest";
import {
  calculateCoinsEarned,
  calculateKickScore,
  getComboMultiplier,
} from "@/game/scoring/scoringEngine";
import {
  createDefaultSaveData,
  CURRENT_SAVE_VERSION,
  validateSaveData,
} from "@/lib/persistence";

describe("Scoring Engine & Persistence Validation", () => {
  it("calculates combo multipliers and kick scores accurately", () => {
    expect(getComboMultiplier(1)).toBe(1);
    expect(getComboMultiplier(3)).toBe(1.5);
    expect(getComboMultiplier(100)).toBe(5);

    expect(calculateKickScore("normal", 1, false)).toBe(100);
    expect(calculateKickScore("normal", 1, true)).toBe(200);
    expect(calculateKickScore("powerful", 3, false)).toBe(225);
    expect(calculateCoinsEarned(1000, 5, 60)).toBe(130);
  });

  it("safely handles malformed or corrupted LocalStorage data", () => {
    const defaults = createDefaultSaveData();
    expect(validateSaveData(null)).toEqual(defaults);
    expect(validateSaveData("corrupted_json")).toEqual(defaults);
    expect(validateSaveData([])).toEqual(defaults);

    const partial = validateSaveData({
      version: 1,
      coins: -50,
      bestScores: { endless: 1250, challenge40: "invalid" },
      unlockedCharacters: ["modi", "non_existent_char"],
      audioSettings: { masterVolume: 99, muted: "yes" },
      qualityLevel: "ultra_fake",
    });

    expect(partial.version).toBe(CURRENT_SAVE_VERSION);
    expect(partial.coins).toBe(defaults.coins);
    expect(partial.bestScores.endless).toBe(1250);
    expect(partial.bestScores.challenge40).toBe(0);
    expect(partial.unlockedCharacters).toContain("modi");
    expect(partial.unlockedCharacters).not.toContain("non_existent_char");
    expect(partial.audioSettings.masterVolume).toBe(1);
    expect(partial.audioSettings.muted).toBe(false);
    expect(partial.qualityLevel).toBe(defaults.qualityLevel);
  });
});
