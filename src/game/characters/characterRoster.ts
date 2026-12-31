import type { CharacterConfig, CharacterId } from "@/types/game";

export const CHARACTER_ROSTER: CharacterConfig[] = [
  {
    id: "modi",
    name: "NaMo 56 Ji",
    shortName: "NaMo Ji",
    tagline: "Mitron! Highway Pe Swachhata Abhiyan!",
    satireDisclaimer: "Fictional cartoon satire caricature",
    movementClass: "runner",
    specialAbilityName: "56-Inch Mega Kick",
    specialAbilityDesc: "Massive knockback force with extra combo points.",
    specialKickType: "powerful",
    unlockCost: 0,
    soundProfile: "heroic",
    stats: {
      speed: 8,
      acceleration: 8,
      handling: 8,
      kickPower: 10,
      kickCooldown: 0.45,
      stability: 9,
    },
    appearance: {
      skinTone: "#e0a97d",
      primaryColor: "#ffffff",
      secondaryColor: "#ff7722",
      accentColor: "#facc15",
      hairColor: "#f1f5f9",
      hasBeard: true,
      beardColor: "#f1f5f9",
      hasGlasses: true,
    },
    kickCallouts: [
      "MITRON!",
      "WAH NAMO JI WAH!",
      "SWACHH HIGHWAY!",
      "56-INCH KICK!",
      "MASTERSTROKE!",
    ],
  },
  {
    id: "rahul",
    name: "RaGa Express",
    shortName: "RaGa Ji",
    tagline: "Mohabbat Ki Dukaan On The Fast Lane!",
    satireDisclaimer: "Fictional cartoon satire caricature",
    movementClass: "runner",
    specialAbilityName: "Bharat Jodo Spin Kick",
    specialAbilityDesc: "Lightning-fast spin kick with shortest cooldown.",
    specialKickType: "spin",
    unlockCost: 0,
    soundProfile: "energetic",
    stats: {
      speed: 9,
      acceleration: 9,
      handling: 9,
      kickPower: 7,
      kickCooldown: 0.36,
      stability: 7,
    },
    appearance: {
      skinTone: "#e2ad84",
      primaryColor: "#f8fafc",
      secondaryColor: "#2563eb",
      accentColor: "#22c55e",
      hairColor: "#1e293b",
      hasBeard: true,
      beardColor: "#334155",
      hasGlasses: false,
    },
    kickCallouts: [
      "KHATAM!",
      "TATA BYE BYE!",
      "MOHABBAT KICK!",
      "MAZA AAYA!",
      "JODO EXPRESS!",
    ],
  },
];

export function getCharacterById(id: CharacterId): CharacterConfig {
  return CHARACTER_ROSTER.find((c) => c.id === id) ?? CHARACTER_ROSTER[0];
}
