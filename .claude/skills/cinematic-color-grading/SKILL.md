---
name: cinematic-color-grading
description: Corrige y gradúa color para video de Meraki - conversión HDR de iPhone a SDR, corrección base, LUT opcional y control de piel. Usar al tratar tomas de cámara o unificar material.
---

# cinematic-color-grading

## Principios creativos
- Primero corregir (exposición, balance), después graduar (intención).
- La piel manda: si el look la ensucia, baja la intensidad.
- Un look profesional, no un filtro: neutros suaves, saturación contenida, negros con detalle, altas luces suaves.
- Dos tratamientos: cálido cinematográfico y monocromo editorial. El monocromo marca un cambio de tono, no decora.
- Las tomas de una misma escena parecen de la misma cámara antes de aplicar estilo.

## Procedimiento técnico
1. Convertir a SDR con `node scripts/media.mjs normalize entrada salida`. El iPhone suele grabar en HDR (HLG); sin convertir, el color sale lavado. Para material de 720p, añadir `--restore` (ruido y nitidez moderados); para apoyo a 24 fps, `--conform` lo lleva a 30 sin repetir fotogramas (1,25x, sin audio).
2. Medir: `ffmpeg -hide_banner -i x.mp4 -vf signalstats,metadata=print:file=- -an -f null -` (YAVG luma media, SATAVG saturación).
3. Corregir balance y saturación: `node scripts/media.mjs correct entrada salida --red 0.95 --sat 0.87`. Esos valores sirvieron para una toma con luz rojiza; cada toma se mide.
4. Opcional, con un LUT propio: `node scripts/media.mjs grade entrada salida --lut look.cube --mix 0.4`.
5. Comparar antes y después del mismo fotograma, lado a lado, y mirar piel, blancos y negros.

## Herramientas
FFmpeg (`zscale`, `tonemap`, `lut3d`, `blend`, `signalstats`), `scripts/media.mjs`.

## Criterios de aceptación
- Salida etiquetada bt709 en matriz, primarios y transferencia.
- Un gris neutro sigue neutro si solo se cambia la saturación.
- Piel natural comparada con el original.
- Mismo número de fotogramas y mismo audio que la entrada.

## Pruebas
- `npm test`: conversión HLG a SDR, reducción de rojo, neutralidad del gris, intensidad del LUT, conteo de fotogramas.

## Estado
Verificado con material sintético y con tomas reales SDR y una HLG 4K de iPhone, que quedó oscura y se corrigió a mano (1,2x). Pendiente: Dolby Vision y distintos tonos de piel. No hay detección automática de piel.
