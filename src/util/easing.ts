// Interpolaciones no lineales. Todas reciben t entre 0 y 1 y devuelven el avance

// Empieza rapido y frena al final
export function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

// Empieza lento y acelera al final
export function easeInCubic(t: number): number {
  return t * t * t;
}

// Suave al empezar y al terminar
export function easeInOutSine(t: number): number {
  return (1 - Math.cos(Math.PI * t)) / 2;
}

// Llega al final y rebota un par de veces
export function easeOutBounce(t: number): number {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t - 1.5 / d) ** 2 + 0.75;
  if (t < 2.5 / d) return n * (t - 2.25 / d) ** 2 + 0.9375;
  return n * (t - 2.625 / d) ** 2 + 0.984375;
}
