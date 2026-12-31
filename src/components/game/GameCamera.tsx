"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { GameSimulation } from "@/game/engine/GameSimulation";
import type { EnvironmentConfig } from "@/types/game";

interface GameCameraProps {
  simRef: React.MutableRefObject<GameSimulation | null>;
  environment: EnvironmentConfig;
}

const desiredPos = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

export function GameCamera({ simRef, environment }: GameCameraProps) {
  const { camera } = useThree();

  useFrame((_, dt) => {
    const sim = simRef.current;
    if (!sim) return;

    // Dramatic Side-Camera Cutaway Intro for Boss
    if (sim.bossIntroTimer > 0 && sim.boss.active) {
      desiredPos.set(sim.boss.x + 5.8, 2.7, sim.boss.z + 3.5);
      camera.position.lerp(desiredPos, Math.min(1, dt * 6));
      lookTarget.set(sim.boss.x, 1.8, sim.boss.z);
      camera.lookAt(lookTarget);
      return;
    }

    const p = sim.player;
    const shake = sim.screenShake;
    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 0.65 : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * shake * 0.45 : 0;

    const classHeightBonus =
      sim.character.movementClass === "vehicle" ? 0.6 : 0;
    const turboZ = sim.player.turboTimer > 0 ? 1.0 : 0;

    desiredPos.set(
      p.x * 0.55 + shakeX,
      environment.cameraOffsetY + classHeightBonus + p.y * 0.4 + shakeY,
      p.z + environment.cameraOffsetZ + turboZ
    );

    camera.position.lerp(desiredPos, Math.min(1, dt * 8.5));

    lookTarget.set(p.x * 0.45, 1.3 + p.y * 0.3, p.z - 10);
    camera.lookAt(lookTarget);
  });

  return null;
}
