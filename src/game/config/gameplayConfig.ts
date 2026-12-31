export const GAMEPLAY_CONFIG = {
  speed: {
    kmhPerWorldUnit: 3.2,
    startKmh: 60,
    maxKmh: 100,
    rampSeconds: 120,
    turboBonusKmh: 15,
    accelSmoothness: 3.0,
  },
  jump: {
    runnerVelocity: 12.2,
    vehicleVelocity: 10.6,
    gravity: 34,
    fastFallVelocity: -16,
    landingSquashDuration: 0.16,
  },
  lane: {
    lerpSpeed: 10.5,
    maxLeanRad: 0.22,
    leanSensitivity: 0.08,
  },
  kick: {
    duration: 0.36,
    hitWindowStart: 0.06,
    rangeZ: 6.2,
    rangeX: 3.0,
    sameLaneToleranceX: 0.55,
  },
  rivalKnockback: {
    gravity: 28,
    bounceRestitution: 0.32,
    bounceFriction: 0.65,
    totalDuration: 1.45,
    fadeDuration: 0.45,
  },
} as const;
