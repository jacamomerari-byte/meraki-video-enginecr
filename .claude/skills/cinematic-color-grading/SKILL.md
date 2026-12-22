---
name: cinematic-color-grading
description: Corrige y gradúa color para video de Meraki - conversión HDR de iPhone a SDR, corrección base, LUT cálida de la casa y control de piel. Usar al tratar tomas de cámara o unificar material.
---

# cinematic-color-grading

## Principios creativos
- Primero corregir (exposición, balance), después graduar (intención).
- La piel manda: si el look la ensucia, baja la intensidad.
- Calidez de miel en los medios; negros y blancos neutros.
- Las tomas de una misma escena parecen de la misma cámara antes de aplicar estilo.

## Procedimiento técnico
1. Convertir a SDR con `node scripts/media.mjs normalize entrada salida`. El iPhone suele grabar en HDR (HLG); sin convertir, el color sale lavado.
2. Medir: `ffmpeg -hide_banner -i x.mp4 -vf signalstats,metadata=print:file=- -an -f null -` (YAVG luma media, SATAVG saturación).
3. Generar el look: `node scripts/media.mjs lut out/miel.cube`.
4. Aplicar con intensidad: `node scripts/media.mjs grade entrada salida --lut out/miel.cube --mix 0.4`. Con personas, empezar entre 0.3 y 0.5.
5. Comparar antes y después del mismo fotograma, lado a lado, y mirar piel, blancos y negros.

## Herramientas
FFmpeg (`zscale`, `tonemap`, `lut3d`, `blend`, `signalstats`), `scripts/media.mjs`.

## Criterios de aceptación
- Salida etiquetada bt709 en matriz, primarios y transferencia.
- Negro puro y blanco puro siguen neutros.
- Piel natural comparada con el original.
- Mismo número de fotogramas y mismo audio que la entrada.

## Pruebas
- `npm test`: conversión HLG a SDR, calidez de los medios, neutralidad de extremos, conteo de fotogramas.

## Estado
Verificado con material sintético. Pendiente: validar con tomas reales de iPhone (incluido Dolby Vision) y con distintos tonos de piel. No hay detección automática de piel.
