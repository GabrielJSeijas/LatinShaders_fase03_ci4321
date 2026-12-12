// Familia Rafagas: disparo, globo reventado y explosion del tanque
import { vec3 } from 'gl-matrix';
import { BALLOON_COLORS, TANK_COLORS } from '../constants';
import { isTurretDestroyed } from '../render/explosion';
import { muzzleTransform } from '../render/turret';
import { state } from '../state';
import { easeInCubic, easeOutBounce, easeOutCubic } from '../util/easing';
import type { RGBA } from '../vendor/ff/ff';
import { addSystem } from './administrador';
import type { Particle, ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const TEST_DISTANCE = 6;
const TEST_HEIGHT = 1.5;
const FLOOR = 0.08;
const SMOKE_SECONDS = 1.5;

const CONFETTI_COLORS: readonly RGBA[] = [
  [1, 0.2, 0.2, 1],
  [0.2, 0.5, 1, 1],
  [1, 0.9, 0.1, 1],
  [0.2, 0.9, 0.3, 1],
  [1, 0.4, 0.8, 1],
];

let flash: ParticleSystem;
let sparks: ParticleSystem;
let confetti: ParticleSystem;
let stars: ParticleSystem;
let pieces: ParticleSystem;
let embers: ParticleSystem;
let smoke: ParticleSystem;

// Lo que habia en el cuadro anterior, para notar los cambios
let wasFlying = false;
let wasDestroyed = false;
const wasAlive: boolean[] = [];
let smokeTime = 0;

// Una paleta de un solo color para los pedazos de cada globo y del tanque
const BALLOON_PIECES = BALLOON_COLORS.map((color) => [color]);
const TANK_PIECES = TANK_COLORS.map((color) => [color]);

const muzzle = { pos: vec3.create(), dir: vec3.create() };
const point = vec3.create();

// Los papelitos rebotan poquito y se quedan en el suelo (usa el gancho onUpdate)
function stayOnFloor(p: Particle): void {
  if (p.pos[1] < FLOOR && p.vel[1] < 0) {
    p.pos[1] = FLOOR;
    p.vel[1] *= -0.3;
    p.vel[0] *= 0.6;
    p.vel[2] *= 0.6;
  }
}

// Mueve el sistema a un punto y lanza su rafaga
function burstAt(system: ParticleSystem, pos: vec3, count?: number): void {
  vec3.copy(system.position, pos);
  system.burst(count);
}

// Destello: una sola particula que crece y se apaga rapido
function flashAt(pos: vec3, sizeStart: number, sizeEnd: number): void {
  flash.config.sizeStart = sizeStart;
  flash.config.sizeEnd = sizeEnd;
  burstAt(flash, pos);
}

// Fogonazo y chispas en la punta del canon
function shotEffect(): void {
  muzzleTransform(muzzle);
  // En primera persona la camara esta en la punta: va mas adelante y mas pequeno
  const firstPerson = state.cameraMode === 2;
  vec3.scaleAndAdd(point, muzzle.pos, muzzle.dir, firstPerson ? 2 : 0.2);

  flashAt(point, firstPerson ? 0.2 : 0.7, firstPerson ? 0.5 : 1.6);

  sparks.config.sizeStart = firstPerson ? 0.07 : 0.34;
  vec3.copy(sparks.direction, muzzle.dir); // salen hacia donde apunta el canon
  burstAt(sparks, point);
}

// Confeti, estrellitas, pedazos del globo y brasas
function popEffect(pos: vec3, balloon: number): void {
  pieces.config.palette = BALLOON_PIECES[balloon % BALLOON_PIECES.length];
  flashAt(pos, 1, 2.6);
  burstAt(confetti, pos);
  burstAt(stars, pos);
  burstAt(pieces, pos);
  burstAt(embers, pos);
}

// El tanque explota: muchas brasas y humo que sigue saliendo un rato
function tankEffect(pos: vec3): void {
  pieces.config.palette = TANK_PIECES[state.colorIndex];
  flashAt(pos, 2, 4.5);
  burstAt(embers, pos, 90);
  burstAt(pieces, pos, 40);
  vec3.copy(smoke.position, pos);
  smoke.burst();
  smokeTime = SMOKE_SECONDS;
}

export function setupRafagas(textures: ParticleTextures): void {
  flash = addSystem({
    texture: textures.circle, maxParticles: 8, blend: 'additive',
    rate: 0, burst: 1, life: [0.22, 0.22], speed: [0, 0],
    direction: [0, 1, 0], coneDeg: 0, gravity: 0, drag: 0,
    sizeStart: 1, sizeEnd: 2,
    colorStart: [1, 0.95, 0.7, 1], colorEnd: [1, 0.5, 0.1, 0],
    area: [0, 0, 0],
    sizeEase: easeOutCubic, alphaEase: easeInCubic,
  });
  sparks = addSystem({
    texture: textures.circle, maxParticles: 100, blend: 'additive',
    rate: 0, burst: 40, life: [0.25, 0.55], speed: [4, 10],
    direction: [0, 0, -1], coneDeg: 25, gravity: 5, drag: 4,
    sizeStart: 0.34, sizeEnd: 0.05,
    colorStart: [1, 0.75, 0.2, 1], colorEnd: [1, 0.25, 0.02, 0],
    area: [0, 0, 0],
    alphaEase: easeInCubic,
  });
  confetti = addSystem({
    texture: textures.square, maxParticles: 300, blend: 'alpha',
    rate: 0, burst: 70, life: [1.5, 2.6], speed: [3, 7],
    direction: [0, 1, 0], coneDeg: 110, gravity: 6, drag: 1.8,
    sizeStart: 0.24, sizeEnd: 0.2,
    colorStart: [1, 1, 1, 1], colorEnd: [1, 1, 1, 0],
    area: [0.3, 0.3, 0.3], palette: CONFETTI_COLORS, onUpdate: stayOnFloor,
    alphaEase: easeInCubic,
  });
  stars = addSystem({
    texture: textures.star, maxParticles: 100, blend: 'alpha',
    rate: 0, burst: 16, life: [0.6, 1.1], speed: [3, 6],
    direction: [0, 1, 0], coneDeg: 130, gravity: 4, drag: 2,
    sizeStart: 0.1, sizeEnd: 0.55,
    colorStart: [1, 0.95, 0.3, 1], colorEnd: [1, 0.7, 0.1, 0],
    area: [0, 0, 0],
    sizeEase: easeOutBounce, alphaEase: easeInCubic,
  });
  // Pedazos del globo o del tanque, el color se pone con la paleta
  pieces = addSystem({
    texture: textures.square, maxParticles: 150, blend: 'alpha',
    rate: 0, burst: 18, life: [1, 1.8], speed: [2, 6],
    direction: [0, 1, 0], coneDeg: 100, gravity: 9.8, drag: 0.5,
    sizeStart: 0.28, sizeEnd: 0.14,
    colorStart: [1, 1, 1, 1], colorEnd: [1, 1, 1, 0],
    area: [0.3, 0.3, 0.3], onUpdate: stayOnFloor, alphaEase: easeInCubic,
  });
  embers = addSystem({
    texture: textures.circle, maxParticles: 250, blend: 'additive',
    rate: 0, burst: 30, life: [0.8, 1.8], speed: [1, 4.5],
    direction: [0, 1, 0], coneDeg: 180, gravity: 2.5, drag: 1,
    sizeStart: 0.22, sizeEnd: 0.04,
    colorStart: [1, 0.6, 0.15, 1], colorEnd: [0.8, 0.1, 0.02, 0],
    area: [0.2, 0.2, 0.2], onUpdate: stayOnFloor,
  });
  // Humo: gravedad negativa para que suba
  smoke = addSystem({
    texture: textures.circle, maxParticles: 120, blend: 'alpha',
    rate: 30, burst: 20, life: [1.5, 2.5], speed: [0.3, 1.4],
    direction: [0, 1, 0], coneDeg: 70, gravity: -0.8, drag: 1,
    sizeStart: 0.7, sizeEnd: 2.4,
    colorStart: [0.14, 0.12, 0.11, 0.75], colorEnd: [0.42, 0.39, 0.36, 0],
    area: [0.6, 0.3, 0.6],
    sizeEase: easeOutCubic,
  });
  smoke.emitting = false;

  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    testExplosion();
  });
}

