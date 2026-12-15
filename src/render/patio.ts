import { canvasTexture, star } from './toyTextures';
import { loadTexture } from './texture';
import floorUrl from '../textures/madera.png';
import soldierUrl from '../textures/soldadito.png';

export const RUG_WIDTH = 24;
export const RUG_LENGTH = 42;
export const RUG_CENTER_Z = -12;
const DISTANCE_MARK_Z = [-5, -10, -15, -20, -25, -30] as const;

// El dibujo usa las mismas unidades y coordenadas X,Z que el juego.
function createRug(gl: WebGL2RenderingContext): WebGLTexture {
  const scale = 48;
  return canvasTexture(gl, RUG_WIDTH * scale, RUG_LENGTH * scale, (ctx) => {
    ctx.scale(scale, scale);
    ctx.translate(RUG_WIDTH / 2, RUG_LENGTH / 2 - RUG_CENTER_Z);
    function outline(inset: number): void {
      const w = RUG_WIDTH - 2 * inset;
      const h = RUG_LENGTH - 2 * inset;
      ctx.beginPath();
      ctx.roundRect(-w / 2, RUG_CENTER_Z - h / 2, w, h, 1.8 - inset);
    }

    outline(0.05);
    ctx.fillStyle = '#174776';
    ctx.fill();
    outline(0.22);
    ctx.strokeStyle = '#ffbe39';
    ctx.lineWidth = 0.23;
    ctx.stroke();
    outline(0.87);
    const fabric = ctx.createLinearGradient(0, -33, 0, 9);
    fabric.addColorStop(0, '#67c7b8');
    fabric.addColorStop(1, '#218ba4');
    ctx.fillStyle = fabric;
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.07;
    ctx.strokeStyle = '#fff2bc';
    ctx.setLineDash([0.23, 0.16]);
    outline(0.57);
    ctx.stroke();
    ctx.setLineDash([]);

    // Estampado tenue para que la linea blanca de la trayectoria se distinga.
    ctx.fillStyle = '#ddffff25';
    for (let row = 0; row < 16; row++) {
      for (let x = -10 + (row % 2) * 1.25; x <= 10; x += 2.5) {
        star(ctx, x, 6.25 - row * 2.5, 0.32);
      }
    }
    ctx.strokeStyle = '#eafff886';
    ctx.lineWidth = 0.09;
    ctx.setLineDash([0.48, 0.29]);
    for (const z of DISTANCE_MARK_Z) {
      ctx.beginPath();
      ctx.moveTo(-9.25, z);
      ctx.lineTo(9.25, z);
      ctx.stroke();
      for (const x of [-10, 10]) {
        ctx.fillStyle = '#226596';
        ctx.beginPath();
        ctx.arc(x, z, 0.63, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#fff3be';
        ctx.textAlign = 'center';
        ctx.font = 'bold 0.68px Arial';
        ctx.fillText(String(-z), x, z + 0.24);
      }
    }
  });
}

function createFence(gl: WebGL2RenderingContext): WebGLTexture {
  return canvasTexture(gl, 128, 256, (ctx) => {
    ctx.fillStyle = '#e5cfaa';
    ctx.fillRect(0, 85, 128, 32);
    ctx.fillRect(0, 200, 128, 32);
    const paint = ctx.createLinearGradient(0, 0, 0, 256);
    paint.addColorStop(0, '#fffef3');
    paint.addColorStop(1, '#f2debb');
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.roundRect(14, 8, 100, 264, 44);
    ctx.fill();
    ctx.fillStyle = '#b99b7c';
    for (const y of [101, 216]) {
      ctx.beginPath();
      ctx.arc(64, y, 6, 0, 2 * Math.PI);
      ctx.fill();
    }
  }, 'x');
}

export async function createPatio(gl: WebGL2RenderingContext) {
  const shadow = canvasTexture(gl, 128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, '#28142648');
    fade.addColorStop(0.54, '#28142628');
    fade.addColorStop(1, '#28142600');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  });
  const [floor, soldier] = await Promise.all([
    loadTexture(gl, floorUrl, { filter: gl.NEAREST, repeat: true, mipmaps: true }),
    loadTexture(gl, soldierUrl, { filter: gl.NEAREST }),
  ]);
  return { floor, rug: createRug(gl), fence: createFence(gl), soldier, shadow };
}

export type Patio = Awaited<ReturnType<typeof createPatio>>;
