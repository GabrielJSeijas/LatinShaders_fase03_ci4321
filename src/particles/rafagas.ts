// Estrellas al disparar y al acertar. Un poco de humo si cae sobre el tanque.
import { vec3 } from 'gl-matrix';
import { isTurretDestroyed } from '../render/explosion';
import { muzzleTransform } from '../render/turret';
import { state } from '../state';
import { easeInCubic } from '../util/easing';
import { addSystem } from './administrador';
import type { ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

let shotStars: ParticleSystem;
let stars: ParticleSystem;
let smoke: ParticleSystem;
let wasFlying = false;
let wasDestroyed = false;
const wasAlive: boolean[] = [];
const muzzle = { pos: vec3.create(), dir: vec3.create() };
const point = vec3.create();

function burstAt(system: ParticleSystem, pos: vec3): void {
  vec3.copy(system.position, pos);
  system.burst();
}

function shotEffect(): void {
  muzzleTransform(muzzle);
  const firstPerson = state.cameraMode === 2;
  shotStars.config.sizeStart = firstPerson ? 0.12 : 0.25;
  vec3.scaleAndAdd(point, muzzle.pos, muzzle.dir, firstPerson ? 2 : 0.2);
  vec3.copy(shotStars.direction, muzzle.dir);
  burstAt(shotStars, point);
}

export function setupRafagas(textures: ParticleTextures): void {
  shotStars = addSystem({
    texture: textures.star, maxParticles: 12, blend: 'alpha',
    rate: 0, burst: 3, life: [0.25, 0.4], speed: [1, 2],
    direction: [0, 0, -1], coneDeg: 25, gravity: 2, drag: 0,
    sizeStart: 0.25, sizeEnd: 0.08,
    colorStart: [1, 0.9, 0.2, 1], colorEnd: [1, 0.9, 0.2, 0],
    area: [0, 0, 0], alphaEase: easeInCubic,
  });
  stars = addSystem({
    texture: textures.star, maxParticles: 40, blend: 'alpha',
    rate: 0, burst: 8, life: [0.6, 1], speed: [1, 2.5],
    direction: [0, 1, 0], coneDeg: 110, gravity: 3, drag: 0,
    sizeStart: 0.3, sizeEnd: 0.12,
    colorStart: [1, 0.9, 0.2, 1], colorEnd: [1, 0.9, 0.2, 0],
    area: [0, 0, 0], alphaEase: easeInCubic,
  });
  smoke = addSystem({
    texture: textures.circle, maxParticles: 12, blend: 'alpha',
    rate: 0, burst: 6, life: [0.8, 1.3], speed: [0.3, 0.8],
    direction: [0, 1, 0], coneDeg: 35, gravity: -0.2, drag: 0,
    sizeStart: 0.4, sizeEnd: 0.8,
    colorStart: [0.5, 0.5, 0.5, 0.4], colorEnd: [0.5, 0.5, 0.5, 0],
    area: [0.3, 0.1, 0.3],
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const yaw = state.tank.yawDeg * Math.PI / 180;
    vec3.set(point, state.tank.x - 6 * Math.sin(yaw), 1.5, state.tank.z - 6 * Math.cos(yaw));
    burstAt(stars, point);
  });
}

// Mira el estado del juego y dispara los efectos. No cambia nada del juego
export function updateRafagas(): void {
  const flying = state.projectile.flying;
  const destroyed = isTurretDestroyed();
  let popped = false;

  // Un globo que estaba vivo y ya no, revento
  for (let i = 0; i < state.targets.length; i++) {
    const target = state.targets[i];
    if (wasAlive[i] && !target.alive) {
      burstAt(stars, target.pos);
      popped = true;
    }
    wasAlive[i] = target.alive;
  }

  // Disparo: la bala paso a volar. Si revento un globo pegado al canon en el mismo
  // cuadro, nunca se ve volando, por eso tambien cuenta
  const shot = !wasFlying && (flying || popped);
  if (shot && !destroyed) shotEffect();

  if (destroyed && !wasDestroyed) burstAt(smoke, state.projectile.pos);

  wasFlying = flying;
  wasDestroyed = destroyed;
}