// Explosion de prueba delante del tanque (tecla E)
function testExplosion(): void {
  const yaw = (state.tank.yawDeg * Math.PI) / 180;
  vec3.set(
    point,
    state.tank.x - Math.sin(yaw) * TEST_DISTANCE,
    TEST_HEIGHT,
    state.tank.z - Math.cos(yaw) * TEST_DISTANCE,
  );
  popEffect(point, 0);
}

// Mira el estado del juego y dispara los efectos. No cambia nada del juego
export function updateRafagas(dt: number): void {
  const flying = state.projectile.flying;
  const destroyed = isTurretDestroyed();
  let popped = false;

  // Un globo que estaba vivo y ya no, revento
  for (let i = 0; i < state.targets.length; i++) {
    const target = state.targets[i];
    if (wasAlive[i] && !target.alive) {
      popEffect(target.pos, i);
      popped = true;
    }
    wasAlive[i] = target.alive;
  }

  // Disparo: la bala paso a volar. Si revento un globo pegado al canon en el mismo
  // cuadro, nunca se ve volando, por eso tambien cuenta
  const shot = !wasFlying && (flying || popped);
  if (shot && !destroyed) shotEffect();

  if (destroyed && !wasDestroyed) tankEffect(state.projectile.pos);

  // El humo sale por tiempo, no por cuadros
  smokeTime = destroyed ? Math.max(0, smokeTime - dt) : 0;
  smoke.emitting = smokeTime > 0;

  wasFlying = flying;
  wasDestroyed = destroyed;
}
