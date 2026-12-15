// Aqui arranca el juego y se hace el ciclo principal
import './style.css';
import { createFixedFunction } from './vendor/ff/ff';
import { CANVAS_HEIGHT, CANVAS_WIDTH, CLEAR_COLOR } from './constants';
import type { Mesh } from './geometry/mesh';
import { createSphereMesh } from './geometry/sphere';
import { createBoxMesh } from './geometry/box';
import { createCylinderMesh } from './geometry/cylinder';
import { drawScene, setupScene } from './render/scene';
import { createTank, drawTurret, updateTank } from './render/turret';
import { drawProjectile, drawTargets } from './render/targets';
import { applyCamera, updateCameraTransition } from './render/camera';
import { createSky, drawSkybox } from './render/skybox';
import { createPatio, type Patio } from './render/patio';
import { createBlocks, drawObstacles } from './render/obstacles';
import { loadTexture } from './render/texture';
import fontUrl from './textures/BoldPixels-white.png';
import powerCellUrl from './textures/power-cell.png';
import crosshairUrl from './textures/crosshair.png';
import { createBillboardMesh, drawBillboards } from './render/billboards';
import { createHud, drawHud } from './render/hud';
import type { Hud, HudTextures } from './render/hud';
import { TEXTURE_2D } from './vendor/ff/ff';
import { createPreview, drawPreview } from './render/preview';
import { drawExplosion, isTurretDestroyed, updateExplosion } from './render/explosion';
import type { Preview } from './render/preview';
import { resetState } from './state';
import { initParticles, renderParticles, updateParticles } from './particles/administrador';
import { setupRafagas, updateRafagas } from './particles/rafagas';
import { setupEstelas, updateEstelas } from './particles/estelas';
import { setupClima, updateClima } from './particles/clima';
import { setupEnjambre, updateEnjambre } from './particles/enjambre';
import { processInput, setupInput } from './game/input';
import { updatePhysics } from './game/physics';
import { checkCollisions } from './game/collision';

type FF = ReturnType<typeof createFixedFunction>;

const MAX_DT = 0.1;

// Lee el limite de fps que se pone en la direccion
function readFpsLimit(): number {
  const raw = new URLSearchParams(window.location.search).get('fps');
  if (raw === null) return 0;
  const fps = Number(raw);
  return Number.isFinite(fps) && fps > 0 ? fps : 0;
}

const FRAME_SKIP_TOLERANCE = 0.001;

type Meshes = { sphere: Mesh; box: Mesh; cylinder: Mesh; billboard: Mesh };
type Textures = HudTextures & { patio: Patio; sky: WebGLTexture };

// Pide el contexto de WebGL2 al canvas
function getContext(canvas: HTMLCanvasElement): WebGL2RenderingContext {
  const gl = canvas.getContext('webgl2');
  if (!gl) throw new Error('WebGL2 no esta disponible.');
  return gl;
}

// Configura el tamano del canvas y las opciones de WebGL
function setupState(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement): void {
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(...CLEAR_COLOR);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}

// Actualiza la fisica y las colisiones
function update(dt: number): void {
  updateTank();
  updatePhysics(dt);
  checkCollisions();
  updateExplosion(dt);
  updateRafagas();
  updateEstelas();
  updateClima();
  updateEnjambre(dt);
  updateCameraTransition(dt);
  updateParticles(dt);
}

// Dibuja todo lo que se ve en un cuadro
function render(gl: WebGL2RenderingContext, ff: FF, meshes: Meshes, textures: Textures, preview: Preview, hud: Hud): void {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  applyCamera(ff);
  drawSkybox(gl, ff, meshes.sphere, textures.sky);

  const destruido = isTurretDestroyed();

  drawScene(gl, ff, meshes.billboard, textures.patio, destruido);
  drawObstacles(gl, ff, meshes.box);
  if (!destruido) {
    drawTurret(gl, ff);
  }
  drawTargets(gl, ff, meshes.sphere, meshes.cylinder);
  if (!destruido) {
    drawProjectile(gl, ff, meshes.sphere);
  }

  ff.disable(TEXTURE_2D);
  drawExplosion(gl, ff, meshes.sphere);
  if (!destruido) {
    drawPreview(gl, ff, preview);
  }

  drawBillboards(gl, ff, meshes.billboard, textures.patio.soldier);
  renderParticles(gl, ff);
  drawHud(gl, ff, hud);
}

// Crea las mallas y texturas y empieza el juego
async function run(canvas: HTMLCanvasElement): Promise<void> {
  const gl = getContext(canvas);
  const ff = createFixedFunction(gl, { debug: true });
  setupState(gl, canvas);
  setupScene(ff);

  const meshes: Meshes = {
    sphere: createSphereMesh(gl, 32, 48),
    box: createBoxMesh(gl),
    cylinder: createCylinderMesh(gl),
    billboard: createBillboardMesh(gl),
  };
  const preview = createPreview(gl);

  const textures: Textures = {
    patio: await createPatio(gl),
    sky: createSky(gl),
    font: await loadTexture(gl, fontUrl, { filter: gl.NEAREST }),
    powerCell: await loadTexture(gl, powerCellUrl, { filter: gl.NEAREST }),
    crosshair: await loadTexture(gl, crosshairUrl, { filter: gl.NEAREST }),
  };
  const hud = createHud(gl, textures);
  createTank(gl, meshes);
  createBlocks(gl);
  const particleTextures = initParticles(gl);
  setupRafagas(particleTextures);
  setupEstelas(particleTextures);
  setupClima(particleTextures);
  setupEnjambre(particleTextures);

  setupInput();
  resetState();

  const fpsLimit = readFpsLimit();
  const minFrameSeconds = fpsLimit > 0 ? 1 / fpsLimit : 0;
  if (fpsLimit > 0) {
    console.info(`[fase2] limitador de FPS activo: objetivo ${fpsLimit} FPS.`);
  }

  let last: number | null = null;
  // Se repite en cada cuadro para mover y dibujar
  function frame(now: number): void {
    if (last === null) last = now;
    const elapsed = (now - last) / 1000;

    if (elapsed >= minFrameSeconds - FRAME_SKIP_TOLERANCE) {
      const dt = Math.min(elapsed, MAX_DT);
      last = now;

      processInput(dt);
      update(dt);
      render(gl, ff, meshes, textures, preview, hud);
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const canvas = document.createElement('canvas');
document.getElementById('stage')!.append(canvas);
run(canvas).catch(console.error);
