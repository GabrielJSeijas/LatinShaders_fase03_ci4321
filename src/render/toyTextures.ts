// Texturas del patio de juguetes, dibujadas por codigo en un canvas 2D
import { TEXTURE_UNIT } from '../vendor/ff/ff';

// Crea un canvas del tamano pedido, dibuja en el y lo sube como textura
function canvasTexture(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): WebGLTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);

  gl.activeTexture(gl.TEXTURE0 + TEXTURE_UNIT);
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); // para que no salga al reves
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D); // de lejos no titila
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

const PIXELS_PER_UNIT = 128;

// Cara de un bloque: fondo blanco, marco de color y una letra grande.
// El canvas tiene la misma proporcion que la cara, asi la letra no se estira
export function createBlockFace(
  gl: WebGL2RenderingContext,
  letter: string,
  color: string,
  faceWidth: number,
  faceHeight: number,
): WebGLTexture {
  const w = Math.round(faceWidth * PIXELS_PER_UNIT);
  const h = Math.round(faceHeight * PIXELS_PER_UNIT);
  const small = Math.min(w, h);
  const border = Math.round(small * 0.12);

  return canvasTexture(gl, w, h, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f6f1e4';
    ctx.fillRect(border, border, w - 2 * border, h - 2 * border);

    ctx.fillStyle = color;
    ctx.font = `900 ${Math.round(small * 0.62)}px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, w / 2, h / 2 + small * 0.03);
  });
}

// Plastico: casi blanco (el color lo pone el material), borde redondeado y un brillo
export function createPlasticTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const size = 128;
  return canvasTexture(gl, size, size, (ctx) => {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#b4b4b4';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, size - 8, size - 8);

    const shine = ctx.createLinearGradient(0, 0, size, size);
    shine.addColorStop(0.2, 'rgba(255, 255, 255, 0)');
    shine.addColorStop(0.35, 'rgba(255, 255, 255, 0.9)');
    shine.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shine;
    ctx.fillRect(10, 10, size - 20, size - 20);
  });
}
