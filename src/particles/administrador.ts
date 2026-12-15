// Aqui se guardan los sistemas, se actualizan y se dibujan con billboard esferico
import { mat3, mat4, vec3 } from 'gl-matrix';
import { createMesh } from '../geometry/mesh';
import type { Mesh } from '../geometry/mesh';
import { cameraView } from '../render/camera';
import { state } from '../state';
import { LIGHTING, TEXTURE_2D, TEXTURE_UNIT } from '../vendor/ff/ff';
import type { FixedFunction } from '../vendor/ff/ff';
import { ParticleSystem } from './sistema';
import type { Particle, ParticleConfig } from './sistema';
import { createParticleTextures } from './texturas';
import type { ParticleTextures } from './texturas';

const systems: ParticleSystem[] = [];
let quad: Mesh;
let lastResetCount = 0;

const model = mat4.create();
const identity3 = mat3.create();
const scaling = vec3.create();
const color: [number, number, number, number] = [1, 1, 1, 1];

// Crea el cuadrado y las texturas. Se llama una vez
export function initParticles(gl: WebGL2RenderingContext): ParticleTextures {
  // Cuadrado centrado de 1 x 1. La normal no se usa porque va sin luz
  const vertices = new Float32Array([
    -0.5, -0.5, 0,  0, 0, 1,  0, 0,
     0.5, -0.5, 0,  0, 0, 1,  1, 0,
     0.5,  0.5, 0,  0, 0, 1,  1, 1,
    -0.5,  0.5, 0,  0, 0, 1,  0, 1,
  ]);
  quad = createMesh(gl, vertices, new Uint16Array([0, 1, 2, 0, 2, 3]));
  return createParticleTextures(gl);
}

// Crea un sistema nuevo y lo deja registrado
export function addSystem(config: ParticleConfig): ParticleSystem {
  const system = new ParticleSystem(config);
  systems.push(system);
  return system;
}

// Actualiza todos los sistemas
export function updateParticles(dt: number): void {
  // Al reiniciar con R se borran las particulas
  if (state.resetCount !== lastResetCount) {
    lastResetCount = state.resetCount;
    for (const system of systems) {
      if (!system.config.keepOnReset) system.clear();
    }
  }
  for (const system of systems) system.update(dt);
}

// Ordena de la mas lejana a la mas cercana
const byDepth = (a: Particle, b: Particle): number => a.depth - b.depth;

// Dibuja las particulas de un sistema
function drawSystem(gl: WebGL2RenderingContext, ff: FixedFunction, system: ParticleSystem, view: mat4): void {
  if (!system.particles.some((p) => p.alive)) return;
  const c = system.config;

  // Las filas de la parte de rotacion de la vista son los ejes de la camara en el mundo
  const rx = view[0], ry = view[4], rz = view[8];   // derecha
  const ux = view[1], uy = view[5], uz = view[9];   // arriba
  const fx = view[2], fy = view[6], fz = view[10];  // adelante (hacia la camara)

  if (c.blend === 'alpha') {
    // La profundidad es la z en el espacio de la camara, mas negativa = mas lejos
    for (const p of system.particles) p.depth = fx * p.pos[0] + fy * p.pos[1] + fz * p.pos[2];
    system.particles.sort(byDepth);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  } else {
    // Sumar colores no depende del orden
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  }

  gl.bindTexture(gl.TEXTURE_2D, c.texture);

  for (const p of system.particles) {
    if (!p.alive || p.opacity <= 0) continue;
    // Un billboard es paralelo a la pantalla. Todos sus vertices tienen la misma profundidad.
    if (fx * p.pos[0] + fy * p.pos[1] + fz * p.pos[2] + view[14] >= 0) continue;
    const t = p.age / p.life; // 0 al nacer, 1 al morir

    // El tamano y la transparencia pueden seguir una curva de easing
    const sizeT = c.sizeEase ? c.sizeEase(t) : t;
    const alphaT = c.alphaEase ? c.alphaEase(t) : t;

    for (let k = 0; k < 4; k++) {
      const a = c.colorStart[k] ?? 1;
      const b = c.colorEnd[k] ?? 1;
      color[k] = (a + (b - a) * (k === 3 ? alphaT : t)) * (p.tint[k] ?? 1);
    }
    color[3] *= p.opacity;
    ff.setColor(color);

    // Billboard esferico: las columnas de la matriz son los ejes de la camara
    mat4.set(model,
      rx, ry, rz, 0,
      ux, uy, uz, 0,
      fx, fy, fz, 0,
      p.pos[0], p.pos[1], p.pos[2], 1,
    );
    if (p.rotation) mat4.rotateZ(model, model, p.rotation);
    const size = c.sizeStart + (c.sizeEnd - c.sizeStart) * sizeT;
    vec3.set(scaling, size, size, size);
    mat4.scale(model, model, scaling);

    ff.setModelMatrix(model);
    ff.drawElements(gl.TRIANGLES, quad.indexCount, gl.UNSIGNED_SHORT, 0);
  }
}

// Dibuja todos los sistemas. Va despues de la escena y antes de la interfaz
export function renderParticles(gl: WebGL2RenderingContext, ff: FixedFunction): void {
  const view = cameraView();

  ff.disable(LIGHTING);
  ff.enable(TEXTURE_2D);
  ff.setTextureMatrix(identity3);
  gl.activeTexture(gl.TEXTURE0 + TEXTURE_UNIT);
  gl.bindVertexArray(quad.vao);
  // No escriben profundidad: si no, lo transparente de una taparia a las de atras
  gl.depthMask(false);

  // Primero las de alpha y despues las que suman luz
  for (const system of systems) {
    if (system.config.blend === 'alpha') drawSystem(gl, ff, system, view);
  }
  for (const system of systems) {
    if (system.config.blend === 'additive') drawSystem(gl, ff, system, view);
  }

  // Se deja todo como estaba
  gl.depthMask(true);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(null);
  ff.setTextureMatrix(identity3);
  ff.setColor([1, 1, 1, 1]);
  ff.disable(TEXTURE_2D);
  ff.enable(LIGHTING);
}
