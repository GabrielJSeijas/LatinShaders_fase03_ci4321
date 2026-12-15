// Aqui estan las tres camaras
import { mat4, vec3 } from 'gl-matrix';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../constants';
import { state } from '../state';
import { easeInOutSine } from '../util/easing';
import type { FixedFunction } from '../vendor/ff/ff';
import { muzzleTransform } from './turret';

const FOVY = Math.PI / 4;
const NEAR = 0.5;
const FAR = 1200;

const FOLLOW_DISTANCE = 9;
const FOLLOW_HEIGHT = 5;
const FOLLOW_LOOK_AHEAD = 7;

// Deja los tres globos debajo del marcador al empezar la partida.
const TOP_HEIGHT = 43;
const TOP_OFFSET_Z = -7;
const TRANSITION_SECONDS = 0.6;

const view = mat4.create();
const projection = mat4.create();
const eye = vec3.create();
const target = vec3.create();
const up = vec3.fromValues(0, 1, 0);
const muzzle = { pos: vec3.create(), dir: vec3.create(), up: vec3.create() };

// Para pasar suave de una camara a otra
const fromEye = vec3.create();
const fromTarget = vec3.create();
const fromUp = vec3.create();
const fromUpBlend = vec3.create();
const lastEye = vec3.create();    // lo que se mostro en el cuadro anterior
const lastTarget = vec3.create();
const lastUp = vec3.create();
const forward = vec3.create();
const side = vec3.create();
let lastMode = state.cameraMode;
let progress = 1; // 0 = empieza el cambio, 1 = ya llego

// Avanza el cambio de camara segun el tiempo
export function updateCameraTransition(dt: number): void {
  // Si cambio la camara, se arranca desde lo que se estaba viendo
  if (state.cameraMode !== lastMode) {
    lastMode = state.cameraMode;
    vec3.copy(fromEye, lastEye);
    vec3.copy(fromTarget, lastTarget);
    vec3.copy(fromUp, lastUp);
    progress = 0;
  }
  progress = Math.min(1, progress + dt / TRANSITION_SECONDS);
}

// Mezcla la camara anterior con la nueva
function blendCamera(): void {
  if (progress >= 1) return;
  const t = easeInOutSine(progress);
  vec3.lerp(eye, fromEye, eye, t);
  vec3.lerp(target, fromTarget, target, t);
  vec3.lerp(fromUpBlend, fromUp, up, t);
  // Si el "arriba" mezclado queda paralelo a la mirada, lookAt falla: se usa el nuevo
  vec3.subtract(forward, target, eye);
  vec3.cross(side, forward, fromUpBlend);
  if (vec3.length(side) > 0.01 * vec3.length(forward)) vec3.copy(up, fromUpBlend);
}

// Devuelve la posicion de la camara
export function cameraEye(): vec3 {
  return eye;
}

// Devuelve la matriz de vista, la usan las particulas
export function cameraView(): mat4 {
  return view;
}

// Coloca la camara que esta activa
export function applyCamera(ff: FixedFunction): void {
  const { x, z, yawDeg } = state.tank;

  if (state.cameraMode === 0) {
    const yaw = (yawDeg * Math.PI) / 180;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    vec3.set(eye, x - fx * FOLLOW_DISTANCE, FOLLOW_HEIGHT, z - fz * FOLLOW_DISTANCE);
    vec3.set(target, x + fx * FOLLOW_LOOK_AHEAD, 1, z + fz * FOLLOW_LOOK_AHEAD);
    vec3.set(up, 0, 1, 0);
  } else if (state.cameraMode === 1) {
    vec3.set(eye, x, TOP_HEIGHT, z + TOP_OFFSET_Z);
    vec3.set(target, x, 0, z + TOP_OFFSET_Z);
    vec3.set(up, 0, 0, -1);
  } else {
    muzzleTransform(muzzle);
    vec3.copy(eye, muzzle.pos);
    vec3.add(target, muzzle.pos, muzzle.dir);
    vec3.copy(up, muzzle.up);
  }

  blendCamera();
  vec3.copy(lastEye, eye);
  vec3.copy(lastTarget, target);
  vec3.copy(lastUp, up);

  mat4.lookAt(view, eye, target, up);
  ff.setViewMatrix(view);
  mat4.perspective(projection, FOVY, CANVAS_WIDTH / CANVAS_HEIGHT, NEAR, FAR);
  ff.setProjectionMatrix(projection);
}
