---
name: motion-graphics
description: Diseña y anima gráficos originales en Remotion para Meraki - ilustración vectorial, transiciones, acercamientos y pantallas de fondo completo. Usar al crear o modificar escenas en src/scenes o componentes animados.
---

# motion-graphics

## Principios creativos
- El gráfico cuenta algo: en la prueba, cuchara de miel, gota y huella son una sola cadena causal.
- Ilustración propia en SVG. Sin emojis, sin iconos de catálogo, sin plantillas reconocibles.
- Un protagonista por escena. El resto acompaña con menos contraste y menos movimiento.
- La transición nace de la escena (la miel se derrama, la cámara entra en la gota), no de un efecto añadido.
- Entradas rápidas que frenan; salidas más cortas que las entradas; siempre queda una deriva mínima.

## Procedimiento técnico
1. Animar solo con `useCurrentFrame()`. Prohibido `transition`/`animation` de CSS, `Date.now()` y `Math.random()`: el render no sería reproducible.
2. Usar `tween()` y `ease` de `src/lib/anim.ts` (interpolación acotada). Colores y tipografía solo desde `src/theme.ts`.
3. Transición propia: presentación de `@remotion/transitions` como `src/components/LiquidWipe.tsx`.
4. Acercamiento que atraviesa un objeto: escalar el grupo SVG, no el contenedor HTML, para mantener el borde nítido; crecer de forma exponencial (`Math.pow(final, progreso)`); cortar cuando la forma cubre las cuatro esquinas.
5. Pantalla monocromática: una familia tonal, de claro a oscuro, sin acento ajeno.
6. Revisar fotogramas clave antes del render completo: `npx remotion render src/index.ts MerakiPoc out/frames --frames=0,94,190 --image-format=png`.

## Herramientas
Remotion 4, SVG, `@remotion/transitions`. Las guías oficiales de Remotion para agentes son opcionales (ver decisión D-04 en `MERAKI_MASTER.md`).

## Criterios de aceptación
- El fotograma 0 tiene contenido visible.
- No hay cuadro vacío de más de 8 fotogramas entre escenas.
- El borde de toda forma ampliada se ve nítido a tamaño real.
- Nada importante sale de la zona segura (`safe` en `src/theme.ts`).
- Dos renders de la misma versión muestran lo mismo.

## Pruebas
- `npm run typecheck` y `npm run render`.
- Extraer fotogramas consecutivos alrededor de cada corte y mirarlos.

## Estado
Verificado: texto con máscara, transición líquida, acercamiento por la gota, anillos generativos, eje de peso variable. Pendiente: biblioteca de escenas reutilizables con parámetros.
