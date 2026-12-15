import { vec3 } from 'gl-matrix';
import { state } from '../state';
import { addSystem } from './administrador';
import type { Particle, ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const COUNT = 30;
const MAX_SPEED = 7;
const SLOW_RADIUS = 3;
const SPACING = 1.2;

let swarm: ParticleSystem;
let enabled = false;
let time = 0;
const desired = vec3.create();
const away = vec3.create();

// Arrive: frena dentro del radio de llegada en vez de pasarse del destino.
function arrive(p: Particle): void {
  vec3.subtract(desired, swarm.position, p.pos);
  const distance = vec3.length(desired);
  vec3.scale(desired, desired, MAX_SPEED / Math.max(distance, SLOW_RADIUS));
}

// Separacion: cada vecina cercana aporta un empuje en sentido contrario.
function separate(p: Particle): void {
  for (const other of swarm.particles) {
    if (p === other || !other.alive) continue;
    vec3.subtract(away, p.pos, other.pos);
    const d = vec3.length(away);
    if (d > 0 && d < SPACING) {
      vec3.scaleAndAdd(desired, desired, away, 5 * (1 - d / SPACING) / d);
    }
  }
}

function steer(p: Particle, dt: number): void {
  arrive(p);
  separate(p);
  // El aleteo individual rompe la simetria y desfasa los destellos.
  const t = 3 * p.age + p.phase;
  desired[0] += Math.sin(t);
  desired[1] += 1.2 * Math.cos(t * 1.3);
  desired[2] += Math.cos(t);
  const speed = vec3.length(desired);
  if (speed > MAX_SPEED) vec3.scale(desired, desired, MAX_SPEED / speed);
  vec3.lerp(p.vel, p.vel, desired, 1 - Math.exp(-4 * dt));
  p.opacity = 0.65 + 0.35 * Math.sin(t);
}

export function setupEnjambre(textures: ParticleTextures): void {
  swarm = addSystem({
    texture: textures.firefly, maxParticles: COUNT, blend: 'additive',
    rate: 0, burst: COUNT, life: [Infinity, Infinity], speed: [0.3, 1.2],
    direction: [0, 1, 0], coneDeg: 180, gravity: 0, drag: 0,
    sizeStart: 0.6, sizeEnd: 0.6,
    colorStart: [1, 1, 1, 1], colorEnd: [1, 1, 1, 1],
    area: [3.5, 1, 2], keepOnReset: true, onUpdate: steer,
  });
}

export function updateEnjambre(dt: number): void {
  if (!state.swarmEnabled) {
    if (enabled) swarm.clear();
    enabled = false;
    return;
  }
  // El centro recorre un ocho delante del jugador. Cada luciernaga decide como seguirlo.
  time = enabled ? time + dt : 0;
  const yaw = state.tank.yawDeg * Math.PI / 180;
  const side = 4.3 * Math.sin(time * 0.65);
  const forward = 7 + 2 * Math.sin(time * 1.3);
  vec3.set(swarm.position,
    state.tank.x + side * Math.cos(yaw) - forward * Math.sin(yaw),
    2.6 + 0.55 * Math.sin(time * 1.7),
    state.tank.z - side * Math.sin(yaw) - forward * Math.cos(yaw),
  );
  if (!enabled) swarm.burst();
  enabled = true;
}
