---
name: sound-design
description: Trata voz, música y mezcla final para video de Meraki - limpieza, música que baja bajo la voz y sonoridad para redes. Usar cuando la pieza tenga audio o necesite música.
---

# sound-design

## Principios creativos
- La voz es la protagonista. La música sostiene, no compite.
- Música y efectos solo si se piden para la pieza. Cada efecto acompaña algo que se ve (un fósforo, una puerta, un cambio de pantalla); ninguno decora.
- Música: jazz instrumental discreto, neoclásico, ambient o electrónica mínima, siempre con licencia.
- El silencio también es una decisión de montaje.
- La pieza funciona sin sonido y mejora con él.

## Procedimiento técnico
1. Comprobar la pista: `ffprobe -v error -select_streams a -show_streams -of json x.mp4`.
2. Ruido de fondo constante: `-af afftdn=nr=10`. Con más reducción la voz suena metálica.
3. Música original y efectos: definir `score` y `sfx` en `edit.json` (tipos en `src/lib/edit.ts`) y ejecutar `python3 scripts/soundtrack.py media/edit.json media`. Cada sección musical empieza en un corte; los efectos se sitúan en segundos del video final.
4. Mezcla y entrega: `npm run render -- media/edit.json out/reel.mp4 --music media/music.wav --sfx media/sfx.wav`. Nivela voz y música por separado, baja la música cuando hay voz, lleva todo a -14 LUFS y limita los picos. `--music-level` cambia la presencia de la música (-22 por defecto).
5. Comprobar lo que oirá un teléfono: filtrar por encima de 300 Hz. Un efecto solo grave desaparece en ese altavoz.
6. Transcribir la mezcla final con `scripts/transcribe.py`: si falta una palabra, algo la tapa.
7. Con música ajena, registrar origen y licencia. Sin licencia clara no se usa.

## Herramientas
FFmpeg (`loudnorm` para medir, `sidechaincompress`, `alimiter`, `afftdn`, `silencedetect`), `scripts/media.mjs`, `scripts/soundtrack.py`, FluidSynth con el banco FluidR3 GM (licencia MIT): `apt-get install fluidsynth fluid-soundfont-gm`.

## Criterios de aceptación
- -14 LUFS con tolerancia de 1 y pico real de -1 dBTP o menos.
- La música baja al menos 6 dB cuando entra la voz y queda entre 12 y 18 dB por debajo de ella.
- Ni una palabra tapada, ni un corte de respiración audible.
- Licencia registrada para cada pista ajena.

## Pruebas
- `npm test`: sonoridad, pico y atenuación medidos sobre audio sintético.
- Escucha humana en el altavoz del iPhone y con auriculares. Claude no puede oír: esta prueba no se da por hecha.

## Estado
Verificado por medición en el reel piloto: música, efectos, mezcla e inteligibilidad de la voz. Pendiente: escucha humana.
