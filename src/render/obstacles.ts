// Aqui se dibujan las cajas del escenario como bloques de juguete
import { mat3, mat4, vec3 } from 'gl-matrix';
import { COLOR_WHITE } from '../constants';
import type { Mesh } from '../geometry/mesh';
import { OBSTACLES } from '../state';
import { TEXTURE_2D } from '../vendor/ff/ff';
import type { FixedFunction } from '../vendor/ff/ff';
import { createBlockFace } from './toyTextures';

// Letras sueltas, en un orden que no forma ninguna palabra
const LETTERS = ['L', 'A', 'S', 'B', 'C', 'S', 'L', 'B'];
const COLORS = ['#d62f2f', '#d99a00', '#2463c9', '#2b8f3a']; // rojo, amarillo, azul, verde

// La malla de la caja tiene 6 caras de 6 indices, en este orden: x, -x, y, -y, z, -z
const FACES = 6;
const INDICES_PER_FACE = 6;

const faces: WebGLTexture[][] = []; // faces[caja][cara]

const model = mat4.create();
const normalMatrix = mat3.create();
const v3 = vec3.create();

// Hace las texturas de todos los bloques, una sola vez
export function createBlocks(gl: WebGL2RenderingContext): void {
  OBSTACLES.forEach((o, i) => {
    const letter = LETTERS[i % LETTERS.length];
    const color = COLORS[i % COLORS.length];
    // Las caras opuestas miden igual, asi que bastan tres texturas por caja
    const sideX = createBlockFace(gl, letter, color, o.sz, o.sy);
    const top = createBlockFace(gl, letter, color, o.sx, o.sz);
    const sideZ = createBlockFace(gl, letter, color, o.sx, o.sy);
    faces.push([sideX, sideX, top, top, sideZ, sideZ]);
  });
}

// Dibuja todos los bloques, cara por cara
export function drawObstacles(gl: WebGL2RenderingContext, ff: FixedFunction, box: Mesh): void {
  ff.setMaterial({ ambient: COLOR_WHITE, diffuse: COLOR_WHITE, emissive: [0, 0, 0, 1] });
  ff.enable(TEXTURE_2D);
  gl.bindVertexArray(box.vao);

  for (let i = 0; i < OBSTACLES.length; i++) {
    const o = OBSTACLES[i];
    vec3.set(v3, o.x, o.sy / 2, o.z);
    mat4.fromTranslation(model, v3);
    vec3.set(v3, o.sx, o.sy, o.sz);
    mat4.scale(model, model, v3);
    ff.setModelMatrix(model);
    mat3.normalFromMat4(normalMatrix, model);
    ff.setNormalMatrix(normalMatrix);

    for (let f = 0; f < FACES; f++) {
      gl.bindTexture(gl.TEXTURE_2D, faces[i][f]);
      // El ultimo numero es donde empieza la cara, en bytes (cada indice ocupa 2)
      ff.drawElements(gl.TRIANGLES, INDICES_PER_FACE, gl.UNSIGNED_SHORT, f * INDICES_PER_FACE * 2);
    }
  }
}
