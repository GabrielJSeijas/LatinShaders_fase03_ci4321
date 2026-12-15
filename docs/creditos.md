# Créditos de los recursos de la fase 3

## Imágenes adaptadas

- **Soldadito verde.** Partimos de un personaje de [Tiny Battle](https://kenney.nl/assets/tiny-battle)
  de Kenney. Usamos la [hoja de sprites](https://github.com/atrus6/kenney_tiny_battle_assets/blob/f8a9d1df15a1d93e811977df361655263f442c00/addons/kenney_tiny_battle_assets/tilemap_packed.png)
  publicada con [licencia CC0 1.0](https://github.com/atrus6/kenney_tiny_battle_assets/blob/f8a9d1df15a1d93e811977df361655263f442c00/LICENSE).
  Recortamos los 16 × 16 píxeles que empiezan en (272, 96), contando desde la esquina
  superior izquierda. Ampliamos el dibujo al doble, cambiamos la paleta a tonos verdes
  y redibujamos el saludo, la cara y la base. El resultado es [soldadito.png](../src/textures/soldadito.png).
- **Madera del piso.** Reutilizamos [Wood_07-512x512.png](../src/textures/Wood_07-512x512.png)
  del [laboratorio de texturas de CI4321](https://github.com/jorge-codes/computer-graphics-usb/tree/0f72e75370ccb6a8d3c1cf5958c459aa64c4fc4e/ci4321-computer-graphics-i/lab/06_texture_webgl).
  El curso indica que se desconoce el autor original. Giramos la veta 90°, redujimos la
  imagen a 128 × 128 píxeles y agrupamos los valores de brillo en seis tonos de madera.
  Añadimos las juntas de las tablas y guardamos el resultado en [madera.png](../src/textures/madera.png).

## Texturas dibujadas por código

| Recurso | Autor | Origen |
| --- | --- | --- |
| Texturas de partículas (círculo, estrella, papelito) | El equipo | `src/particles/texturas.ts`, canvas 2D |
| Hoja, gota y luz de luciérnaga | El equipo con asistencia de IA | `src/particles/texturas.ts`, Canvas 2D con trazos y degradados |
| Bloques de madera, plástico y calcomanía de estrella | El equipo | `src/render/toyTextures.ts`, canvas 2D |
| Alfombra, sombras y cerca | El equipo | `src/render/patio.ts`, canvas 2D |
| Nubes y colinas | El equipo | `src/render/skybox.ts`, canvas 2D |

Usamos asistencia de IA para programar las texturas del patio y del tanque y adaptar los dos PNG.
Las letras de los bloques usan Arial Black o Arial y los números de la alfombra usan Arial.
Los créditos de las texturas de la fase 2 están al final del README.
