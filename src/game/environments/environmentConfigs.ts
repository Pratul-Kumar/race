import type { EnvironmentConfig, EnvironmentId } from "@/types/game";

export const ENVIRONMENTS: EnvironmentConfig[] = [
  {
    id: "mumbai",
    name: "Highway Attack",
    subtitle: "Desi 4-Lane Express Corridor",
    description:
      "High-speed 4-lane Indian highway corridor with golden-hour sunset skies, trucks, autos, police nakas, and political rivals.",
    difficulty: "Medium",
    unlockCost: 0,
    skyTopColor: "#ff7e5f",
    skyBottomColor: "#feb47b",
    fogColor: "#fdba74",
    roadColor: "#27272a",
    laneMarkingColor: "#ffffff",
    shoulderColor: "#52525b",
    groundColor: "#15803d",
    ambientLightColor: "#fff7ed",
    sunColor: "#fde68a",
    trafficTypes: ["auto", "car", "truck", "dj_truck", "police", "vip", "motorcycle"],
    obstacleTypes: ["police_naka", "barricade", "cone", "stall", "pothole"],
    cameraOffsetZ: 7.5,
    cameraOffsetY: 4.2,
    propTheme: "mumbai",
  },
];

export function getEnvironmentById(id: EnvironmentId): EnvironmentConfig {
  return ENVIRONMENTS.find((e) => e.id === id) ?? ENVIRONMENTS[0];
}
