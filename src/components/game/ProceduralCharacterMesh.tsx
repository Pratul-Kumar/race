"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { SafeGLBModel } from "@/components/game/GLBModel";
import { getCharacterModelEntry } from "@/game/assets/modelRegistry";
import type { AnimationState, CharacterConfig } from "@/types/game";

interface ProceduralCharacterMeshProps {
  character: CharacterConfig;
  animState?: AnimationState;
  leanAngle?: number;
  isBoss?: boolean;
  scale?: number;
  spinOnIdle?: boolean;
  shieldActive?: boolean;
  turboActive?: boolean;
}

export function ProceduralCharacterMesh({
  character,
  animState = "idle",
  leanAngle = 0,
  isBoss = false,
  scale = 1,
  spinOnIdle = false,
  shieldActive = false,
  turboActive = false,
}: ProceduralCharacterMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const handlebarRef = useRef<THREE.Group>(null);
  const wheelFrontRef = useRef<THREE.Mesh>(null);
  const wheelRearRef = useRef<THREE.Mesh>(null);
  const puff1Ref = useRef<THREE.Mesh>(null);
  const puff2Ref = useRef<THREE.Mesh>(null);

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

    // Smooth lean into lane switches
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, leanAngle, dt * 12);

    // Leaning handlebars on motorcycle / scooter
    if (handlebarRef.current) {
      handlebarRef.current.rotation.y = THREE.MathUtils.lerp(
        handlebarRef.current.rotation.y,
        leanAngle * 0.65,
        dt * 14
      );
    }

    // Spin wheels
    if (wheelFrontRef.current) wheelFrontRef.current.rotation.x -= dt * 18;
    if (wheelRearRef.current) wheelRearRef.current.rotation.x -= dt * 18;

    // Dust-puff animation during Chai Turbo
    if (turboActive && puff1Ref.current && puff2Ref.current) {
      const p1 = (t * 6) % 1;
      const p2 = (t * 6 + 0.5) % 1;
      puff1Ref.current.position.set(-0.25, 0.25 + p1 * 0.4, 1.1 + p1 * 1.8);
      puff1Ref.current.scale.setScalar(1 - p1 * 0.7);
      puff2Ref.current.position.set(0.25, 0.25 + p2 * 0.4, 1.1 + p2 * 1.8);
      puff2Ref.current.scale.setScalar(1 - p2 * 0.7);
    }

    let targetBodyY = isMoto ? 0.52 : isVehicle ? 0.6 : 0;
    let targetBodyRotX = 0;
    let targetBodyRotZ = 0;
    let targetLArmX = 0;
    let targetRArmX = 0;
    let targetLLegX = 0;
    let targetRLegX = 0;
    let targetRLegZ = 0;

    switch (animState) {
      case "run": {
        if (isMoto || isVehicle) {
          targetBodyY += Math.sin(t * 18) * 0.03;
          targetLArmX = -0.68;
          targetRArmX = -0.68;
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
        // Exaggerated high & wide side-kick clearly visible from behind!
        targetBodyRotX = -0.18;
        targetBodyRotZ = 0.28;
        targetLArmX = 0.9;
        targetRArmX = -1.4;
        targetLLegX = 0.2;
        targetRLegX = -0.95;
        targetRLegZ = -1.38;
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

    const lerpRate = Math.min(1, dt * (animState === "kick" ? 24 : 16));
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
    body.rotation.z = THREE.MathUtils.lerp(
      body.rotation.z,
      targetBodyRotZ,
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
  const modelEntry = getCharacterModelEntry(character.id);

  return (
    <group ref={rootRef} scale={[finalScale, finalScale, finalScale]}>
      {/* Shield Bubble */}
      {shieldActive && (
        <mesh position={[0, 1.15, 0]}>
          <sphereGeometry args={[1.35, 20, 20]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.4}
            transparent
            opacity={0.28}
          />
        </mesh>
      )}

      {/* Kick Impact Swoosh Arc */}
      {animState === "kick" && (
        <mesh position={[0.65, 1.0, -0.35]} rotation={[0.4, 0.3, -0.6]}>
          <torusGeometry args={[0.72, 0.075, 8, 18, Math.PI * 0.75]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#f97316"
            emissiveIntensity={1}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Chai Turbo Dust-Puff Trail */}
      {turboActive && (
        <group>
          <mesh ref={puff1Ref} position={[-0.25, 0.3, 1.2]}>
            <sphereGeometry args={[0.32, 10, 10]} />
            <meshStandardMaterial color="#fde68a" transparent opacity={0.75} />
          </mesh>
          <mesh ref={puff2Ref} position={[0.25, 0.3, 1.6]}>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial color="#f97316" transparent opacity={0.7} />
          </mesh>
        </group>
      )}

      {(() => {
        const proceduralFallback = (
          <>
      {/* SMOOTH ROUNDED SCOOTER / MOTORCYCLE MESH */}
      {isMoto && (
        <group position={[0, 0, 0]}>
          {/* Rounded Capsule Chassis */}
          <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.24, 1.15, 8, 14]} />
            <meshStandardMaterial
              color={app.vehicleColor ?? "#ea580c"}
              roughness={0.3}
              metalness={0.45}
            />
          </mesh>
          {/* Rounded Fuel Tank / Seat */}
          <mesh position={[0, 0.78, -0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.22, 0.45, 8, 14]} />
            <meshStandardMaterial
              color={app.vehicleAccent ?? "#facc15"}
              roughness={0.25}
              metalness={0.55}
            />
          </mesh>
          {/* Leaning Handlebars + Headlight */}
          <group ref={handlebarRef} position={[0, 0.96, -0.58]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.04, 0.76, 6, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.08, -0.14]}>
              <sphereGeometry args={[0.14, 12, 12]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fde047"
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
          {/* Front & Rear Rounded Tires */}
          <mesh
            ref={wheelFrontRef}
            position={[0, 0.34, -0.68]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.34, 0.34, 0.22, 18]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
          <mesh
            ref={wheelRearRef}
            position={[0, 0.34, 0.65]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.34, 0.34, 0.24, 18]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* SMOOTH ROUNDED CARTOON JEEP / HATCHBACK MESH */}
      {isVehicle && (
        <group position={[0, 0, 0]}>
          {/* Rounded Body */}
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.68, 1.35, 10, 16]} />
            <meshStandardMaterial
              color={app.vehicleColor ?? "#2563eb"}
              roughness={0.35}
              metalness={0.35}
            />
          </mesh>
          {/* Rounded Fender Trim */}
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.88, 0.92, 0.28, 16]} />
            <meshStandardMaterial
              color={app.vehicleAccent ?? "#e2e8f0"}
              roughness={0.4}
            />
          </mesh>
          {/* Curved Windshield */}
          <mesh position={[0, 1.06, -0.45]} rotation={[0.22, 0, 0]}>
            <cylinderGeometry args={[0.64, 0.68, 0.36, 14, 1, false, -0.8, 1.6]} />
            <meshStandardMaterial
              color="#bae6fd"
              roughness={0.1}
              metalness={0.2}
              transparent
              opacity={0.78}
            />
          </mesh>
          {/* Rounded Headlights */}
          <mesh position={[-0.45, 0.64, -1.05]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0.45, 0.64, -1.05]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fde047"
              emissiveIntensity={0.85}
            />
          </mesh>
          {/* 4 Wheels */}
          <mesh
            ref={wheelFrontRef}
            position={[-0.82, 0.32, -0.68]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.82, 0.32, -0.68]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh
            ref={wheelRearRef}
            position={[-0.82, 0.32, 0.68]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.82, 0.32, 0.68]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      )}

      {/* SMOOTH ROUNDED ARTICULATED CHARACTER BODY */}
      <group ref={bodyRef}>
        {/* Rounded Torso / Kurta */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.3, 0.42, 10, 16]} />
          <meshStandardMaterial color={app.primaryColor} roughness={0.55} />
        </mesh>

        {/* Rounded Waistcoat / Jacket */}
        <mesh position={[0, 1.08, 0.01]} castShadow>
          <cylinderGeometry args={[0.32, 0.34, 0.56, 16]} />
          <meshStandardMaterial color={app.secondaryColor} roughness={0.5} />
        </mesh>

        {/* Muffler accessory */}
        {app.hasMuffler && (
          <mesh position={[0, 1.42, 0]}>
            <torusGeometry args={[0.24, 0.085, 10, 20]} />
            <meshStandardMaterial color="#991b1b" roughness={0.8} />
          </mesh>
        )}

        {/* HEAD GROUP */}
        <group ref={headRef} position={[0, 1.72, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.32, 20, 20]} />
            <meshStandardMaterial color={app.skinTone} roughness={0.5} />
          </mesh>

          {/* Smooth Hair */}
          <mesh position={[0, 0.14, 0.02]}>
            <sphereGeometry
              args={[0.325, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]}
            />
            <meshStandardMaterial color={app.hairColor} roughness={0.65} />
          </mesh>

          {/* Turban */}
          {app.hasTurban && (
            <mesh position={[0, 0.24, 0]}>
              <torusGeometry args={[0.26, 0.125, 12, 22]} />
              <meshStandardMaterial color="#dc2626" roughness={0.55} />
            </mesh>
          )}

          {/* Rounded Beard */}
          {app.hasBeard && (
            <mesh position={[0, -0.14, -0.17]}>
              <sphereGeometry args={[0.21, 14, 12]} />
              <meshStandardMaterial
                color={app.beardColor ?? app.hairColor}
                roughness={0.75}
              />
            </mesh>
          )}

          {/* Cartoon Eyes */}
          <mesh position={[-0.1, 0.04, -0.28]}>
            <sphereGeometry args={[0.046, 10, 10]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.1, 0.04, -0.28]}>
            <sphereGeometry args={[0.046, 10, 10]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>

          {/* Rounded Glasses / Sunglasses */}
          {(app.hasGlasses || app.hasSunglasses) && (
            <group position={[0, 0.04, -0.31]}>
              <mesh position={[-0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.03, 14]} />
                <meshStandardMaterial
                  color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 0.03, 14]} />
                <meshStandardMaterial
                  color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.012, 0.08, 4, 8]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
            </group>
          )}

          {/* Boss Crown */}
          {isBoss && (
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[0.21, 0.28, 6]} />
              <meshStandardMaterial
                color="#facc15"
                emissive="#eab308"
                emissiveIntensity={0.45}
              />
            </mesh>
          )}
        </group>

        {/* LEFT ARTICULATED ARM (Capsule) */}
        <group ref={leftArmRef} position={[-0.42, 1.32, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.38, 8, 12]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color={app.skinTone} />
          </mesh>
        </group>

        {/* RIGHT ARTICULATED ARM (Capsule) */}
        <group ref={rightArmRef} position={[0.42, 1.32, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.38, 8, 12]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color={app.skinTone} />
          </mesh>
        </group>

        {/* LEFT ARTICULATED LEG (Capsule) */}
        <group ref={leftLegRef} position={[-0.17, 0.65, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.38, 8, 12]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.58, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.11, 0.14, 8, 10]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* RIGHT ARTICULATED LEG (Kick Leg!) */}
        <group ref={rightLegRef} position={[0.17, 0.65, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.38, 8, 12]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.58, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.11, 0.16, 8, 10]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      </group>
          </>
        );

        return modelEntry ? (
          <SafeGLBModel
            url={modelEntry.localPath}
            targetHeight={modelEntry.targetHeight}
            animState={animState}
            fallback={proceduralFallback}
          />
        ) : (
          proceduralFallback
        );
      })()}
    </group>
  );
}
