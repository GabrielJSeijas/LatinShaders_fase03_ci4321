// Aqui esta el sistema de particulas. Cada efecto es el mismo sistema con otra configuracion
import { vec3 } from 'gl-matrix';
import type { RGBA } from '../vendor/ff/ff';

export type Triple = readonly [number, number, number];
export type Range = readonly [number, number]; // [minimo, maximo]

export type ParticleConfig = {
  texture: WebGLTexture;
  maxParticles: number;              // tope del arreglo, no se crean mas
  blend: 'alpha' | 'additive';       // alpha: humo, confeti. additive: chispas, brillos
  rate: number;                      // particulas por segundo (0 = solo rafagas)
  burst: number;                     // cuantas salen de golpe con burst()
  life: Range;                       // segundos
  speed: Range;                      // unidades por segundo
  direction: Triple;                 // hacia donde salen
  coneDeg: number;                   // apertura del cono: 0 = recto, 180 = todas partes
  gravity: number;                   // positivo cae, negativo sube
  drag: number;                      // friccion, 0 = ninguna
  sizeStart: number;
  sizeEnd: number;
  colorStart: RGBA;
  colorEnd: RGBA;
  area: Triple;                      // medio ancho de la caja de salida, [0,0,0] = un punto
  palette?: readonly RGBA[];         // si esta, cada particula toma un color al azar de aqui
  keepOnReset?: boolean;             // true = la tecla R no borra sus particulas
  sizeEase?: (t: number) => number;  // curva del tamano, si falta es lineal
  alphaEase?: (t: number) => number; // curva de la transparencia, si falta es lineal
  onUpdate?: (particle: Particle, dt: number) => void; // para cambiar la velocidad desde afuera
};

export type Particle = {
  alive: boolean;
  pos: vec3;
  vel: vec3;
  age: number;   // segundos que lleva viva
  life: number;  // segundos que va a durar
  tint: RGBA;    // color propio, multiplica al color del sistema
  depth: number; // lo usa el dibujo para ordenar
  phase: number; // desfase individual, se conserva al ordenar por profundidad
  rotation: number;
  opacity: number;
};

const WHITE: RGBA = [1, 1, 1, 1];
const DEG_TO_RAD = Math.PI / 180;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

// Temporales para no crear vectores en cada particula
const axis = vec3.create();
const side = vec3.create();
const other = vec3.create();
const helper = vec3.create();

// Numero al azar entre el minimo y el maximo
function randomIn([min, max]: Range): number {
  if (min === max) return min; // asi life puede ser Infinity
  return min + (max - min) * Math.random();
}

export class ParticleSystem {
  readonly config: ParticleConfig;
  readonly particles: Particle[] = [];
  readonly position = vec3.create();  // de donde salen, se puede mover
  readonly direction = vec3.create(); // hacia donde salen, se puede cambiar
  emitting = true;                    // apaga o prende la salida por segundo
  private accumulator = 0;

  constructor(config: ParticleConfig) {
    this.config = config;
    vec3.set(this.direction, ...config.direction);
    // Se crean todas una sola vez y despues se reutilizan
    for (let i = 0; i < config.maxParticles; i++) {
      this.particles.push({
        alive: false, pos: vec3.create(), vel: vec3.create(), age: 0, life: 0, tint: WHITE, depth: 0,
        phase: (i * GOLDEN_ANGLE) % (2 * Math.PI), rotation: 0, opacity: 1,
      });
    }
  }

  // Lanza varias particulas de golpe
  burst(count: number = this.config.burst): void {
    for (let i = 0; i < count; i++) this.spawn();
  }

  // Borra todas las particulas
  clear(): void {
    for (const p of this.particles) p.alive = false;
    this.accumulator = 0;
  }

  // Avanza las que estan vivas y saca las nuevas
  update(dt: number): void {
    for (const p of this.particles) {
      if (p.alive) this.step(p, dt);
    }

    const rate = this.config.rate;
    if (!this.emitting || rate <= 0) {
      this.accumulator = 0;
      return;
    }
    // El acumulador guarda las fracciones, asi salen las mismas por segundo a cualquier FPS
    this.accumulator += rate * dt;
    while (this.accumulator >= 1) {
      this.accumulator -= 1;
      const p = this.spawn();
      // Se adelanta lo que le toca dentro del cuadro, para que no salgan amontonadas
      if (p) this.step(p, this.accumulator / rate);
    }
  }

  // Revive una particula libre. Si no hay, no sale nada
  private spawn(): Particle | null {
    const p = this.particles.find((q) => !q.alive);
    if (!p) return null;
    const c = this.config;

    p.alive = true;
    p.age = 0;
    p.rotation = 0;
    p.opacity = 1;
    p.life = randomIn(c.life);
    p.tint = c.palette ? c.palette[Math.floor(Math.random() * c.palette.length)] : WHITE;

    // Punto al azar dentro de la caja de salida
    for (let k = 0; k < 3; k++) {
      p.pos[k] = this.position[k] + (Math.random() * 2 - 1) * c.area[k];
    }

    this.randomDirection(p.vel);
    vec3.scale(p.vel, p.vel, randomIn(c.speed));
    return p;
  }

  // Direccion al azar dentro del cono
  private randomDirection(out: vec3): void {
    vec3.normalize(axis, this.direction);
    // Dos vectores perpendiculares al eje del cono
    if (Math.abs(axis[1]) < 0.99) vec3.set(helper, 0, 1, 0);
    else vec3.set(helper, 1, 0, 0);
    vec3.cross(side, helper, axis);
    vec3.normalize(side, side);
    vec3.cross(other, axis, side);

    const cosMin = Math.cos(this.config.coneDeg * DEG_TO_RAD);
    const cos = 1 - Math.random() * (1 - cosMin);
    const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
    const phi = Math.random() * 2 * Math.PI;

    vec3.scale(out, axis, cos);
    vec3.scaleAndAdd(out, out, side, sin * Math.cos(phi));
    vec3.scaleAndAdd(out, out, other, sin * Math.sin(phi));
  }

  // Mueve una particula
  private step(p: Particle, dt: number): void {
    const c = this.config;
    p.age += dt;
    if (p.age >= p.life) {
      p.alive = false;
      return;
    }

    c.onUpdate?.(p, dt);

    // Formula del tiro parabolico, da el mismo camino a 30 que a 144 FPS
    p.pos[0] += p.vel[0] * dt;
    p.pos[1] += p.vel[1] * dt - 0.5 * c.gravity * dt * dt;
    p.pos[2] += p.vel[2] * dt;
    p.vel[1] -= c.gravity * dt;

    // Con exp la friccion tambien es igual a cualquier FPS
    if (c.drag > 0) vec3.scale(p.vel, p.vel, Math.exp(-c.drag * dt));
  }
}
