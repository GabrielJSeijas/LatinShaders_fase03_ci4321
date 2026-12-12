# Qué mostrar y decir en el video (parte A)

1. **Temática.** Patio de juguetes: bloques, globos, tanque de plástico y pelota.
2. **El núcleo** (`sistema.ts`). Un solo sistema, cada efecto es otra configuración. Arreglo
   fijo de partículas que se reutilizan, sin crear objetos en cada cuadro. Acumulador para la
   salida por segundo. Gancho `onUpdate` (los papelitos lo usan para rebotar).
3. **Billboard esférico** (`administrador.ts`, `drawSystem`). Las columnas de la matriz
   modelo son derecha, arriba y adelante de la cámara, sacadas de las filas de la matriz de
   vista. El de los arbustos es cilíndrico: solo gira en Y, así que visto desde arriba hay que
   inclinarlo aparte. Mostrarlo cambiando de cámara con C.
4. **Estado de dibujo.** Sin luz, con textura y blending. Se apaga la escritura de
   profundidad porque FF no tiene prueba de alfa: lo transparente de un cuadrado taparía a las
   partículas de atrás. Aditivo para lo que brilla, alpha ordenado para humo y confeti.
5. **Ráfagas** (`rafagas.ts`). Disparo (Espacio), globo (acertar o E) y el tanque (tiro
   vertical). Se detectan mirando el estado, comparando con el cuadro anterior.
6. **Estelas** (`estelas.ts`). Humo cada 0.22 unidades recorridas, no por cuadros. Mostrar con
   `?fps=30` que se ve igual.
7. **Easing** (`easing.ts`).
   - `easeOutCubic`: el destello y el humo crecen rápido y frenan.
   - `easeInCubic`: las partículas se mantienen visibles y se apagan al final.
   - `easeOutBounce`: las estrellitas del globo crecen rebotando.
   - `easeInOutSine`: cambio de cámara con C.
8. **Retoque de apariencia.** Texturas por código. Cada cara de un bloque tiene una textura
   con su misma proporción y se dibuja con `drawElements` y un desplazamiento, así la letra no
   se estira y la colisión no cambia.

## Dificultades y soluciones

- En primera persona la cámara está en la punta del cañón: el destello va más adelante y más
  pequeño, y no se pone humo pegado a la cámara.
- Las partículas que salen en un mismo cuadro quedaban amontonadas: cada una se adelanta la
  fracción de cuadro que le toca.
- Las cajas no son cubos y las letras salían estiradas: una textura por proporción de cara.
- Al mezclar el vector "arriba" entre dos cámaras puede quedar paralelo a la mirada: en ese
  caso se usa el de la cámara nueva.
- Límite conocido: una partícula detrás de un arbusto se dibuja encima de él.
