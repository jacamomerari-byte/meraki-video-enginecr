---
name: strategic-video-editing
description: Planifica y ejecuta la edición de un video o reel de Meraki - gancho, estructura, ritmo, cortes y plan de escenas. Usar al recibir material bruto, un guion o un encargo de edición, antes de cualquier otra habilidad del motor.
---

# strategic-video-editing

## Principios creativos
- Cada pieza tiene una sola idea. Si un plano no la hace avanzar, sobra.
- El primer fotograma ya comunica: nada de fundidos desde vacío. El gancho se entiende sin sonido.
- Se corta por intención (cambio de idea, gesto, respiración), no por metrónomo.
- Las escenas gráficas de fondo completo se intercalan con las tomas; no se apila texto encima de todo.
- Por defecto se respeta la duración del original. Recortar es una propuesta que se aprueba, no un hecho consumado.

## Procedimiento técnico
1. Copiar el original a `media/` (ignorado por git) y dejarlo intacto. Inspeccionar: `ffprobe -v error -show_streams -show_format -of json media/x.mov`.
2. Normalizar: `node scripts/media.mjs normalize media/x.mov media/x.norm.mp4`. Convierte HDR a SDR y fija 30 fps. Si no es 9:16 exige `--fit crop` o `--fit pad`: decidirlo mirando el encuadre.
3. Transcribir: `.venv/bin/python scripts/transcribe.py media/x.norm.mp4 media/x.captions.json --model .models/parakeet-tdt-0.6b-v3-int8`.
4. Localizar pausas: `ffmpeg -hide_banner -i media/x.norm.mp4 -af silencedetect=n=-35dB:d=0.5 -f null -`.
5. Medir cara y manos: `python scripts/subject_zones.py toma.mp4 zonas.json --models .models/mediapipe`. Mirar además un fotograma por segundo.
6. Escribir `media/edit.json` (tipos en `src/lib/edit.ts`): `clips` con los tramos en su nuevo orden, `scenes`, `accents` y `tail`. Cortar en silencio real: mirar la forma de onda, los tiempos del transcriptor se desvían hasta 0,2 s.
7. Toma horizontal guardada dentro de un video vertical: girarla con FFmpeg (`transpose=2`) y usar `layout: "landscape"` con `turnNotice` (unos 3 s). El motor la devuelve a su posición y muestra el aviso de voltear el celular.
8. Renderizar y validar: `npm run render -- media/edit.json out/reel.mp4`.
8. Pasar a `quality-control`.

## Herramientas
FFmpeg, FFprobe, `scripts/media.mjs`, `scripts/transcribe.py`, `scripts/subject_zones.py`, Remotion.

## Criterios de aceptación
- La idea central cabe en una frase y el gancho aparece antes de 2 s.
- Cada escena del plan tiene función y motivo de corte.
- Ningún gráfico ni texto cubre cara o manos.
- La duración coincide con el plan; si hubo recorte, fue aprobado.
- El original no cambió (mismo `sha256sum` antes y después).

## Pruebas
- `npm test`: normalización HDR, encuadre explícito, protección del original.
- Leer solo la hoja de contactos: la historia debe entenderse sin audio.

## Estado
Verificado con tres tomas reales, una horizontal: normalización, transcripción, reordenamiento, montaje y control. Pendiente: que el motor proponga el plan de escenas por sí solo; hoy lo escribe Claude.
