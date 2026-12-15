// Texturas del patio de juguetes, dibujadas por codigo en un canvas 2D
import { TEXTURE_UNIT } from '../vendor/ff/ff';

// Crea un canvas del tamano pedido, dibuja en el y lo sube como textura
export function canvasTexture(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  repeat: 'none' | 'x' | 'both' = 'none',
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
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat === 'none' ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat === 'both' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  return texture;
}

const PIXELS_PER_UNIT = 128;

// Las vetas siguen la direccion de la tabla.
export function woodGrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  for (let i = 0; i < h; i += 3) {
    const y = i + 3 * Math.sin(i);
    ctx.strokeStyle = i % 2 ? '#92481919' : '#ffffe332';
    ctx.lineWidth = 1 + Math.cos(i * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.35, y + 8, w * 0.6, y - 12 * Math.sin(i / 20), w, y);
    ctx.stroke();
  }
}

export function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const radius = i % 2 ? r * 0.49 : r;
    ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fill();
}

// Cara de un bloque de madera con marco y letra en relieve.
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
  const border = Math.round(small * 0.095);

  return canvasTexture(gl, w, h, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#61250a70';
    ctx.lineWidth = small * 0.05;
    ctx.strokeRect(0, 0, w, h);
    ctx.strokeStyle = '#fff9ce95';
    ctx.lineWidth = small * 0.012;
    ctx.strokeRect(small * 0.03, small * 0.03, w - small * 0.06, h - small * 0.06);

    ctx.save();
    const inset = new Path2D();
    inset.roundRect(border, border, w - 2 * border, h - 2 * border, small * 0.055);
    ctx.clip(inset);
    ctx.fillStyle = '#fff0c9';
    ctx.fillRect(0, 0, w, h);
    woodGrain(ctx, w, h);
    ctx.strokeStyle = '#ab602b80';
    ctx.lineWidth = small * 0.04;
    ctx.stroke(inset);
    ctx.restore();

    ctx.fillStyle = color;
    ctx.font = `900 ${Math.round(small * 0.69)}px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.shadowOffsetY = small * 0.018;
    ctx.shadowColor = '#82260970';
    ctx.fillText(letter, w / 2, (h + ctx.measureText(letter).actualBoundingBoxAscent) / 2);
  });
}

// El emblema conserva sus colores al cambiar el plastico con V.
export function createPlasticTexture(gl: WebGL2RenderingContext, color?: readonly number[]): WebGLTexture {
  return canvasTexture(gl, 256, 256, (ctx) => {
    ctx.fillStyle = color ? `rgb(${color.slice(0, 3).map((c) => c * 255).join(',')})` : 'white';
    ctx.fillRect(0, 0, 256, 256);
    const gloss = ctx.createLinearGradient(0, 0, 85, 256);
    gloss.addColorStop(0, '#ffffff85');
    gloss.addColorStop(0.35, '#ffffff00');
    gloss.addColorStop(1, '#09154345');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, 256, 256);

    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 240, 18);
    ctx.strokeStyle = '#10173f63';
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = '#ffffffaa';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (color) {
      ctx.fillStyle = '#fff6ce';
      ctx.fillRect(16, 110, 224, 36);
      ctx.fillStyle = '#ee462b';
      ctx.fillRect(16, 121, 224, 14);
      ctx.beginPath();
      ctx.arc(128, 128, 65, 0, Math.PI * 2);
      ctx.fillStyle = '#1b5099';
      ctx.fill();
      ctx.strokeStyle = '#fff6ce';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#ffca27';
      star(ctx, 128, 128, 54);
    } else {
      ctx.fillStyle = '#00042635';
      for (const x of [41, 200]) ctx.fillRect(x, 16, 15, 224);
    }
  });
}
