// Aqui se dibuja el cielo
import { mat4, vec3 } from 'gl-matrix';
import { COLOR_WHITE } from '../constants';
import type { Mesh } from '../geometry/mesh';
import { LIGHTING, TEXTURE_2D } from '../vendor/ff/ff';
import type { FixedFunction } from '../vendor/ff/ff';
import { cameraEye } from './camera';
import { canvasTexture } from './toyTextures';

const SKY_RADIUS = 500;

const model = mat4.create();
const scaling = vec3.fromValues(SKY_RADIUS, SKY_RADIUS, SKY_RADIUS);

// Dos capas de papel recortado. El ecuador de la esfera queda en y = 512.
export function createSky(gl: WebGL2RenderingContext): WebGLTexture {
  return canvasTexture(gl, 2048, 1024, (ctx) => {
    const blue = ctx.createLinearGradient(0, 115, 0, 512);
    blue.addColorStop(0, '#2473d0');
    blue.addColorStop(0.8, '#5dbef4');
    blue.addColorStop(1, '#b9eafe');
    ctx.fillStyle = blue;
    ctx.fillRect(0, 0, 2048, 1024);

    for (let row = 0; row < 5; row++) {
      const count = row === 4 ? 22 : 8 + 2 * row;
      const step = 2048 / count;
      for (let i = 0; i < count; i++) {
        const x = (i + 0.5 + 0.12 * Math.sin(i + row)) * step;
        const y = 175 + row * 80 + 5 * Math.sin(i * 4);
        const size = step * (0.27 + 0.05 * Math.sin(i * 7));
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size * Math.sin(y * Math.PI / 1024));
        for (const layer of [0.09, 0]) {
          ctx.fillStyle = layer ? '#bce6fd' : '#fffef3';
          ctx.beginPath();
          ctx.moveTo(-0.72, layer);
          ctx.arc(-0.72, layer - 0.28, 0.28, Math.PI / 2, Math.PI * 1.55);
          ctx.arc(-0.16, layer - 0.48, 0.5, Math.PI, Math.PI * 1.93);
          ctx.arc(0.48, layer - 0.36, 0.31, Math.PI * 1.3, Math.PI * 1.99);
          ctx.arc(0.79, layer - 0.21, 0.21, -Math.PI / 2, Math.PI / 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    for (const [height, waves, color] of [[506, 9, '#7bc597'], [516, 14, '#aed564']] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 1024);
      for (let x = 0; x <= 2048; x++) {
        const t = 2 * Math.PI * x / 2048;
        ctx.lineTo(x, height + 7 * Math.cos(waves * t) + 4 * Math.sin(5 * t));
      }
      ctx.lineTo(2048, 1024);
      ctx.fill();
    }
  }, 'x');
}

// Dibuja una esfera grande con la imagen del cielo
export function drawSkybox(gl: WebGL2RenderingContext, ff: FixedFunction, sphere: Mesh, sky: WebGLTexture): void {
  ff.disable(LIGHTING);
  ff.enable(TEXTURE_2D);
  ff.setColor(COLOR_WHITE);
  gl.bindTexture(gl.TEXTURE_2D, sky);

  mat4.fromTranslation(model, cameraEye());
  mat4.scale(model, model, scaling);
  ff.setModelMatrix(model);

  gl.depthMask(false);
  gl.cullFace(gl.FRONT);
  gl.bindVertexArray(sphere.vao);
  ff.drawElements(gl.TRIANGLES, sphere.indexCount, gl.UNSIGNED_SHORT, 0);
  gl.cullFace(gl.BACK);
  gl.depthMask(true);

  ff.enable(LIGHTING);
}
