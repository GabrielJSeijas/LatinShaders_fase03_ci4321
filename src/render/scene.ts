import { mat3, mat4 } from 'gl-matrix';
import { COLOR_WHITE } from '../constants';
import { drawMesh } from '../geometry/mesh';
import type { Mesh } from '../geometry/mesh';
import { ARENA_HALF, OBSTACLES, state } from '../state';
import { LIGHTING } from '../vendor/ff/ff';
import type { FixedFunction } from '../vendor/ff/ff';
import { RUG_CENTER_Z, RUG_LENGTH, RUG_WIDTH } from './patio';
import type { Patio } from './patio';

const model = mat4.create();
const PATIO_SIZE = 2 * (ARENA_HALF + 12);
const floorUV = mat3.fromScaling(mat3.create(), [PATIO_SIZE / 16, PATIO_SIZE / 16]);
const fenceUV = mat3.fromScaling(mat3.create(), [PATIO_SIZE / 2, 1]);
const identity = mat3.create();

export function setupScene(ff: FixedFunction): void {
  ff.enable(LIGHTING);
  ff.setGlobalAmbient([0.43, 0.43, 0.48, 1]);
  ff.setLight(0, {
    position: [0.5, 1, 0.75, 0],
    diffuse: [0.76, 0.73, 0.66, 1],
  });
  ff.enableLight(0);
}

// Acuesta el quad de los soldaditos. Su origen esta en el centro del borde inferior.
function place(x: number, y: number, z: number, width: number, length: number, yaw = 0): void {
  mat4.fromTranslation(model, [x, y, z]);
  mat4.rotateY(model, model, yaw);
  mat4.rotateX(model, model, -Math.PI / 2);
  mat4.scale(model, model, [width, length, 1]);
  mat4.translate(model, model, [0, -0.5, 0]);
}

export function drawScene(gl: WebGL2RenderingContext, ff: FixedFunction, quad: Mesh, patio: Patio, destroyed: boolean): void {
  ff.setTextureMatrix(floorUV);
  place(0, -0.015, 0, PATIO_SIZE, PATIO_SIZE);
  drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.floor);
  gl.depthMask(false);
  // La cerca queda fuera del recorrido de las tres camaras.
  ff.disable(LIGHTING);
  ff.setColor(COLOR_WHITE);
  ff.setTextureMatrix(fenceUV);
  for (let i = 0; i < 4; i++) {
    mat4.fromYRotation(model, i * Math.PI / 2);
    mat4.translate(model, model, [0, -0.015, -PATIO_SIZE / 2]);
    mat4.scale(model, model, [PATIO_SIZE, 3.6, 1]);
    drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.fence);
  }
  ff.enable(LIGHTING);
  ff.setTextureMatrix(identity);

  // Las esquinas transparentes y las sombras no deben tapar los juguetes.
  place(0, 0, RUG_CENTER_Z, RUG_WIDTH, RUG_LENGTH);
  drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.rug);
  for (const o of OBSTACLES) {
    place(o.x - 0.15, 0.01, o.z - 0.2, o.sx * 1.9, o.sz * 1.9);
    drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.shadow);
  }
  for (const { alive, pos, radius } of state.targets) {
    if (!alive) continue;
    place(pos[0], 0.01, pos[2], radius * 2.6, radius * 2.6);
    drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.shadow);
  }
  if (!destroyed) {
    const { x, z, yawDeg } = state.tank;
    place(x, 0.01, z, 4.35, 5.1, yawDeg * Math.PI / 180);
    drawMesh(gl, ff, quad, model, COLOR_WHITE, patio.shadow);
  }
  gl.depthMask(true);
}
