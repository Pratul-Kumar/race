"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { AnimationState, CharacterConfig } from "@/types/game";

interface ProceduralCharacterMeshProps {
  character: CharacterConfig;
  animState?: AnimationState;
  leanAngle?: number;
  isBoss?: boolean;
  scale?: number;
  spinOnIdle?: boolean;
}

export function ProceduralCharacterMesh({
  character,
  animState = "idle",
  leanAngle = 0,
  isBoss = false,
  scale = 1,
  spinOnIdle = false,
}: ProceduralCharacterMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const wheelFrontRef = useRef<THREE.Mesh>(null);
  const wheelRearRef = useRef<THREE.Mesh>(null);

  const app = character.appearance;
  const isMoto = character.movementClass === "motorcycle" && !isBoss;
  const isVehicle = character.movementClass === "vehicle" && !isBoss;

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();
    const root = rootRef.current;
    const body = bodyRef.current;
    const head = headRef.current;
    const lArm = leftArmRef.current;
    const rArm = rightArmRef.current;
    const lLeg = leftLegRef.current;
    const rLeg = rightLegRef.current;

    if (!root || !body || !head || !lArm || !rArm || !lLeg || !rLeg) return;

    if (spinOnIdle) {
      root.rotation.y += dt * 0.65;
    }

    // Smooth lean
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, leanAngle, dt * 12);

    // Spin wheels for motorcycle / vehicle
    if (wheelFrontRef.current) {
      wheelFrontRef.current.rotation.x -= dt * 16;
    }
    if (wheelRearRef.current) {
      wheelRearRef.current.rotation.x -= dt * 16;
    }

    // Default resets
    let targetBodyY = isMoto ? 0.55 : isVehicle ? 0.65 : 0;
    let targetBodyRotX = 0;
    let targetLArmX = 0;
    let targetRArmX = 0;
    let targetLLegX = 0;
    let targetRLegX = 0;
    let targetRLegZ = 0;

    switch (animState) {
      case "run": {
        if (isMoto || isVehicle) {
          targetBodyY += Math.sin(t * 18) * 0.03;
          targetLArmX = -0.7;
          targetRArmX = -0.7;
        } else {
          const swing = Math.sin(t * 14);
          targetBodyY = Math.abs(Math.cos(t * 14)) * 0.12;
          targetBodyRotX = 0.12;
          targetLArmX = swing * 0.95;
          targetRArmX = -swing * 0.95;
          targetLLegX = -swing * 1.05;
          targetRLegX = swing * 1.05;
        }
        break;
      }
      case "jump": {
        targetBodyRotX = -0.15;
        targetLArmX = -2.2;
        targetRArmX = -2.2;
        targetLLegX = 0.55;
        targetRLegX = -0.35;
        break;
      }
      case "slide": {
        targetBodyY = isMoto || isVehicle ? targetBodyY - 0.1 : -0.35;
        targetBodyRotX = -0.55;
        targetLArmX = 0.6;
        targetRArmX = 0.6;
        targetLLegX = -1.1;
        targetRLegX = -1.1;
        break;
      }
      case "kick": {
        if (isMoto || isVehicle) {
          // Stylized side-kick / ram
          targetBodyRotX = 0.25;
          targetRArmX = -1.4;
          targetRLegX = -1.2;
          targetRLegZ = -0.85;
        } else {
          // Exaggerated flying front-kick!
          targetBodyRotX = -0.25;
          targetLArmX = 0.8;
          targetRArmX = -1.2;
          targetLLegX = 0.25;
          targetRLegX = -1.75; // High kick forward!
        }
        break;
      }
      case "hit":
      case "fall": {
        targetBodyRotX = -0.6;
        targetLArmX = -1.5;
        targetRArmX = -1.5;
        break;
      }
      case "victory": {
        targetBodyY += Math.abs(Math.sin(t * 7)) * 0.25;
        targetLArmX = -2.6;
        targetRArmX = -2.6;
        break;
      }
      case "defeat": {
        targetBodyY -= 0.25;
        targetBodyRotX = 0.45;
        targetLArmX = 0.3;
        targetRArmX = 0.3;
        break;
      }
      case "idle":
      default: {
        targetBodyY += Math.sin(t * 3) * 0.04;
        targetLArmX = Math.sin(t * 2) * 0.08;
        targetRArmX = -Math.sin(t * 2) * 0.08;
        break;
      }
    }

    const lerpRate = Math.min(1, dt * 16);
    body.position.y = THREE.MathUtils.lerp(
      body.position.y,
      targetBodyY,
      lerpRate
    );
    body.rotation.x = THREE.MathUtils.lerp(
      body.rotation.x,
      targetBodyRotX,
      lerpRate
    );
    lArm.rotation.x = THREE.MathUtils.lerp(
      lArm.rotation.x,
      targetLArmX,
      lerpRate
    );
    rArm.rotation.x = THREE.MathUtils.lerp(
      rArm.rotation.x,
      targetRArmX,
      lerpRate
    );
    lLeg.rotation.x = THREE.MathUtils.lerp(
      lLeg.rotation.x,
      targetLLegX,
      lerpRate
    );
    rLeg.rotation.x = THREE.MathUtils.lerp(
      rLeg.rotation.x,
      targetRLegX,
      lerpRate
    );
    rLeg.rotation.z = THREE.MathUtils.lerp(
      rLeg.rotation.z,
      targetRLegZ,
      lerpRate
    );
    head.rotation.y = Math.sin(t * 2.5) * 0.06;
  });

  const finalScale = isBoss ? scale * 1.35 : scale;

  return (
    <group ref={rootRef} scale={[finalScale, finalScale, finalScale]}>
      {/* MOTORCYCLE MESH */}
      {isMoto && (
        <group position={[0, 0, 0]}>
          {/* Chassis */}
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 1.55]} />
            <meshStandardMaterial
              color={app.vehicleColor ?? "#ea580c"}
              roughness={0.35}
              metalness={0.5}
            />
          </mesh>
          {/* Fuel tank */}
          <mesh position={[0, 0.82, -0.2]} castShadow>
            <boxGeometry args={[0.46, 0.28, 0.55]} />
            <meshStandardMaterial
              color={app.vehicleAccent ?? "#facc15"}
              roughness={0.3}
              metalness={0.6}
            />
          </mesh>
          {/* Handlebars */}
          <mesh position={[0, 1.02, -0.58]}>
            <boxGeometry args={[0.85, 0.07, 0.08]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
          {/* Headlight */}
          <mesh position={[0, 0.86, -0.78]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fef08a"
              emissiveIntensity={0.8}
            />
          </mesh>
          {/* Front & Rear Wheels */}
          <mesh
            ref={wheelFrontRef}
            position={[0, 0.34, -0.68]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.34, 0.34, 0.2, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
          <mesh
            ref={wheelRearRef}
            position={[0, 0.34, 0.65]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.34, 0.34, 0.22, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* CARTOON VEHICLE MESH */}
      {isVehicle && (
        <group position={[0, 0, 0]}>
          {/* Main car body */}
          <mesh position={[0, 0.62, 0]} castShadow>
            <boxGeometry args={[1.55, 0.62, 2.35]} />
            <meshStandardMaterial
              color={app.vehicleColor ?? "#2563eb"}
              roughness={0.4}
              metalness={0.35}
            />
          </mesh>
          {/* Open-top cabin / windshield */}
          <mesh position={[0, 1.05, -0.45]}>
            <boxGeometry args={[1.32, 0.38, 0.12]} />
            <meshStandardMaterial
              color="#bae6fd"
              roughness={0.15}
              metalness={0.2}
              transparent
              opacity={0.75}
            />
          </mesh>
          {/* Headlights */}
          <mesh position={[-0.5, 0.64, -1.19]}>
            <boxGeometry args={[0.24, 0.18, 0.06]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh position={[0.5, 0.64, -1.19]}>
            <boxGeometry args={[0.24, 0.18, 0.06]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={0.8}
            />
          </mesh>
          {/* 4 Wheels */}
          <mesh
            ref={wheelFrontRef}
            position={[-0.8, 0.32, -0.72]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh
            position={[0.8, 0.32, -0.72]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh
            ref={wheelRearRef}
            position={[-0.8, 0.32, 0.72]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh
            position={[0.8, 0.32, 0.72]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      )}

      {/* ARTICULATED CHARACTER BODY */}
      <group ref={bodyRef}>
        {/* Torso / Kurta */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[0.66, 0.78, 0.38]} />
          <meshStandardMaterial color={app.primaryColor} roughness={0.6} />
        </mesh>

        {/* Waistcoat / Vest / Jacket */}
        <mesh position={[0, 1.06, 0.01]} castShadow>
          <boxGeometry args={[0.7, 0.68, 0.41]} />
          <meshStandardMaterial color={app.secondaryColor} roughness={0.55} />
        </mesh>

        {/* Muffler accessory */}
        {app.hasMuffler && (
          <mesh position={[0, 1.42, 0]}>
            <torusGeometry args={[0.24, 0.08, 8, 16]} />
            <meshStandardMaterial color="#991b1b" roughness={0.8} />
          </mesh>
        )}

        {/* HEAD GROUP */}
        <group ref={headRef} position={[0, 1.72, 0]}>
          {/* Head sphere/box cartoon */}
          <mesh castShadow>
            <sphereGeometry args={[0.31, 16, 16]} />
            <meshStandardMaterial color={app.skinTone} roughness={0.55} />
          </mesh>

          {/* Hair */}
          <mesh position={[0, 0.16, 0.02]}>
            <sphereGeometry
              args={[0.315, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]}
            />
            <meshStandardMaterial color={app.hairColor} roughness={0.7} />
          </mesh>

          {/* Turban if applicable */}
          {app.hasTurban && (
            <mesh position={[0, 0.24, 0]}>
              <torusGeometry args={[0.26, 0.12, 10, 18]} />
              <meshStandardMaterial color="#dc2626" roughness={0.6} />
            </mesh>
          )}

          {/* Beard */}
          {app.hasBeard && (
            <mesh position={[0, -0.14, -0.18]}>
              <sphereGeometry args={[0.21, 12, 10]} />
              <meshStandardMaterial
                color={app.beardColor ?? app.hairColor}
                roughness={0.8}
              />
            </mesh>
          )}

          {/* Eyes (facing -Z forward) */}
          <mesh position={[-0.1, 0.04, -0.27]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.1, 0.04, -0.27]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>

          {/* Glasses / Sunglasses */}
          {(app.hasGlasses || app.hasSunglasses) && (
            <group position={[0, 0.04, -0.3]}>
              <mesh position={[-0.11, 0, 0]}>
                <boxGeometry args={[0.14, 0.09, 0.03]} />
                <meshStandardMaterial
                  color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0.11, 0, 0]}>
                <boxGeometry args={[0.14, 0.09, 0.03]} />
                <meshStandardMaterial
                  color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.08, 0.02, 0.02]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
            </group>
          )}

          {/* Boss Crown */}
          {isBoss && (
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[0.2, 0.25, 5]} />
              <meshStandardMaterial
                color="#facc15"
                emissive="#eab308"
                emissiveIntensity={0.4}
              />
            </mesh>
          )}
        </group>

        {/* LEFT ARM */}
        <group ref={leftArmRef} position={[-0.44, 1.32, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.18, 0.56, 0.18]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.56, 0]}>
            <sphereGeometry args={[0.095, 8, 8]} />
            <meshStandardMaterial color={app.skinTone} />
          </mesh>
        </group>

        {/* RIGHT ARM */}
        <group ref={rightArmRef} position={[0.44, 1.32, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.18, 0.56, 0.18]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.56, 0]}>
            <sphereGeometry args={[0.095, 8, 8]} />
            <meshStandardMaterial color={app.skinTone} />
          </mesh>
        </group>

        {/* LEFT LEG */}
        <group ref={leftLegRef} position={[-0.18, 0.65, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.22, 0.62, 0.22]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.62, -0.05]}>
            <boxGeometry args={[0.24, 0.14, 0.34]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* RIGHT LEG (Kick Leg!) */}
        <group ref={rightLegRef} position={[0.18, 0.65, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.22, 0.62, 0.22]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.62, -0.05]}>
            <boxGeometry args={[0.24, 0.14, 0.34]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
