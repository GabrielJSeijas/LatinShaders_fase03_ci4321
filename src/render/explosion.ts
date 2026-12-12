// Aqui se detecta cuando la bala cae sobre el tanque. Las particulas estan en particles/rafagas.ts
import { state } from '../state';

const TRIGGER_PITCH_DEG = 85;

const TANK_TOP_Y = 1.35;
const TANK_HALF_X = 1.35;
const TANK_HALF_Z = 1.6;

let wasFlying = false;
let launchPitchDeg = 0;
let alreadyBlown = false;
let turretDestroyed = false;
let lastResetCount = -1;

// Dice si el tanque fue destruido
export function isTurretDestroyed(): boolean {
  return turretDestroyed;
}

// Revisa si la bala cayo sobre el tanque
export function updateExplosion(): void {
  if (state.resetCount !== lastResetCount) {
    lastResetCount = state.resetCount;
    turretDestroyed = false;
    alreadyBlown = false;
  }

  const flying = state.projectile.flying;

  if (flying && !wasFlying) {
    launchPitchDeg = state.pitchDeg;
    alreadyBlown = false;
  } else if (flying && launchPitchDeg >= TRIGGER_PITCH_DEG && !alreadyBlown) {
    const pos = state.projectile.pos;
    const bajando = state.projectile.vel[1] < 0;
    const yaw = state.tank.yawDeg * (Math.PI / 180);
    const dx = pos[0] - state.tank.x;
    const dz = pos[2] - state.tank.z;
    const localX = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const localZ = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    const sobreElTanque = Math.abs(localX) <= TANK_HALF_X && Math.abs(localZ) <= TANK_HALF_Z;
    if (bajando && sobreElTanque && pos[1] <= TANK_TOP_Y && !turretDestroyed) {
      alreadyBlown = true;
      turretDestroyed = true;
    }
  }
  wasFlying = flying;
}
