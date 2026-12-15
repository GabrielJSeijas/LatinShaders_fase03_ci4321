// Texturas dibujadas por codigo, mientras no esten las imagenes
import { TEXTURE_UNIT } from '../vendor/ff/ff';

export type ParticleTextures = {
  readonly circle: WebGLTexture;
  readonly star: WebGLTexture;
  readonly leaf: WebGLTexture;
  readonly drop: WebGLTexture;
  readonly firefly: WebGLTexture;
};

const SIZE = 32;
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
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

// Circulo plano para el humo y los puntos del enjambre.
function drawCircle(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(HALF, HALF, HALF - 3, 0, Math.PI * 2);
  ctx.fill();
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

// Una hoja de un solo color.
function drawLeaf(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.moveTo(5, 26);
  ctx.lineTo(8, 9);
  ctx.lineTo(27, 5);
  ctx.lineTo(24, 23);
  ctx.closePath();
  ctx.fill();
}

function drawDrop(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.fillRect(15, 4, 2, 24);
}

export function createParticleTextures(gl: WebGL2RenderingContext): ParticleTextures {
  return {
    circle: makeTexture(gl, drawCircle),
    star: makeTexture(gl, drawStar),
    leaf: makeTexture(gl, drawLeaf),
    drop: makeTexture(gl, drawDrop),
    firefly: makeTexture(gl, drawCircle),
  };
}
