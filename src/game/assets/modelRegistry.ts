import type { CharacterId, TrafficVehicleType } from "@/types/game";

export interface SketchfabModelEntry {
  key: string;
  localPath: string;
  sketchfabId: string;
  title: string;
  author: string;
  url: string;
  targetHeight: number;
}

export const SKETCHFAB_MODELS: SketchfabModelEntry[] = [
  {
    key: "modi",
    localPath: "/models/modi_run.fbx",
    sketchfabId: "255ceb8d811c46358d9026668d1985e7",
    title: "Narendra Damodardas Modi",
    author: "Krishna Parajuli",
    url: "https://sketchfab.com/3d-models/narendra-damodardas-modi-255ceb8d811c46358d9026668d1985e7",
    targetHeight: 2.1,
  },
  {
    key: "rahul",
    localPath: "/models/rahul.glb",
    sketchfabId: "6f663270cda64485a74707396323f200",
    title: "Rahul Gandhi",
    author: "Krishna Parajuli",
    url: "https://sketchfab.com/3d-models/rahul-gandhi-6f663270cda64485a74707396323f200",
    targetHeight: 2.1,
  },
  {
    key: "bike",
    localPath: "/models/bike.glb",
    sketchfabId: "f7312ec766bc4486b781bc49cf56431f",
    title: "Bike",
    author: "bingo_bongo",
    url: "https://sketchfab.com/3d-models/bike-f7312ec766bc4486b781bc49cf56431f",
    targetHeight: 1.4,
  },
  {
    key: "truck",
    localPath: "/models/truck.glb",
    sketchfabId: "8c7650b96d6846de8cc54391ab16cf20",
    title: "Indian Truck",
    author: "AFJAL ANSARI",
    url: "https://sketchfab.com/3d-models/indian-truck-8c7650b96d6846de8cc54391ab16cf20",
    targetHeight: 2.5,
  },
  {
    key: "auto",
    localPath: "/models/auto.glb",
    sketchfabId: "5775d012693741008acff9dad410e92d",
    title: "Autorikshaw - Indian Tuk Tuk",
    author: "bhagathartworks",
    url: "https://sketchfab.com/3d-models/autorikshaw-indian-tuk-tuk-5775d012693741008acff9dad410e92d",
    targetHeight: 1.7,
  },
  {
    key: "scorpio",
    localPath: "/models/scorpio.glb",
    sketchfabId: "4905188a9985423db9c9b67ec97a7c29",
    title: "Indian car scorpio",
    author: "Gouravsuthar",
    url: "https://sketchfab.com/3d-models/indian-car-scorpio-3d-model-for-free-4905188a9985423db9c9b67ec97a7c29",
    targetHeight: 1.6,
  },
  {
    key: "jeep",
    localPath: "/models/jeep.glb",
    sketchfabId: "d06f842f452242f18b1463fb7ba50fe4",
    title: "Indian Jeep Wrangler",
    author: "AtelierFilmz",
    url: "https://sketchfab.com/3d-models/indian-jeep-wrangler-with-interior-highpoly-d06f842f452242f18b1463fb7ba50fe4",
    targetHeight: 1.65,
  },
  {
    key: "fiat",
    localPath: "/models/fiat.glb",
    sketchfabId: "349db9124c614d6e8fc6f7d3e6704927",
    title: "Fiat - Premier President",
    author: "rajatnidaria",
    url: "https://sketchfab.com/3d-models/fiat-premier-president-1964-2001-349db9124c614d6e8fc6f7d3e6704927",
    targetHeight: 1.4,
  },
  {
    key: "scorpio_n",
    localPath: "/models/scorpio_n.glb",
    sketchfabId: "538b10f2860f44e694dc3e9d3e223bf8",
    title: "2022 Mahindra Scorpio-N",
    author: "BHP3D",
    url: "https://sketchfab.com/3d-models/2022-mahindra-scorpio-n-538b10f2860f44e694dc3e9d3e223bf8",
    targetHeight: 1.65,
  },
  {
    key: "market",
    localPath: "/models/indian_market.glb",
    sketchfabId: "f3e9198212bd4eedb7f443b5966c518d",
    title: "Indian Market",
    author: "saksham12x",
    url: "https://sketchfab.com/3d-models/glb-file-indian-market-for-hindi-kahaniya-f3e9198212bd4eedb7f443b5966c518d",
    targetHeight: 4.5,
  },
  {
    key: "highway_attack",
    localPath: "/models/highway_attack.glb",
    sketchfabId: "a94910cd11da467e8008c5cf2a24ae9b",
    title: "Highway Attack",
    author: "berkay.id",
    url: "https://sketchfab.com/3d-models/highway-attack-a94910cd11da467e8008c5cf2a24ae9b",
    targetHeight: 6.0,
  },
];

export function getCharacterModelEntry(
  id: CharacterId
): SketchfabModelEntry | undefined {
  if (id === "modi") return SKETCHFAB_MODELS.find((m) => m.key === "modi");
  if (id === "rahul") return SKETCHFAB_MODELS.find((m) => m.key === "rahul");
  if (id === "yogi" || id === "mamata") {
    return SKETCHFAB_MODELS.find((m) => m.key === "bike");
  }
  if (id === "kejri" || id === "lalu") {
    return SKETCHFAB_MODELS.find((m) => m.key === "jeep");
  }
  return undefined;
}

export function getVehicleModelEntry(
  type?: TrafficVehicleType
): SketchfabModelEntry | undefined {
  switch (type) {
    case "truck":
    case "dj_truck":
      return SKETCHFAB_MODELS.find((m) => m.key === "truck");
    case "auto":
      return SKETCHFAB_MODELS.find((m) => m.key === "auto");
    case "motorcycle":
      return SKETCHFAB_MODELS.find((m) => m.key === "bike");
    case "car":
      return SKETCHFAB_MODELS.find((m) => m.key === "fiat");
    case "police":
      return SKETCHFAB_MODELS.find((m) => m.key === "scorpio");
    case "vip":
      return SKETCHFAB_MODELS.find((m) => m.key === "scorpio_n");
    case "tractor":
      return SKETCHFAB_MODELS.find((m) => m.key === "jeep");
    default:
      return undefined;
  }
}
