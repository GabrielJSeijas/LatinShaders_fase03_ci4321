# Fase 3: Partículas (LatinShaders)

Juego 3D en WebGL2 y TypeScript, ambientado en un patio con juguetes que cobran vida. Un
tanque de juguete dispara pelotas a tres globos entre bloques de alfabeto. Los efectos salen
de un sistema de partículas con billboards esféricos, que se reutiliza con distintas
configuraciones. La explosión original del tanque conserva sus 28 bolitas en 3D.

El patio tiene un piso de madera y una alfombra con marcas cada cinco unidades. La vista
cenital encuadra los tres globos al inicio. Con **V** cambia el color del plástico y la
estrella de la calcomanía sigue amarilla.

Todo se dibuja con **FixedFunction (FF) v1.2** de la materia, sin modificarlo. La interfaz
se dibuja con WebGL, sin HTML ni DOM.

CI4321 Computación Gráfica I, Universidad Simón Bolívar.

## Equipo

- Gabriel Seijas
- Angel Valero

## Requisitos

- Node.js 20.19 o superior (o 22.12 o superior)
- npm
- Un navegador con soporte de WebGL2

## Cómo ejecutarlo

```
npm install
npm run dev
```

Y abrir `http://localhost:5173` en el navegador.

## Controles

| Tecla | Acción |
| --- | --- |
| <kbd>W</kbd> <kbd>S</kbd> | Avanzar y retroceder (hacia donde apunta la base) |
| <kbd>A</kbd> <kbd>D</kbd> | Girar la base |
| <kbd>←</kbd> <kbd>→</kbd> | Girar la torreta |
| <kbd>↑</kbd> <kbd>↓</kbd> | Subir y bajar el cañón (de 5° a 90°) |
| <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> | Elegir el nivel de fuerza |
| <kbd>F</kbd> | Pasar al siguiente nivel de fuerza |
| <kbd>Espacio</kbd> | Disparar (si no hay una bala en el aire) |
| <kbd>C</kbd> | Cambiar de cámara: tercera persona, cenital, primera persona |
| <kbd>V</kbd> | Cambiar el color del tanque |
| <kbd>T</kbd> | Alternar apagado, hojas y lluvia |
| <kbd>G</kbd> | Encender o apagar las luciérnagas |
| <kbd>R</kbd> | Reiniciar el juego y apagar clima y enjambre |
| <kbd>E</kbd> | Estrellas de prueba delante del tanque |

## Efectos de partículas

| Familia | Efecto | Cómo verlo |
| --- | --- | --- |
| Ráfagas | Tres estrellas al disparar | <kbd>Espacio</kbd> |
| Ráfagas | Ocho estrellas al reventar un globo | Acertarle a un globo, o <kbd>E</kbd> |
| Explosión original | 28 bolitas de colores cuando la pelota cae sobre el tanque | Subir el cañón casi vertical, disparar y quedarse quieto |
| Estelas | Humo y estrellitas detrás de la pelota | <kbd>Espacio</kbd> |
| Clima | 60 hojas o 180 gotas | <kbd>T</kbd> una o dos veces |
| Enjambres | 12 puntos amarillos que se siguen y se separan | <kbd>G</kbd> |

El clima y el enjambre empiezan apagados. Se pueden combinar. **R** limpia ambos.

Además el tamaño y la transparencia de las partículas y el cambio de cámara usan
interpolaciones no lineales (`src/util/easing.ts`).

En la interfaz se ve la cámara activa (arriba a la izquierda), el puntaje (arriba al
centro) y la fuerza (arriba a la derecha). En primera persona aparece la mira. La línea
blanca que sale del cañón es la vista previa de la trayectoria. Con más fuerza el cañón y
la torreta se mueven más lento, para apuntar con precisión.

## Otros comandos

| Comando | Acción |
| --- | --- |
| `npm run build` | Comprueba los tipos con `tsc` y compila a `dist/` |
| `npm run preview` | Sirve localmente el `dist/` ya compilado |
| `npx tsc --noEmit` | Solo la comprobación de tipos |

