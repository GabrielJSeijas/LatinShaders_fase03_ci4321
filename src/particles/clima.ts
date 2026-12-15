import { vec3 } from 'gl-matrix';
import { cameraEye } from '../render/camera';
import { state } from '../state';
import { addSystem } from './administrador';
import type { Particle, ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const RADIUS = 18;
const HEIGHT = 12;
const LEAVES = 240;
const DROPS = 800;

let leaves: ParticleSystem;
let rain: ParticleSystem;
let active: ParticleSystem | undefined;

// El volumen sigue al jugador, pero las particulas se mueven en coordenadas del mundo.
function wrap(value: number, center: number): number {
  const width = 2 * RADIUS;
  return value - width * Math.floor((value - center + RADIUS) / width);
}

function fall(p: Particle, dt: number): void {
  const { x, z } = state.tank;
  // El sistema sumara vel * dt despues del callback. Conservamos el resto de la caida.
  if (p.pos[1] + p.vel[1] * dt <= 0) {
    p.pos[1] += HEIGHT;
    p.pos[0] = x + (2 * Math.random() - 1) * RADIUS;
    p.pos[2] = z + (2 * Math.random() - 1) * RADIUS;
  }
  p.pos[0] = wrap(p.pos[0], x);
  p.pos[2] = wrap(p.pos[2], z);
  // Evita que una hoja o gota pegada a la camara cubra la pantalla.
  p.opacity = Math.min(1, Math.max(0, (vec3.distance(p.pos, cameraEye()) - 2) / 2));
}

function flutter(p: Particle, dt: number): void {
  const t = 2.4 * p.age + p.phase;
  p.vel[0] = 0.55 + 1.15 * Math.sin(t);
  p.vel[2] = 0.55 * Math.cos(0.7 * t);
  p.rotation = p.phase + 0.95 * Math.sin(t);
  fall(p, dt);
}

export function setupClima(textures: ParticleTextures): void {
  // Cada modo recicla un grupo fijo. El cambio de modo se encarga de limpiarlo.
  const common = {
    blend: 'alpha', rate: 0, life: [Infinity, Infinity], gravity: 0, drag: 0,
    area: [RADIUS, HEIGHT / 2, RADIUS], keepOnReset: true,
  } as const;
  leaves = addSystem({
    ...common, texture: textures.leaf, maxParticles: LEAVES, burst: LEAVES,
    direction: [0, -1, 0], coneDeg: 0, speed: [1.1, 2],
    sizeStart: 0.39, sizeEnd: 0.39,
    colorStart: [1, 1, 1, 1], colorEnd: [1, 1, 1, 1],
    palette: [[1, 0.72, 0.07, 1], [1, 0.39, 0.06, 1], [0.73, 0.88, 0.13, 1]],
    onUpdate: flutter,
  });
  rain = addSystem({
    ...common, texture: textures.drop, maxParticles: DROPS, burst: DROPS,
    direction: [0.1, -1, 0], coneDeg: 1, speed: [13, 17],
    sizeStart: 0.66, sizeEnd: 0.66,
    colorStart: [0.74, 0.91, 1, 0.7], colorEnd: [0.74, 0.91, 1, 0.7],
    onUpdate: fall,
  });
}

export function updateClima(): void {
  const next = state.weather === 'leaves' ? leaves : state.weather === 'rain' ? rain : undefined;
  if (next === active) return;
  active?.clear();
  active = next;
  if (active) {
    vec3.set(active.position, state.tank.x, HEIGHT / 2, state.tank.z);
    active.burst();
  }
}
