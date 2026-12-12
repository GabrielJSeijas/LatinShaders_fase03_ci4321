// Familia Rafagas. Por ahora solo la explosion de prueba con la tecla E
import { state } from '../state';
import { addSystem } from './administrador';
import type { ParticleSystem } from './sistema';
import type { ParticleTextures } from './texturas';

const TEST_DISTANCE = 6;
const TEST_HEIGHT = 1.5;

// Pone el sistema delante del tanque y lanza la rafaga
function testExplosion(system: ParticleSystem): void {
  const yaw = (state.tank.yawDeg * Math.PI) / 180;
  system.position[0] = state.tank.x - Math.sin(yaw) * TEST_DISTANCE;
  system.position[1] = TEST_HEIGHT;
  system.position[2] = state.tank.z - Math.cos(yaw) * TEST_DISTANCE;
  system.burst();
}

export function setupRafagas(textures: ParticleTextures): void {
  const test = addSystem({
    texture: textures.circle,
    maxParticles: 300,
    blend: 'additive',
    rate: 0,
    burst: 80,
    life: [0.5, 1.1],
    speed: [2, 6],
    direction: [0, 1, 0],
    coneDeg: 180,
    gravity: 6,
    drag: 1.5,
    sizeStart: 0.45,
    sizeEnd: 0.05,
    colorStart: [1, 0.85, 0.35, 1],
    colorEnd: [0.9, 0.2, 0.05, 0],
    area: [0, 0, 0],
  });

  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    testExplosion(test);
  });
}
