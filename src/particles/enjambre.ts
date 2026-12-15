import { vec3 } from 'gl-matrix';
import { state } from '../state';
import { addSystem } from './administrador';
import type { Particle, ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

let swarm: ParticleSystem;
let enabled = false;
let lastReset = -1;
let time = 0;
const desired = vec3.create();
const away = vec3.create();

// Llegada: la velocidad deseada baja al acercarse al destino.
function arrive(p: Particle): void {
  vec3.subtract(desired, swarm.position, p.pos);
  vec3.scale(desired, desired, 2 / Math.max(3, vec3.length(desired)));
}

// Separacion: se aparta de las vecinas que estan a menos de una unidad.
function separate(p: Particle): void {
  for (const other of swarm.particles) {
    if (p === other || !other.alive) continue;
    vec3.subtract(away, p.pos, other.pos);
    const distance = vec3.length(away);
    if (distance > 0 && distance < 1) {
      vec3.scaleAndAdd(desired, desired, away, (1 - distance) / distance);
    }
  }
}

function steer(p: Particle, dt: number): void {
  arrive(p);
  separate(p);
  const speed = vec3.length(desired);
  if (speed > 2) vec3.scale(desired, desired, 2 / speed);
  vec3.lerp(p.vel, p.vel, desired, Math.min(1, 3 * dt));
}

export function setupEnjambre(textures: ParticleTextures): void {
  swarm = addSystem({
    texture: textures.firefly, maxParticles: 12, blend: 'additive',
    rate: 0, burst: 12, life: [Infinity, Infinity], speed: [0, 0],
    direction: [0, 1, 0], coneDeg: 0, gravity: 0, drag: 0,
    sizeStart: 0.16, sizeEnd: 0.16,
    colorStart: [1, 0.85, 0.2, 0.8], colorEnd: [1, 0.85, 0.2, 0.8],
    area: [2, 0.7, 1.5], keepOnReset: true, onUpdate: steer,
  });
}

export function updateEnjambre(dt: number): void {
  if (lastReset !== state.resetCount || !state.swarmEnabled) {
    swarm.clear();
    enabled = false;
    time = 0;
    lastReset = state.resetCount;
  }
  if (!state.swarmEnabled) return;
  time += dt;
  const yaw = state.tank.yawDeg * Math.PI / 180;
  // El destino va despacio de un lado a otro delante del tanque.
  vec3.set(swarm.position,
    state.tank.x - 6 * Math.sin(yaw) + 2 * Math.sin(time * 0.6),
    2,
    state.tank.z - 6 * Math.cos(yaw),
  );
  if (!enabled) swarm.burst();
  enabled = true;
}
