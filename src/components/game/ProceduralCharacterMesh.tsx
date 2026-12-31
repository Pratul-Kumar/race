"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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
  freezeKickAt?: number;
  kickSide?: "left" | "right";
  landingSquash?: number;
  opacity?: number;
  speed?: number;
}

function createKurtaTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle khadi weave
    ctx.strokeStyle = "rgba(0,0,0,0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 4) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }

    // Placket seam & decorative hem
    ctx.fillStyle = "rgba(0,0,0,0.07)";
    ctx.fillRect(122, 0, 12, 180);
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(0, 236, 256, 12);
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createJacketTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Rich Nehru jacket tweed grain
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(0, y, 256, 2);
    }
    for (let x = 0; x < 256; x += 6) {
      ctx.fillStyle = "rgba(0,0,0,0.035)";
      ctx.fillRect(x, 0, 2, 256);
    }

    // Front seam & pocket square
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillRect(126, 0, 4, 256);
    ctx.fillStyle = accentHex;
    ctx.fillRect(156, 66, 30, 10);
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(154, 76, 34, 26);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSmoothChuridarTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    // Smooth subtle cotton weave (no rings)
    ctx.fillStyle = "rgba(0,0,0,0.025)";
    for (let x = 0; x < 128; x += 6) {
      ctx.fillRect(x, 0, 1, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
  freezeKickAt,
  kickSide = "right",
  landingSquash = 0,
  opacity = 1,
  speed = 18.75,
}: ProceduralCharacterMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const upperBodyRef = useRef<THREE.Group>(null);
  const kurtaFrontRef = useRef<THREE.Mesh>(null);
  const kurtaBackRef = useRef<THREE.Mesh>(null);
  const neckHeadRef = useRef<THREE.Group>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);

  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const leftAnkleRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const rightAnkleRef = useRef<THREE.Group>(null);

  const puff1Ref = useRef<THREE.Mesh>(null);
  const puff2Ref = useRef<THREE.Mesh>(null);
  const kickProgressRef = useRef(0);
  const wasKickingRef = useRef(false);
  const stridePhaseRef = useRef(0);

  const app = character.appearance;

  const { kurtaTex, jacketTex, churidarTex } = useMemo(() => {
    if (typeof document === "undefined") {
      return { kurtaTex: null, jacketTex: null, churidarTex: null };
    }
    return {
      kurtaTex: createKurtaTexture(app.primaryColor, app.accentColor),
      jacketTex: createJacketTexture(app.secondaryColor, app.accentColor),
      churidarTex: createSmoothChuridarTexture(app.primaryColor),
    };
  }, [app.primaryColor, app.secondaryColor, app.accentColor]);

  const {
    kurtaTopGeo,
    kurtaFrontGeo,
    kurtaBackGeo,
    jacketGeo,
    collarGeo,
    headGeo,
    hairGeo,
    beardGeo,
    shoeGeo,
  } = useMemo(() => {
    // Upper Kurta (waist up to shoulders, open bottom)
    const kurtaTopPts = [
      new THREE.Vector2(0.205, 0.02),
      new THREE.Vector2(0.205, 0.06),
      new THREE.Vector2(0.245, 0.28),
      new THREE.Vector2(0.285, 0.46),
      new THREE.Vector2(0.18, 0.545),
      new THREE.Vector2(0.01, 0.555),
    ];
    const ktGeo = new THREE.LatheGeometry(kurtaTopPts, 24);

    // Joined Lower Kurta Flaps (open at bottom AND open at left/right sides!)
    const flapPts = [
      new THREE.Vector2(0.205, 0.04),
      new THREE.Vector2(0.23, -0.09),
      new THREE.Vector2(0.258, -0.24),
      new THREE.Vector2(0.272, -0.34),
    ];
    const kfGeo = new THREE.LatheGeometry(
      flapPts,
      16,
      Math.PI * 0.64,
      Math.PI * 0.72
    );
    const kbGeo = new THREE.LatheGeometry(
      flapPts,
      16,
      -Math.PI * 0.36,
      Math.PI * 0.72
    );

    // Nehru Jacket outer shell with wider shoulder rim
    const jacketPts = [
      new THREE.Vector2(0.215, 0.01),
      new THREE.Vector2(0.212, 0.09),
      new THREE.Vector2(0.262, 0.29),
      new THREE.Vector2(0.305, 0.465),
      new THREE.Vector2(0.2, 0.55),
      new THREE.Vector2(0.115, 0.558),
    ];
    const jGeo = new THREE.LatheGeometry(jacketPts, 24);

    // Mandarin Nehru Collar
    const collarPts = [
      new THREE.Vector2(0.115, 0.54),
      new THREE.Vector2(0.12, 0.615),
      new THREE.Vector2(0.105, 0.62),
      new THREE.Vector2(0.1, 0.54),
    ];
    const cGeo = new THREE.LatheGeometry(collarPts, 20);

    const headPts = [
      new THREE.Vector2(0.0, -0.16),
      new THREE.Vector2(0.095, -0.145),
      new THREE.Vector2(0.142, -0.06),
      new THREE.Vector2(0.158, 0.04),
      new THREE.Vector2(0.148, 0.13),
      new THREE.Vector2(0.085, 0.185),
      new THREE.Vector2(0.0, 0.195),
    ];
    const hGeo = new THREE.LatheGeometry(headPts, 24);

    const hairPts = [
      new THREE.Vector2(0.142, -0.03),
      new THREE.Vector2(0.158, 0.03),
      new THREE.Vector2(0.166, 0.095),
      new THREE.Vector2(0.158, 0.16),
      new THREE.Vector2(0.095, 0.208),
      new THREE.Vector2(0.0, 0.218),
    ];
    const hrGeo = new THREE.LatheGeometry(hairPts, 22);

    const beardPts = [
      new THREE.Vector2(0.0, -0.2),
      new THREE.Vector2(0.095, -0.165),
      new THREE.Vector2(0.145, -0.08),
      new THREE.Vector2(0.154, -0.015),
      new THREE.Vector2(0.0, -0.025),
    ];
    const bGeo = new THREE.LatheGeometry(
      beardPts,
      20,
      Math.PI * 0.55,
      Math.PI * 0.9
    );

    const shoePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.088, 0.0),
      new THREE.Vector2(0.095, 0.05),
      new THREE.Vector2(0.075, 0.095),
      new THREE.Vector2(0.0, 0.1),
    ];
    const sGeo = new THREE.LatheGeometry(shoePts, 16);

    return {
      kurtaTopGeo: ktGeo,
      kurtaFrontGeo: kfGeo,
      kurtaBackGeo: kbGeo,
      jacketGeo: jGeo,
      collarGeo: cGeo,
      headGeo: hGeo,
      hairGeo: hrGeo,
      beardGeo: bGeo,
      shoeGeo: sGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      kurtaTopGeo.dispose();
      kurtaFrontGeo.dispose();
      kurtaBackGeo.dispose();
      jacketGeo.dispose();
      collarGeo.dispose();
      headGeo.dispose();
      hairGeo.dispose();
      beardGeo.dispose();
      shoeGeo.dispose();
      kurtaTex?.dispose();
      jacketTex?.dispose();
      churidarTex?.dispose();
    };
  }, [
    kurtaTopGeo,
    kurtaFrontGeo,
    kurtaBackGeo,
    jacketGeo,
    collarGeo,
    headGeo,
    hairGeo,
    beardGeo,
    shoeGeo,
    kurtaTex,
    jacketTex,
    churidarTex,
  ]);

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();
    const root = rootRef.current;
    const pelvis = pelvisRef.current;
    const upper = upperBodyRef.current;
    const kurtaFront = kurtaFrontRef.current;
    const kurtaBack = kurtaBackRef.current;
    const neckHead = neckHeadRef.current;
    const lSh = leftShoulderRef.current;
    const lEl = leftElbowRef.current;
    const rSh = rightShoulderRef.current;
    const rEl = rightElbowRef.current;
    const lHip = leftHipRef.current;
    const lKnee = leftKneeRef.current;
    const lAnk = leftAnkleRef.current;
    const rHip = rightHipRef.current;
    const rKnee = rightKneeRef.current;
    const rAnk = rightAnkleRef.current;

    if (
      !root ||
      !pelvis ||
      !upper ||
      !kurtaFront ||
      !kurtaBack ||
      !neckHead ||
      !lSh ||
      !lEl ||
      !rSh ||
      !rEl ||
      !lHip ||
      !lKnee ||
      !lAnk ||
      !rHip ||
      !rKnee ||
      !rAnk
    ) {
      return;
    }

    if (spinOnIdle) {
      root.rotation.y += dt * 0.65;
    }

    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, leanAngle, dt * 12);

    if (turboActive) {
      const refs = [puff1Ref.current, puff2Ref.current];
      refs.forEach((puff, idx) => {
        if (!puff) return;
        const phase = (t * 4.5 + idx * 0.5) % 1;
        const side = idx === 0 ? -0.18 : 0.18;
        puff.position.set(side, 0.14 + phase * 0.28, 0.75 + phase * 1.45);
        puff.scale.set(0.65 + phase * 0.9, 0.38 + phase * 0.45, 0.65 + phase * 0.9);
        const mat = puff.material as THREE.MeshBasicMaterial | undefined;
        if (mat) {
          mat.opacity = Math.max(0, (1 - phase) * 0.34);
        }
      });
    }

    if (typeof freezeKickAt === "number") {
      kickProgressRef.current = freezeKickAt;
    } else if (animState === "kick") {
      if (!wasKickingRef.current) {
        kickProgressRef.current = 0;
        wasKickingRef.current = true;
      }
      kickProgressRef.current = Math.min(1, kickProgressRef.current + dt / 0.36);
    } else {
      wasKickingRef.current = false;
      kickProgressRef.current = 0;
    }

    let pelvisY = 0.98;
    let upperRotX = 0;
    let upperRotY = 0;
    let upperRotZ = 0;
    let skirtRotX = 0;
    let skirtRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;

    let lShX = 0;
    let lShZ = -0.16;
    let lElX = -0.22;
    let rShX = 0;
    let rShZ = 0.16;
    let rElX = -0.22;

    if (opacity < 1) {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          const mat = obj.material as THREE.MeshStandardMaterial;
          if (!mat.transparent) mat.transparent = true;
          mat.opacity = Math.max(0, opacity);
        }
      });
    }

    let lHipX = 0;
    let lHipZ = 0;
    let lKneeX = -0.06;
    let lAnkX = 0;
    let rHipX = 0;
    let rHipZ = 0;
    let rKneeX = -0.06;
    let rAnkX = 0;

    switch (animState) {
      case "run": {
        stridePhaseRef.current += dt * (Math.max(4, speed) * 0.62);
        const phase = stridePhaseRef.current;
        const swing = Math.sin(phase);
        const opp = -swing;
        const rSwing = Math.max(0, Math.cos(phase));
        const lSwing = Math.max(0, -Math.cos(phase));

        pelvisY = 0.98 + Math.abs(Math.cos(phase)) * 0.075;
        upperRotX = -0.14;
        upperRotY = swing * 0.14;
        headRotX = 0.08;

        // Kurta skirt sways naturally with stride
        skirtRotX = 0.12 + Math.abs(swing) * 0.1;
        skirtRotZ = swing * 0.08;

        // Arms swing opposite to legs; positive elbow X bends forearm forward (-Z)
        lShX = swing * 0.85;
        lElX = 1.05 + Math.max(0, swing) * 0.35;
        rShX = opp * 0.85;
        rElX = 1.05 + Math.max(0, opp) * 0.35;

        // Positive hip X = leg forward (-Z); negative knee X = shin bends behind thigh (+Z)
        lHipX = opp * 0.82;
        lKneeX = -0.14 - 0.95 * lSwing;
        lAnkX = opp > 0 ? 0.2 : -0.22;

        rHipX = swing * 0.82;
        rKneeX = -0.14 - 0.95 * rSwing;
        rAnkX = swing > 0 ? 0.2 : -0.22;
        break;
      }

      case "kick": {
        const p = kickProgressRef.current;
        const dir = kickSide === "left" ? -1 : 1;
        if (p < 0.22) {
          const k = p / 0.22;
          pelvisY = 0.96;
          upperRotX = 0.12 * k;
          upperRotY = -0.35 * dir * k;
          upperRotZ = -0.12 * dir * k;
          if (kickSide === "left") {
            lHipX = 0.65 * k;
            lKneeX = -1.25 * k;
            rShX = 0.75 * k;
            lShX = -0.65 * k;
          } else {
            rHipX = 0.65 * k;
            rKneeX = -1.25 * k;
            lShX = 0.75 * k;
            rShX = -0.65 * k;
          }
          lElX = 1.05;
          rElX = 1.05;
        } else if (p < 0.68) {
          // Snap kicking leg forward (-Z) and toward target's side
          pelvisY = 1.03;
          upperRotX = 0.22;
          upperRotY = 0.32 * dir;
          upperRotZ = 0.28 * dir;
          skirtRotX = 0.18;
          skirtRotZ = 0.2 * dir;
          headRotY = -0.25 * dir;
          if (kickSide === "left") {
            rShX = -0.95;
            rShZ = 0.45;
            rElX = 0.85;
            lShX = 1.15;
            lShZ = -0.45;
            lElX = 0.55;
            rHipX = -0.22;
            rKneeX = -0.18;
            lHipX = 1.05;
            lHipZ = -0.85;
            lKneeX = -0.06;
            lAnkX = 0.25;
          } else {
            lShX = -0.95;
            lShZ = -0.45;
            lElX = 0.85;
            rShX = 1.15;
            rShZ = 0.45;
            rElX = 0.55;
            lHipX = -0.22;
            lKneeX = -0.18;
            rHipX = 1.05;
            rHipZ = 0.85;
            rKneeX = -0.06;
            rAnkX = 0.25;
          }
        } else {
          const k = (p - 0.68) / 0.32;
          pelvisY = THREE.MathUtils.lerp(1.03, 0.98, k);
          upperRotX = THREE.MathUtils.lerp(0.22, -0.14, k);
          upperRotZ = THREE.MathUtils.lerp(0.28 * dir, 0, k);
          if (kickSide === "left") {
            lHipX = THREE.MathUtils.lerp(1.05, 0.1, k);
            lHipZ = THREE.MathUtils.lerp(-0.85, 0, k);
            lKneeX = THREE.MathUtils.lerp(-0.06, -0.35, k);
            rShX = THREE.MathUtils.lerp(-0.95, 0, k);
            lShX = THREE.MathUtils.lerp(1.15, 0, k);
          } else {
            rHipX = THREE.MathUtils.lerp(1.05, 0.1, k);
            rHipZ = THREE.MathUtils.lerp(0.85, 0, k);
            rKneeX = THREE.MathUtils.lerp(-0.06, -0.35, k);
            lShX = THREE.MathUtils.lerp(-0.95, 0, k);
            rShX = THREE.MathUtils.lerp(1.15, 0, k);
          }
        }
        break;
      }

      case "jump": {
        pelvisY = 1.02;
        upperRotX = -0.14;
        skirtRotX = 0.22;
        lShX = 2.05;
        lShZ = -0.32;
        lElX = 0.55;
        rShX = 2.05;
        rShZ = 0.32;
        rElX = 0.55;
        lHipX = 0.65;
        lKneeX = -1.05;
        rHipX = -0.25;
        rKneeX = -0.45;
        break;
      }

      case "slide": {
        pelvisY = 0.44;
        upperRotX = 0.58;
        skirtRotX = 0.32;
        headRotX = -0.42;
        lShX = -0.45;
        lShZ = -0.55;
        lElX = 0.7;
        rShX = -0.45;
        rShZ = 0.55;
        rElX = 0.7;
        lHipX = 1.18;
        lKneeX = -0.15;
        rHipX = 0.35;
        rKneeX = -1.35;
        break;
      }

      case "hit":
      case "fall": {
        upperRotX = 0.55;
        lShX = 1.4;
        lShZ = -0.5;
        rShX = 1.4;
        rShZ = 0.5;
        lKneeX = -0.5;
        rKneeX = -0.5;
        break;
      }

      case "victory": {
        pelvisY = 0.98 + Math.abs(Math.sin(t * 7)) * 0.18;
        lShX = 2.5;
        lShZ = -0.3;
        rShX = 2.5;
        rShZ = 0.3;
        break;
      }

      case "defeat": {
        pelvisY = 0.78;
        upperRotX = -0.45;
        lShX = -0.35;
        rShX = -0.35;
        lKneeX = -0.7;
        rKneeX = -0.7;
        break;
      }

      case "idle":
      default: {
        pelvisY = 0.98 + Math.sin(t * 2.6) * 0.015;
        upperRotX = -0.03;
        lElX = 0.24;
        rElX = 0.24;
        headRotY = Math.sin(t * 1.4) * 0.08;
        break;
      }
    }

    if (landingSquash > 0 && animState === "run") {
      pelvisY -= landingSquash * 0.14;
      lKneeX -= landingSquash * 0.55;
      rKneeX -= landingSquash * 0.55;
      upperRotX -= landingSquash * 0.15;
    }

    const rate =
      typeof freezeKickAt === "number"
        ? 1
        : Math.min(1, dt * (animState === "kick" ? 26 : 16));

    const frontFlapX = Math.max(0, lHipX, rHipX) * 0.65 + skirtRotX * 0.3;
    const backFlapX = Math.min(0, lHipX, rHipX) * 0.65 - skirtRotX * 0.3;

    pelvis.position.y = THREE.MathUtils.lerp(pelvis.position.y, pelvisY, rate);
    upper.rotation.x = THREE.MathUtils.lerp(upper.rotation.x, upperRotX, rate);
    upper.rotation.y = THREE.MathUtils.lerp(upper.rotation.y, upperRotY, rate);
    upper.rotation.z = THREE.MathUtils.lerp(upper.rotation.z, upperRotZ, rate);
    kurtaFront.rotation.x = THREE.MathUtils.lerp(kurtaFront.rotation.x, frontFlapX, rate);
    kurtaFront.rotation.z = THREE.MathUtils.lerp(kurtaFront.rotation.z, skirtRotZ, rate);
    kurtaBack.rotation.x = THREE.MathUtils.lerp(kurtaBack.rotation.x, backFlapX, rate);
    kurtaBack.rotation.z = THREE.MathUtils.lerp(kurtaBack.rotation.z, skirtRotZ, rate);
    neckHead.rotation.x = THREE.MathUtils.lerp(neckHead.rotation.x, headRotX, rate);
    neckHead.rotation.y = THREE.MathUtils.lerp(neckHead.rotation.y, headRotY, rate);

    lSh.rotation.x = THREE.MathUtils.lerp(lSh.rotation.x, lShX, rate);
    lSh.rotation.z = THREE.MathUtils.lerp(lSh.rotation.z, lShZ, rate);
    lEl.rotation.x = THREE.MathUtils.lerp(lEl.rotation.x, lElX, rate);
    rSh.rotation.x = THREE.MathUtils.lerp(rSh.rotation.x, rShX, rate);
    rSh.rotation.z = THREE.MathUtils.lerp(rSh.rotation.z, rShZ, rate);
    rEl.rotation.x = THREE.MathUtils.lerp(rEl.rotation.x, rElX, rate);

    lHip.rotation.x = THREE.MathUtils.lerp(lHip.rotation.x, lHipX, rate);
    lHip.rotation.z = THREE.MathUtils.lerp(lHip.rotation.z, lHipZ, rate);
    lKnee.rotation.x = THREE.MathUtils.lerp(lKnee.rotation.x, lKneeX, rate);
    lAnk.rotation.x = THREE.MathUtils.lerp(lAnk.rotation.x, lAnkX, rate);

    rHip.rotation.x = THREE.MathUtils.lerp(rHip.rotation.x, rHipX, rate);
    rHip.rotation.z = THREE.MathUtils.lerp(rHip.rotation.z, rHipZ, rate);
    rKnee.rotation.x = THREE.MathUtils.lerp(rKnee.rotation.x, rKneeX, rate);
    rAnk.rotation.x = THREE.MathUtils.lerp(rAnk.rotation.x, rAnkX, rate);
  });

  const finalScale = isBoss ? scale * 1.35 : scale * 1.12;

  const renderArm = (side: -1 | 1) => {
    const isLeft = side === -1;
    const shRef = isLeft ? leftShoulderRef : rightShoulderRef;
    const elRef = isLeft ? leftElbowRef : rightElbowRef;

    return (
      <group ref={shRef} position={[side * 0.285, 0.45, 0]}>
        {/* Shoulder tucked smoothly inside Nehru jacket armhole */}
        <mesh scale={[0.82, 0.88, 0.82]} castShadow>
          <sphereGeometry args={[0.088, 16, 14]} />
          <meshStandardMaterial
            color={app.primaryColor}
            map={kurtaTex}
            roughness={0.65}
          />
        </mesh>
        {/* Thicker Upper Arm */}
        <mesh position={[0, -0.14, 0]} castShadow>
          <cylinderGeometry args={[0.088, 0.072, 0.29, 16]} />
          <meshStandardMaterial
            color={app.primaryColor}
            map={kurtaTex}
            roughness={0.65}
          />
        </mesh>

        {/* Elbow Joint */}
        <group ref={elRef} position={[0, -0.28, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.072, 14, 14]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.65} />
          </mesh>
          {/* Thicker Forearm */}
          <mesh position={[0, -0.13, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.055, 0.27, 16]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.65} />
          </mesh>
          {/* Bigger Hand with Thumb */}
          <group position={[0, -0.27, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshStandardMaterial color={app.skinTone} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.062, -0.01]} scale={[0.8, 1.2, 0.6]} castShadow>
              <sphereGeometry args={[0.064, 14, 12]} />
              <meshStandardMaterial color={app.skinTone} roughness={0.55} />
            </mesh>
            <mesh
              position={[-side * 0.048, -0.04, -0.04]}
              rotation={[0.45, 0, -side * 0.55]}
              castShadow
            >
              <capsuleGeometry args={[0.021, 0.046, 6, 10]} />
              <meshStandardMaterial color={app.skinTone} roughness={0.55} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  const renderLeg = (side: -1 | 1) => {
    const isLeft = side === -1;
    const hipRef = isLeft ? leftHipRef : rightHipRef;
    const kneeRef = isLeft ? leftKneeRef : rightKneeRef;
    const ankRef = isLeft ? leftAnkleRef : rightAnkleRef;

    return (
      <group ref={hipRef} position={[side * 0.148, 0, 0]}>
        {/* Hip Joint */}
        <mesh castShadow>
          <sphereGeometry args={[0.128, 16, 14]} />
          <meshStandardMaterial color={app.primaryColor} roughness={0.7} />
        </mesh>
        {/* Thicker Smooth Thigh */}
        <mesh position={[0, -0.23, 0]} castShadow>
          <cylinderGeometry args={[0.132, 0.098, 0.47, 18]} />
          <meshStandardMaterial
            color={app.primaryColor}
            map={churidarTex}
            roughness={0.7}
          />
        </mesh>

        {/* Knee Joint */}
        <group ref={kneeRef} position={[0, -0.46, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.096, 16, 14]} />
            <meshStandardMaterial color={app.primaryColor} roughness={0.7} />
          </mesh>
          {/* Thicker Smooth Shin (No rings) */}
          <mesh position={[0, -0.21, 0]} castShadow>
            <cylinderGeometry args={[0.096, 0.072, 0.43, 18]} />
            <meshStandardMaterial
              color={app.primaryColor}
              map={churidarTex}
              roughness={0.7}
            />
          </mesh>

          {/* Ankle Joint & Bigger Sculpted Shoe */}
          <group ref={ankRef} position={[0, -0.42, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.07, 14, 12]} />
              <meshStandardMaterial color={app.primaryColor} roughness={0.7} />
            </mesh>
            <mesh
              geometry={shoeGeo}
              position={[0, -0.105, -0.06]}
              scale={[1.02, 1.12, 1.82]}
              castShadow
            >
              <meshStandardMaterial
                color={isLeft ? "#1e293b" : "#334155"}
                roughness={0.42}
                metalness={0.18}
              />
            </mesh>
            <mesh
              position={[0, -0.1, -0.06]}
              scale={[1.04, 0.22, 1.85]}
              castShadow
            >
              <cylinderGeometry args={[0.088, 0.09, 0.08, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.8} />
            </mesh>

            {/* Thin Fading Foot Trail during Kick (Active Kicking Foot) */}
            {animState === "kick" &&
              ((isLeft && kickSide === "left") ||
                (!isLeft && kickSide === "right")) && (
              <group position={[0, -0.03, 0.16]}>
                <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
                  <capsuleGeometry args={[0.028, 0.26, 6, 10]} />
                  <meshBasicMaterial color="#fde047" transparent opacity={0.55} />
                </mesh>
                <mesh position={[0, -0.04, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
                  <capsuleGeometry args={[0.02, 0.24, 6, 10]} />
                  <meshBasicMaterial color="#fb923c" transparent opacity={0.32} />
                </mesh>
                <mesh position={[0, -0.08, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
                  <capsuleGeometry args={[0.012, 0.2, 6, 10]} />
                  <meshBasicMaterial color="#f97316" transparent opacity={0.15} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef} scale={[finalScale, finalScale, finalScale]}>
      {/* Shield Bubble */}
      {shieldActive && (
        <mesh position={[0, 1.1, 0]}>
          <sphereGeometry args={[1.3, 20, 20]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.4}
            transparent
            opacity={0.26}
          />
        </mesh>
      )}

      {/* Soft Fading Dust-Puff Trail */}
      {turboActive && (
        <group>
          <mesh ref={puff1Ref} position={[-0.18, 0.14, 0.85]} scale={[0.8, 0.45, 0.8]}>
            <sphereGeometry args={[0.26, 10, 10]} />
            <meshBasicMaterial color="#fef3c7" transparent opacity={0.3} depthWrite={false} />
          </mesh>
          <mesh ref={puff2Ref} position={[0.18, 0.16, 1.25]} scale={[0.9, 0.48, 0.9]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshBasicMaterial color="#f5ebe0" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* PELVIS ROOT */}
      <group ref={pelvisRef} position={[0, 0.98, 0]}>
        {renderLeg(-1)}
        {renderLeg(1)}

        {/* UPPER BODY */}
        <group ref={upperBodyRef}>
          {/* Upper Kurta */}
          <mesh
            geometry={kurtaTopGeo}
            scale={[1.22, 1.0, 0.74]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={app.primaryColor}
              map={kurtaTex}
              roughness={0.68}
            />
          </mesh>

          {/* Joined Lower Kurta Flaps (open at sides & bottom, DoubleSide) */}
          <mesh
            ref={kurtaFrontRef}
            geometry={kurtaFrontGeo}
            scale={[1.22, 1.0, 0.78]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={app.primaryColor}
              map={kurtaTex}
              roughness={0.68}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh
            ref={kurtaBackRef}
            geometry={kurtaBackGeo}
            scale={[1.22, 1.0, 0.78]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={app.primaryColor}
              map={kurtaTex}
              roughness={0.68}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Nehru Jacket */}
          <mesh
            geometry={jacketGeo}
            scale={[1.22, 1.0, 0.75]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={app.secondaryColor}
              map={jacketTex}
              roughness={0.58}
            />
          </mesh>

          {/* Mandarin Nehru Collar */}
          <mesh geometry={collarGeo} scale={[1.08, 1.0, 0.96]} castShadow>
            <meshStandardMaterial
              color={app.secondaryColor}
              map={jacketTex}
              roughness={0.58}
            />
          </mesh>

          {/* 5 Nehru Jacket Buttons */}
          {[0.47, 0.38, 0.29, 0.2, 0.11].map((by, idx) => (
            <mesh
              key={idx}
              position={[0, by, -0.188]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.016, 0.016, 0.018, 12]} />
              <meshStandardMaterial
                color={app.accentColor}
                metalness={0.4}
                roughness={0.3}
              />
            </mesh>
          ))}

          {renderArm(-1)}
          {renderArm(1)}

          {/* NECK & HEAD GROUP */}
          <group ref={neckHeadRef} position={[0, 0.56, 0]}>
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.095, 0.17, 16]} />
              <meshStandardMaterial color={app.skinTone} roughness={0.55} />
            </mesh>

            <group position={[0, 0.26, 0]}>
              <mesh
                geometry={headGeo}
                scale={[0.92, 1.02, 0.95]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={app.skinTone} roughness={0.52} />
              </mesh>

              {/* Sculpted Ears */}
              <mesh
                position={[-0.145, 0.01, 0.01]}
                rotation={[0, 0, 0.18]}
                scale={[0.55, 1.15, 0.7]}
                castShadow
              >
                <sphereGeometry args={[0.036, 12, 12]} />
                <meshStandardMaterial color={app.skinTone} roughness={0.55} />
              </mesh>
              <mesh
                position={[0.145, 0.01, 0.01]}
                rotation={[0, 0, -0.18]}
                scale={[0.55, 1.15, 0.7]}
                castShadow
              >
                <sphereGeometry args={[0.036, 12, 12]} />
                <meshStandardMaterial color={app.skinTone} roughness={0.55} />
              </mesh>

              {/* Softer Layered Hair (Base Cap + Soft Top/Side Layers) */}
              <mesh geometry={hairGeo} scale={[0.94, 1.03, 0.97]} castShadow>
                <meshStandardMaterial color={app.hairColor} roughness={0.74} />
              </mesh>
              <mesh
                position={[0, 0.145, -0.03]}
                scale={[1.15, 0.52, 1.05]}
                castShadow
              >
                <sphereGeometry args={[0.115, 14, 12]} />
                <meshStandardMaterial color={app.hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[-0.11, 0.07, -0.02]} scale={[0.6, 0.9, 0.9]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial color={app.hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[0.11, 0.07, -0.02]} scale={[0.6, 0.9, 0.9]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial color={app.hairColor} roughness={0.75} />
              </mesh>

              {/* Softer Layered Beard + Mustache + Mouth */}
              {app.hasBeard && (
                <>
                  <mesh
                    geometry={beardGeo}
                    scale={[0.97, 1.02, 0.99]}
                    castShadow
                  >
                    <meshStandardMaterial
                      color={app.beardColor ?? app.hairColor}
                      roughness={0.8}
                    />
                  </mesh>
                  {/* Soft chin & cheek beard layers */}
                  <mesh position={[0, -0.115, -0.105]} scale={[1.0, 0.9, 0.8]}>
                    <sphereGeometry args={[0.088, 12, 10]} />
                    <meshStandardMaterial
                      color={app.beardColor ?? app.hairColor}
                      roughness={0.82}
                    />
                  </mesh>
                  <mesh
                    position={[0, -0.045, -0.145]}
                    rotation={[0, 0, Math.PI / 2]}
                    scale={[0.45, 1.0, 0.5]}
                  >
                    <capsuleGeometry args={[0.024, 0.075, 6, 10]} />
                    <meshStandardMaterial
                      color={app.beardColor ?? app.hairColor}
                      roughness={0.8}
                    />
                  </mesh>
                </>
              )}

              {/* Mouth */}
              <mesh
                position={[0, -0.072, -0.148]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <capsuleGeometry args={[0.009, 0.045, 4, 8]} />
                <meshStandardMaterial color="#7f1d1d" roughness={0.6} />
              </mesh>

              {/* Nose */}
              <mesh position={[0, 0.01, -0.155]} rotation={[-0.25, 0, 0]}>
                <coneGeometry args={[0.024, 0.065, 10]} />
                <meshStandardMaterial color={app.skinTone} roughness={0.55} />
              </mesh>

              {/* Eyes & Expressive Eyebrows */}
              <mesh position={[-0.052, 0.045, -0.135]}>
                <sphereGeometry args={[0.021, 10, 10]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0.052, 0.045, -0.135]}>
                <sphereGeometry args={[0.021, 10, 10]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh
                position={[-0.052, 0.082, -0.138]}
                rotation={[0, 0, Math.PI / 2 + 0.14]}
              >
                <capsuleGeometry args={[0.01, 0.04, 4, 8]} />
                <meshStandardMaterial color={app.hairColor} />
              </mesh>
              <mesh
                position={[0.052, 0.082, -0.138]}
                rotation={[0, 0, Math.PI / 2 - 0.14]}
              >
                <capsuleGeometry args={[0.01, 0.04, 4, 8]} />
                <meshStandardMaterial color={app.hairColor} />
              </mesh>

              {/* Glasses / Sunglasses */}
              {(app.hasGlasses || app.hasSunglasses) && (
                <group position={[0, 0.045, -0.158]}>
                  <mesh position={[-0.055, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.036, 0.036, 0.014, 14]} />
                    <meshStandardMaterial
                      color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                      metalness={0.75}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh position={[0.055, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.036, 0.036, 0.014, 14]} />
                    <meshStandardMaterial
                      color={app.hasSunglasses ? "#09090b" : "#94a3b8"}
                      metalness={0.75}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh position={[0, 0.006, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.006, 0.036, 4, 8]} />
                    <meshStandardMaterial color="#334155" />
                  </mesh>
                </group>
              )}

              {/* Boss Crown */}
              {isBoss && (
                <mesh position={[0, 0.24, 0]}>
                  <coneGeometry args={[0.11, 0.16, 6]} />
                  <meshStandardMaterial
                    color="#facc15"
                    emissive="#eab308"
                    emissiveIntensity={0.45}
                  />
                </mesh>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