### Probar que la física no depende de los FPS

Con `?fps=` en la URL se limitan los FPS:

```
http://localhost:5173/?fps=30
```

Si se dispara con la misma fuerza y el mismo ángulo con distintos FPS, la bala cae en el
mismo punto, porque la física avanza en pasos fijos de 1/120 s con un acumulador. El
limitador solo puede bajar los FPS: `?fps=30` sirve en cualquier pantalla, pero para ver 144
FPS hace falta un monitor de 144 Hz. Además redondea a un divisor de los Hz de la pantalla,
porque se salta frames enteros (en 60 Hz, pedir 45 da 30).

También hay una prueba automática. Con `npm run dev` abierto, en la consola del navegador:

```js
(await import('/src/game/fps-check.ts')).fpsCheck()
```

Simula los mismos tiros a 30 y a 144 FPS y muestra una tabla comparando los resultados
(reinicia la partida al terminar).

## Estructura del proyecto

```
index.html                    página y canvas
src/main.ts                   arranque de WebGL, carga de texturas y game loop
src/particles/
  sistema.ts                  configuración y movimiento de las partículas
  administrador.ts            registro de sistemas y dibujo con billboard esférico
  texturas.ts                 círculo, estrella, hoja y gota dibujados por código
  rafagas.ts                  estrellas al disparar y reventar globos
  estelas.ts                  rastro de la pelota
  clima.ts                    hojas y lluvia con reciclaje
  enjambre.ts                 llegada y separación de 12 luciérnagas
src/util/easing.ts            interpolaciones no lineales
src/constants.ts              tamaño del canvas, layout del vértice y paleta
src/state.ts                  estado del juego y posiciones de los obstáculos
src/scene/node.ts             árbol de escena (transformaciones jerárquicas)
src/geometry/                 mallas de esfera, caja y cilindro con normales y UVs
src/render/
  turret.ts                   tanque armado sobre el árbol y muzzleTransform
  camera.ts                   las tres cámaras
  skybox.ts                   cielo con nubes y colinas
  obstacles.ts                bloques de alfabeto (una textura por cara)
  toyTextures.ts              texturas de los bloques y del plástico, por código
  billboards.ts               soldaditos (billboards cilíndricos)
  hud.ts                      interfaz 2D, font mapping y mira
  texture.ts                  carga de texturas
  patio.ts                    texturas de tablas, alfombra, cerca, soldaditos y sombras
  scene.ts                    iluminación, patio y sombras de contacto
  targets.ts                  globos y pelota
  preview.ts                  vista previa de trayectoria
  explosion.ts                explosión original del tanque y sus bolitas
src/game/
  input.ts                    teclado y movimiento
  physics.ts                  tiro parabólico con paso fijo
  collision.ts                bala-objetivo y tanque-obstáculo (AABB)
  fps-check.ts                prueba de 30 vs 144 FPS (no es parte del juego)
src/textures/                 imágenes
src/vendor/ff/                FF v1.2 (no se modifica)
docs/                         bitácoras y documentación de FF
```

## El game loop

Cada frame hace tres cosas en este orden:

1. `processInput(dt)` aplica lo que se apretó en el teclado.
2. `update(dt)` mueve la física y revisa las colisiones.
3. `render(...)` dibuja.

Las mantuvimos separadas: `render` no cambia el estado y `update` no llama a WebGL. El `dt`
tiene un tope de 0.1 s, porque `requestAnimationFrame` se pausa cuando la pestaña está
oculta y al volver la bala pegaba un salto. La física avanza en pasos fijos de 1/120 s con un
acumulador, así que la trayectoria sale igual a 30, 60 o 144 FPS.

## Notas de implementación

- Cada nodo del árbol de escena guarda su transformación local. La matriz de mundo es la
  del padre por la local, recorriendo el árbol: tanque → torreta → pivote del cañón. La
  escala va aparte y no se hereda.
- La bala, la vista previa y la cámara de primera persona salen de la matriz del pivote,
  así que siempre coinciden con la punta del cañón.
