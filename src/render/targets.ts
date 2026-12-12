// Aqui se dibujan los globos (objetivos) y la pelota
import { mat4, vec3 } from 'gl-matrix';
import { BALLOON_COLORS, COLOR_BALLOON_STRING, COLOR_PROJECTILE } from '../constants';
import { drawMesh } from '../geometry/mesh';
import type { Mesh } from '../geometry/mesh';
import { PROJECTILE_RADIUS, state } from '../state';
import type { FixedFunction } from '../vendor/ff/ff';
import { muzzleTransform } from './turret';

const STRING_LENGTH = 0.7;
const STRING_WIDTH = 0.012;
const KNOT_SIZE = 0.1;

const model = mat4.create();
const v3 = vec3.create();
const muzzle = { pos: vec3.create(), dir: vec3.create() };

// Pone la posicion y el tamano de una pieza
function place(x: number, y: number, z: number, sx: number, sy: number, sz: number): void {
  vec3.set(v3, x, y, z);
  mat4.fromTranslation(model, v3);
  vec3.set(v3, sx, sy, sz);
  mat4.scale(model, model, v3);
}

// Prende o apaga el brillo del plastico
function setShine(ff: FixedFunction, on: boolean): void {
  if (on) ff.setMaterial({ specular: [0.7, 0.7, 0.7, 1], shininess: 24 });
  else ff.setMaterial({ specular: [0, 0, 0, 1], shininess: 0 });
}

// Dibuja los globos que siguen vivos. El radio es el mismo que usa la colision
export function drawTargets(gl: WebGL2RenderingContext, ff: FixedFunction, sphere: Mesh, cylinder: Mesh): void {
  for (let i = 0; i < state.targets.length; i++) {
    const target = state.targets[i];
    if (!target.alive) continue;
    const [x, y, z] = target.pos;
    const r = target.radius;
    const color = BALLOON_COLORS[i % BALLOON_COLORS.length];

    setShine(ff, true);
    place(x, y, z, r, r, r);
    drawMesh(gl, ff, sphere, model, color);

    // El nudo y el hilo son solo adorno, no chocan
    const knot = r * KNOT_SIZE;
    place(x, y - r - knot / 2, z, knot, knot, knot);
    drawMesh(gl, ff, sphere, model, color);
    setShine(ff, false);

    place(x, y - r - STRING_LENGTH / 2, z, STRING_WIDTH, STRING_LENGTH, STRING_WIDTH);
    drawMesh(gl, ff, cylinder, model, COLOR_BALLOON_STRING);
  }
}

// Dibuja la pelota
export function drawProjectile(gl: WebGL2RenderingContext, ff: FixedFunction, sphere: Mesh): void {
  let pos = state.projectile.pos;
  if (!state.projectile.flying) {
    muzzleTransform(muzzle);
    pos = muzzle.pos;
  }
  place(pos[0], pos[1], pos[2], PROJECTILE_RADIUS, PROJECTILE_RADIUS, PROJECTILE_RADIUS);
  setShine(ff, true);
  drawMesh(gl, ff, sphere, model, COLOR_PROJECTILE);
  setShine(ff, false);
}
