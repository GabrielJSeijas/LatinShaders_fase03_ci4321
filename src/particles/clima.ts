import { vec3 } from 'gl-matrix';
import { state } from '../state';
import { addSystem } from './administrador';
import type { Particle, ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const RADIUS = 12;
const HEIGHT = 8;
let leaves: ParticleSystem;
let rain: ParticleSystem;
let active: ParticleSystem | undefined;
let lastReset = -1;

// Al cruzar el piso, la misma particula vuelve arriba.
function fall(p: Particle, dt: number): void {
  if (p.pos[1] + p.vel[1] * dt <= 0) {
    p.pos[1] += HEIGHT;
    p.pos[0] = state.tank.x + (Math.random() * 2 - 1) * RADIUS;
    p.pos[2] = state.tank.z + (Math.random() * 2 - 1) * RADIUS;
  }
  // Mantiene la lluvia alrededor del jugador cuando se mueve.
  if (Math.abs(p.pos[0] - state.tank.x) > RADIUS) p.pos[0] = state.tank.x - Math.sign(p.pos[0] - state.tank.x) * RADIUS;
  if (Math.abs(p.pos[2] - state.tank.z) > RADIUS) p.pos[2] = state.tank.z - Math.sign(p.pos[2] - state.tank.z) * RADIUS;
}

function wind(p: Particle, dt: number): void {
  p.vel[0] = 0.5 * Math.sin(p.age * 2 + p.pos[2]);
  fall(p, dt);
}

export function setupClima(textures: ParticleTextures): void {
  const common = {
    blend: 'alpha', rate: 0, life: [Infinity, Infinity],
    direction: [0, -1, 0], coneDeg: 0, gravity: 0, drag: 0,
    area: [RADIUS, HEIGHT / 2, RADIUS], keepOnReset: true,
  } as const;
  leaves = addSystem({
    ...common, texture: textures.leaf, maxParticles: 60, burst: 60,
    speed: [0.8, 1.3], sizeStart: 0.3, sizeEnd: 0.3,
    colorStart: [0.65, 0.48, 0.18, 1], colorEnd: [0.65, 0.48, 0.18, 1],
    onUpdate: wind,
  });
  rain = addSystem({
    ...common, texture: textures.drop, maxParticles: 180, burst: 180,
    speed: [7, 9], sizeStart: 0.45, sizeEnd: 0.45,
    colorStart: [0.55, 0.72, 0.95, 0.65], colorEnd: [0.55, 0.72, 0.95, 0.65],
    onUpdate: fall,
  });
}

export function updateClima(): void {
  const next = state.weather === 'leaves' ? leaves : state.weather === 'rain' ? rain : undefined;
  if (next === active && lastReset === state.resetCount) return;
  active?.clear();
  active = next;
  lastReset = state.resetCount;
  if (active) {
    vec3.set(active.position, state.tank.x, HEIGHT / 2, state.tank.z);
    active.burst();
  }
}
