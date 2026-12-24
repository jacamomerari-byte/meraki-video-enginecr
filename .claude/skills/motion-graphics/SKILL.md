---
name: motion-graphics
description: Diseña y anima gráficos originales en Remotion para Meraki - ilustración vectorial, transiciones, acercamientos y pantallas de fondo completo. Usar al crear o modificar escenas o componentes animados.
---

# motion-graphics

## Principios creativos
- Movimiento con una razón: cada animación responde a una palabra o cambio de idea.
- Ritmo antes que efectos. Sin rebotes ni efectos elásticos.
- Las escenas de fondo pleno y las franjas se intercalan con la toma; no se apila texto sobre la persona.
- Dibujos propios, de línea y pocos elementos. Sin emojis ni marcas ajenas (tampoco el logotipo de WhatsApp).

## Procedimiento técnico
1. Elegir el tipo de escena en `edit.json`:
   - `card`: pantalla de pausa, 1 a 2 s o lo que exija la lectura, con corte limpio.
   - `band`: título y dibujo arriba, toma completa enmarcada abajo. No recorta manos.
   - `video`: toma completa, con `zoom` opcional (1.04 a 1.10) y `mono`.
   - `depth`: título entre el fondo y la persona. El recorte sale de `scripts/matte.py`. Texto claro sobre follaje, oscuro sobre cielo; comprobar que la palabra se lee aunque la cabeza tape una parte.
   - `broll`: toma de apoyo sin audio, 2 a 3 s, colocada sobre la frase que ilustra. Con pantallas llenas de texto, `veil` pone un fondo sólido tras el subtítulo. Con `tone`, una toma horizontal o 4:5 va entera sobre color. Antes de usar una grabación de pantalla, recortar marcadores, notificaciones, montos y nombres de clientes reales.
   - Entrada opcional con `enter` (`src/lib/enter.ts`): `iris` nace de un círculo ya dibujado o de una esquina baja, y `expand` hace crecer la ventana de una franja con `stay`. Solo donde haya una forma u objeto que las justifique; lo demás, corte.
2. Dibujos disponibles en `src/components/Art.tsx`: `match`, `store`, `talk`, `align`, `formats`, `budgets`, `bag`, `funnel`, `plates`, `cargo`, `contrast`, `hub`, `tower`, `pieces`, `route`. Los nuevos usan un lienzo de 300x400 y trazo que se dibuja.
3. Animar solo con `useCurrentFrame()` y `tween()` de `src/lib/anim.ts`. Prohibido CSS animado, `Date.now()` y `Math.random()`.
4. Sincronizar cada `at` con el inicio de la palabra en `captions.json`, pasado al tiempo final.
5. El acercamiento se ancla a la altura del cabello para no empujar la cabeza hacia el subtítulo.
6. Revisar fotogramas antes del render completo: `npx remotion render src/index.ts Reel out/stills --props=media/edit.json --frames=0,90 --image-format=jpeg`.

## Herramientas
Remotion 4, SVG, `src/components/Card.tsx`, `src/components/Band.tsx`, `src/components/Footage.tsx`.

## Criterios de aceptación
- El fotograma 0 tiene contenido.
- Transiciones de 150 a 600 ms que no tapan una frase. La cara es lo último que cubren.
- Ninguna pantalla inmóvil más de 1 s.
- La voz continúa sin salto bajo cada pantalla.

## Pruebas
- `npm test` rechaza escenas solapadas o fuera de rango.
- `scripts/qc.mjs` detecta pantallas congeladas.

## Estado
Verificado en cuatro reels; `depth`, `broll`, `iris` y `expand`, en uno. Pendiente: collage de fotos de apoyo.