- La colisión usa cajas alineadas con los ejes (AABB). El tanque se mueve un eje a la vez,
  así se desliza por las paredes.
- El skybox es una esfera centrada en la cámara que se dibuja primero, sin escribir
  profundidad.
- La madera del piso usa una versión de 128 × 128 píxeles de la textura del curso.
  De cerca, `NEAREST` conserva los píxeles. De lejos, los mipmaps reducen el parpadeo.
  Las tablas y la cerca se repiten con la matriz de textura de FF.
- La alfombra, la cerca y las sombras se dibujan en Canvas 2D al arrancar. Las marcas
  forman parte de la alfombra. Las sombras desaparecen con cada objeto.
- Los 12 soldaditos comparten un PNG transparente de 40 × 32 píxeles con filtro `NEAREST`.
  Cada uno usa el mismo plano de dos triángulos que usaban los arbustos.
  El plano gira sobre el eje Y para mirar a la cámara y se inclina en la vista cenital.
  Conservamos las posiciones y escalas de los arbustos. Son adornos sin colisiones.
- Las partículas van después de la escena opaca y antes de la interfaz, sin escribir
  profundidad. Las de mezcla alpha se ordenan de lejos a cerca dentro de cada sistema.
- FF corre con `debug: true` y la consola tiene que quedar limpia.

### Efectos sencillos

Las hojas son polígonos de un solo color y las gotas son rayitas azules. Las texturas
miden 32 × 32 píxeles. El clima ocupa una caja de 24 × 8 × 24 unidades alrededor del
jugador. Al cruzar el piso, cada partícula vuelve arriba. Una onda seno mueve las hojas
de lado a lado. La lluvia cae recta, a una rapidez entre 7 y 9 unidades por segundo.

El enjambre tiene 12 puntos amarillos. Su destino se mueve despacio de un lado a otro
delante del tanque. En `onUpdate` se aplican dos comportamientos de dirección.

- Llegada. La velocidad deseada disminuye dentro de un radio de tres unidades.
- Separación. Cada vecina a menos de una unidad aporta un empuje hacia afuera.

La rapidez se limita a dos unidades por segundo. Los puntos tienen tamaño y color
constantes.

Las ráfagas usan tres estrellas al disparar y ocho al acertar. Cuando la pelota cae
sobre el tanque salen las 28 bolitas de colores de la explosión original.
Rebotan en el suelo y desaparecen en 1,5 segundos. El rastro de la pelota deja un círculo
pequeño cada 0,65 unidades y una estrella cada cuatro emisiones. Conservamos el patio
y reducimos las cantidades y las reglas de los efectos para poder explicarlos con
ejemplos cortos.

## Problemas frecuentes

- **Página en blanco o "WebGL2 no está disponible."** Activar la aceleración por hardware en
  el navegador o probar con otro.
- **El puerto 5173 está ocupado.** Cerrar el otro proceso o usar `npx vite --port 3000`.

## Créditos de los recursos

- `soldadito.png` adapta un personaje de [Tiny Battle](https://kenney.nl/assets/tiny-battle)
  de Kenney, con licencia CC0.
- `madera.png` deriva de `Wood_07-512x512.png` del [laboratorio de texturas del curso](https://github.com/jorge-codes/computer-graphics-usb/tree/0f72e75370ccb6a8d3c1cf5958c459aa64c4fc4e/ci4321-computer-graphics-i/lab/06_texture_webgl).
  De ahí también vienen `bush.png` y `camo.png`, que se usaban en la fase 2.
- El laboratorio indica que se desconoce el autor original de la textura de madera.
- Las texturas de partículas, bloques, plástico, alfombra, cerca y cielo se dibujan
  por código con Canvas 2D.
- `BoldPixels-white.png`: fuente BoldPixels, tomada del repositorio del curso.
- `power-cell.png` y `crosshair.png`: texturas propias, generadas con un script. El cielo
  anterior, `sky.png`, se conserva entre los archivos de la fase 2.
- FixedFunction (FF) v1.2: módulo de la materia.
- [gl-matrix](https://glmatrix.net/): matrices y vectores.
