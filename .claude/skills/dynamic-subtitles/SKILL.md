---
name: dynamic-subtitles
description: Genera, corrige y anima subtítulos por palabra en español para video de Meraki. Usar al transcribir voz, sincronizar texto o diseñar el estilo de subtítulos.
---

# dynamic-subtitles

## Principios creativos
- El subtítulo acompaña la voz: sereno, legible, sin rebotes ni colores chillones.
- Se corta por sentido. Un conector («en», «de», «y») viaja con la frase que introduce.
- Cada palabra aparece cuando se dice. Una palabra clave puede ir en Bodoni cursiva.
- Ortografía completa: tildes, signos de apertura y nombres propios revisados.

## Procedimiento técnico
1. Instalar una vez: `npm run setup:asr` (descarga 466 MB; gratis, sin cuenta).
2. Transcribir: `.venv/bin/python scripts/transcribe.py entrada.mp4 captions.json --model .models/parakeet-tdt-0.6b-v3-int8`. Todo ocurre en la máquina; el audio no se envía a terceros. Límite: 60 s por archivo.
3. Corregir el texto a mano contra el audio sin tocar los tiempos. El JSON usa el formato `Caption` de `@remotion/captions`: cada `text` empieza con un espacio.
4. Referenciar el archivo en `edit.json` con `captionsSrc`; las palabras destacadas van en `accents`. Los tiempos se conservan del original y el motor los traslada al nuevo orden.
5. Posición: una línea entre y 188 y 276, sobre la cabeza. Se mide antes con `scripts/subject_zones.py` y se comprueba con `node scripts/check_overlap.mjs edit.json captions.json zonas.json`. Otra toma puede exigir otra posición.

## Herramientas
sherpa-onnx con Parakeet TDT 0.6b v3 (CC BY 4.0, atribución a NVIDIA), `@remotion/captions`, `src/lib/captions.ts`, `src/components/Subtitles.tsx`.

## Criterios de aceptación
- 20 caracteres por segundo como máximo y una línea por página cuando sea posible.
- Desfase con la voz menor de 100 ms al revisarlo a ojo y oído.
- Cero errores ortográficos.
- No cubre cara, manos ni titulares.

## Pruebas
- `npm test`: paginación, conectores y traslado de tiempos al reordenar.
- `scripts/check_overlap.mjs`: cero cruces con cara y manos.
- Transcribir un audio de texto conocido y comparar palabra por palabra.

## Estado
Verificado: animación, y transcripción de una voz sintética en español mexicano de 7 s (17 de 17 palabras); una toma real de 59 s dio texto coherente, sin cotejar a oído. Pendiente: cotejo humano, ruido, archivos de más de 60 s. El fin de cada palabra se aproxima con el inicio de la siguiente, así que una pausa alarga la palabra previa.
