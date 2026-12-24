---
name: quality-control
description: Valida técnica y visualmente toda entrega de video de Meraki antes de mostrarla. Usar siempre después de un render y antes de afirmar que una pieza está terminada.
---

# quality-control

## Principios
- Un render sin inspección no está terminado.
- Se informa lo medido, no lo supuesto. Lo que no se probó se declara.
- La medición encuentra defectos técnicos; la mirada, los creativos. Hacen falta ambas.
- Un control que nunca falla no controla: existe una prueba que confirma que rechaza archivos malos.

## Procedimiento técnico
1. `npm run render` renderiza y valida. Para un archivo existente: `node scripts/qc.mjs video.mp4 --seconds 10`. Con toma, añadir `scripts/check_overlap.mjs`.
2. Leer el informe `*.qc.json` y mirar la hoja `*.sheet.jpg`.
3. Extraer a tamaño real el primer fotograma, uno en reposo por escena y varios alrededor de cada corte: `ffmpeg -ss 6.3 -i video.mp4 -frames:v 1 out/f.png`.
4. Corregir, volver a renderizar y repetir. No ajustar un umbral para aprobar una pieza.
5. Entregar con la lista de lo verificado y lo no verificado.

## Herramientas
FFprobe, FFmpeg (`blackdetect`, `freezedetect`, `loudnorm`), `scripts/qc.mjs`, `scripts/doctor.mjs`.

## Criterios de aceptación
- `qc.mjs` termina con código 0: 1080x1920, 30 fps, H.264 yuv420p, bt709, duración exacta, inicio rápido, decodificación limpia, sin negros ni congelados, sonoridad correcta si hay audio.
- Texto completo, legible y dentro de la zona segura.
- Cara y manos libres.
- Sin palabras repetidas ni faltas de ortografía.
- Vista en un iPhone real por una persona.

## Pruebas
- `npm test` incluye un video defectuoso que debe ser rechazado.

## Estado
Verificado. Limitación: el control no detecta por sí solo textos fuera de margen, faltas de ortografía.
