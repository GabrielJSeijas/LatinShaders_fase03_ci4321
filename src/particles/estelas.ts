// Familia Estelas: humito blanco y estrellitas detras de la bala
import { vec3 } from 'gl-matrix';
import { cameraEye } from '../render/camera';
import { isTurretDestroyed } from '../render/explosion';
import { muzzleTransform } from '../render/turret';
import { state } from '../state';
import { easeInCubic, easeOutCubic } from '../util/easing';
import { addSystem } from './administrador';
import type { ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const SPACING = 0.65;      // una bolita de humo cada tantas unidades recorridas
const STAR_EVERY = 4;      // una estrellita cada tantas bolitas
const NEAR_CAMERA = 2.5;   // en primera persona no se pone humo pegado a la camara

let puffs: ParticleSystem;
let stars: ParticleSystem;

let wasFlying = false;
let lastResetCount = 0;
let pending = 0;  // distancia recorrida que todavia no tiene humo (acumulador)
let count = 0;

const last = vec3.create(); // donde estaba la bala en el cuadro anterior
const point = vec3.create();
const muzzle = { pos: vec3.create(), dir: vec3.create() };

export function setupEstelas(textures: ParticleTextures): void {
  puffs = addSystem({
    texture: textures.circle, maxParticles: 60, blend: 'alpha',
    rate: 0, burst: 1, life: [0.35, 0.6], speed: [0, 0.25],
    direction: [0, 1, 0], coneDeg: 180, gravity: -0.3, drag: 1,
    sizeStart: 0.12, sizeEnd: 0.3,
    colorStart: [0.8, 0.8, 0.8, 0.3], colorEnd: [0.85, 0.85, 0.9, 0],
    area: [0.03, 0.03, 0.03],
    sizeEase: easeOutCubic, alphaEase: easeInCubic,
  });
  stars = addSystem({
    texture: textures.star, maxParticles: 20, blend: 'alpha',
    rate: 0, burst: 1, life: [0.5, 0.8], speed: [0.3, 0.9],
    direction: [0, 1, 0], coneDeg: 180, gravity: 1, drag: 1,
    sizeStart: 0.22, sizeEnd: 0.05,
    colorStart: [1, 0.95, 0.35, 1], colorEnd: [1, 0.75, 0.1, 0],
    area: [0.05, 0.05, 0.05],
    alphaEase: easeInCubic,
  });
}

// Pone humo (y a veces una estrella) en un punto del camino
function dropAt(pos: vec3): void {
  if (state.cameraMode === 2 && vec3.distance(pos, cameraEye()) < NEAR_CAMERA) return;
  vec3.copy(puffs.position, pos);
  puffs.burst();
  count++;
  if (count % STAR_EVERY === 0) {
    vec3.copy(stars.position, pos);
    stars.burst();
  }
}

// Mira la bala y deja el rastro
export function updateEstelas(): void {
  // Al reiniciar la bala salta de sitio, ahi no va rastro
  if (state.resetCount !== lastResetCount) {
    lastResetCount = state.resetCount;
    wasFlying = false;
  }

  const flying = state.projectile.flying;

  // Recien disparada: el rastro empieza en la punta del canon
  if (flying && !wasFlying) {
    muzzleTransform(muzzle);
    vec3.copy(last, muzzle.pos);
    pending = 0;
  }

  // Tambien se hace en el cuadro en que se detiene, para llegar hasta el impacto
  if ((flying || wasFlying) && !isTurretDestroyed()) {
    const pos = state.projectile.pos;
    const length = vec3.distance(last, pos);
    // Se reparte por distancia: salen las mismas a cualquier FPS y sin huecos
    let along = SPACING - pending;
    while (along <= length) {
      vec3.lerp(point, last, pos, along / length);
      dropAt(point);
      along += SPACING;
    }
    pending = (pending + length) % SPACING;
    vec3.copy(last, pos);
  }

  wasFlying = flying;
}
