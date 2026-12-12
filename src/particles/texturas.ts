// Texturas dibujadas por codigo, mientras no esten las imagenes
import { TEXTURE_UNIT } from '../vendor/ff/ff';

export type ParticleTextures = {
  readonly circle: WebGLTexture;
  readonly star: WebGLTexture;
  readonly square: WebGLTexture;
};

const SIZE = 64;
const HALF = SIZE / 2;

// Dibuja en un canvas 2D y lo sube como textura. Siempre en blanco, el color lo pone setColor
function makeTexture(gl: WebGL2RenderingContext, draw: (ctx: CanvasRenderingContext2D) => void): WebGLTexture {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  draw(canvas.getContext('2d')!);

  gl.activeTexture(gl.TEXTURE0 + TEXTURE_UNIT);
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

// Circulo difuso: blanco en el centro y transparente en el borde
function drawCircle(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.8)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SIZE, SIZE);
}

// Estrella de cinco puntas
function drawStar(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? HALF - 2 : HALF * 0.42;
    ctx.lineTo(HALF + radius * Math.cos(angle), HALF + radius * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill();
}

// Papelito de confeti: un rectangulo un poco girado
function drawSquare(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.translate(HALF, HALF);
  ctx.rotate(Math.PI / 7);
  ctx.fillRect(-22, -16, 44, 32);
}

export function createParticleTextures(gl: WebGL2RenderingContext): ParticleTextures {
  return {
    circle: makeTexture(gl, drawCircle),
    star: makeTexture(gl, drawStar),
    square: makeTexture(gl, drawSquare),
  };
}
