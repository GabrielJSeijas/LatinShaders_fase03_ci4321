import { canvasTexture, star, woodGrain } from './toyTextures';

export const RUG_WIDTH = 24;
export const RUG_LENGTH = 42;
export const RUG_CENTER_Z = -12;
const DISTANCE_MARK_Z = [-5, -10, -15, -20, -25, -30] as const;

// Ocho filas de tablas. Los extremos se repiten al otro lado de la textura.
function createFloor(gl: WebGL2RenderingContext): WebGLTexture {
  const colors = ['#f4ba73', '#e9a35d', '#ecae69', '#f6c27e', '#e9ab6a'];
  return canvasTexture(gl, 1024, 1024, (ctx) => {
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 2; col++) {
        ctx.save();
        ctx.translate(col * 512 + (row * 192) % 512, row * 128);
        ctx.fillStyle = colors[(row + (col + 2) % 2) % colors.length];
        ctx.fillRect(0, 0, 512, 128);
        woodGrain(ctx, 512, 128);
        ctx.strokeStyle = '#92482099';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, 512, 128);
        ctx.strokeStyle = '#ffe8acbb';
        ctx.lineWidth = 2;
        ctx.strokeRect(3, 3, 506, 122);
        ctx.restore();
      }
    }
  }, 'both');
}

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

// Un solo recorte transparente para los doce soldaditos.
function createSoldier(gl: WebGL2RenderingContext): WebGLTexture {
  return canvasTexture(gl, 256, 204, (ctx) => {
    const dark = '#104724';
    const green = '#259648';
    const light = '#69d75a';
    const plastic = ctx.createLinearGradient(90, 0, 166, 0);
    plastic.addColorStop(0, green);
    plastic.addColorStop(0.3, light);
    plastic.addColorStop(1, '#168043');

    function piece(x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient): void {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = dark;
      ctx.stroke();
    }

    // Peana, piernas y botas.
    piece(48, 178, 160, 19, 10, green);
    piece(55, 175, 146, 10, 5, light);
    for (const x of [94, 134]) {
      piece(x, 115, 28, 55, 10, plastic);
      piece(x, 149, 28, 28, 6, '#176437');
      piece(x < 128 ? x - 10 : x, 165, 38, 16, 7, '#176437');
    }

    // Un brazo al costado y el otro en saludo.
    piece(154, 77, 23, 59, 11, green);
    piece(155, 118, 22, 22, 10, light);
    ctx.lineJoin = ctx.lineCap = 'round';
    const salute = new Path2D('M102 88 L60 67 L92 42');
    for (const [width, color] of [[26, dark], [19, green]] as const) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke(salute);
    }

    // Uniforme y cinturon.
    piece(92, 71, 72, 61, 16, plastic);
    piece(91, 112, 74, 13, 4, '#176437');
    piece(118, 110, 20, 17, 3, light);
    ctx.fillStyle = '#d1ff95';
    star(ctx, 145, 94, 9);

    // Cara y casco. El reflejo queda pintado en la textura.
    piece(96, 24, 64, 55, 24, light);
    ctx.fillStyle = dark;
    for (const x of [113, 137]) ctx.fillRect(x, 49, 6, 10);
    ctx.stroke(new Path2D('M119 65 Q128 73 137 65'));
    const helmet = new Path2D('M88 39 C88 -6 168 -6 168 39 Z');
    ctx.fillStyle = plastic;
    ctx.fill(helmet);
    ctx.stroke(helmet);
    piece(81, 36, 94, 10, 5, green);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#caff92';
    ctx.stroke(new Path2D('M101 26 Q106 15 119 15'));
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

export function createPatio(gl: WebGL2RenderingContext) {
  const shadow = canvasTexture(gl, 128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, '#28142690');
    fade.addColorStop(0.54, '#28142650');
    fade.addColorStop(1, '#28142600');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  });
  return { floor: createFloor(gl), rug: createRug(gl), fence: createFence(gl), soldier: createSoldier(gl), shadow };
}

export type Patio = ReturnType<typeof createPatio>;
