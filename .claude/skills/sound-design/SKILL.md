---
name: sound-design
description: Trata voz, música y mezcla final para video de Meraki - limpieza, música que baja bajo la voz y sonoridad para redes. Usar cuando la pieza tenga audio o necesite música.
---

# sound-design

## Principios creativos
- La voz es la protagonista. La música sostiene, no compite.
- Sin efectos de sonido por defecto. El libro admite un gesto suave en un cambio relevante; se usa solo si se pide.
- Música: jazz instrumental discreto, neoclásico, ambient o electrónica mínima, siempre con licencia.
- El silencio también es una decisión de montaje.
- La pieza funciona sin sonido y mejora con él.

## Procedimiento técnico
1. Comprobar la pista: `ffprobe -v error -select_streams a -show_streams -of json x.mp4`.
2. Ruido de fondo constante: `-af afftdn=nr=10`. Con más reducción la voz suena metálica.
3. Mezcla y entrega: `node scripts/media.mjs master entrada salida [--music media/tema.wav]`. Nivela voz y música por separado, atenúa la música cuando hay voz, lleva todo a -14 LUFS y limita los picos.
4. La música se repite hasta cubrir la voz: elegir un tema cuyo final enlace con el inicio, o uno más largo.
5. Registrar origen y licencia de cada tema en el encargo. Sin licencia clara no se usa.

## Herramientas
FFmpeg (`loudnorm` para medir, `sidechaincompress`, `alimiter`, `afftdn`, `silencedetect`), `scripts/media.mjs`.

## Criterios de aceptación
- -14 LUFS con tolerancia de 1 y pico real de -1 dBTP o menos.
- La música baja al menos 6 dB cuando entra la voz.
- Ni una palabra tapada, ni un corte de respiración audible.
- Licencia registrada para cada pista ajena.

## Pruebas
- `npm test`: sonoridad, pico y atenuación medidos sobre audio sintético.
- Escucha humana en el altavoz del iPhone y con auriculares. Claude no puede oír: esta prueba no se da por hecha.

## Estado
Verificado por medición: mezcla y sonoridad. Pendiente: escucha humana, biblioteca musical con licencia. El reel piloto lleva solo voz: aún no hay música con licencia.
