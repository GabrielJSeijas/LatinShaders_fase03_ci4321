// Texturas dibujadas por codigo.
import { TEXTURE_UNIT } from '../vendor/ff/ff';

export type ParticleTextures = {
  readonly circle: WebGLTexture;
  readonly star: WebGLTexture;
  readonly square: WebGLTexture;
  readonly leaf: WebGLTexture;
  readonly drop: WebGLTexture;
  readonly firefly: WebGLTexture;
};

const SIZE = 64;
const HALF = SIZE / 2;

// Dibuja en un canvas 2D. El color de la particula multiplica los tonos de la textura.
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

function drawLeaf(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'white';
  ctx.fill(new Path2D('M9 53 Q3 8 57 5 Q58 58 9 53'));
  ctx.fillStyle = '#bc874a';
  ctx.fill(new Path2D('M9 53 Q58 58 57 5 Q28 42 9 53'));
  ctx.strokeStyle = '#9c743e';
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D('M3 61 Q18 45 45 21'));
}

function drawDrop(ctx: CanvasRenderingContext2D): void {
  const streak = ctx.createLinearGradient(0, 0, 0, SIZE);
  streak.addColorStop(0, '#ffffff00');
  streak.addColorStop(1, 'white');
  ctx.strokeStyle = streak;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M29 2 L35 61'));
}

function drawFirefly(ctx: CanvasRenderingContext2D): void {
  const glow = ctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
  glow.addColorStop(0, '#ffffef');
  glow.addColorStop(0.2, '#fffda9');
  glow.addColorStop(0.28, '#ffdf3488');
  glow.addColorStop(1, '#ffeb0000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SIZE, SIZE);
}

export function createParticleTextures(gl: WebGL2RenderingContext): ParticleTextures {
  return {
    circle: makeTexture(gl, drawCircle),
    star: makeTexture(gl, drawStar),
    square: makeTexture(gl, drawSquare),
    leaf: makeTexture(gl, drawLeaf),
    drop: makeTexture(gl, drawDrop),
    firefly: makeTexture(gl, drawFirefly),
  };
}
