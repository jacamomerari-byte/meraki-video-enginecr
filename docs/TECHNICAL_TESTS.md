# Pruebas técnicas — fase 1

Ejecutadas el 22 de diciembre de 2026 en un contenedor Linux x86_64 con 4 CPU, 16 GB de RAM y sin GPU.

## Auditoría inicial
- Repositorio público con un solo commit: `README.md` y `.gitignore`. Sin código previo ni CLAUDE.md.
- Rama de trabajo: `claude/modest-dirac-7wytsi`. `main` no se tocó.

## Herramientas
| Herramienta | Resultado | Evidencia |
|---|---|---|
| Node.js | Verificado | 22.24.0 |
| Python | Verificado | 3.13.18 |
| FFmpeg / FFprobe | Verificado | 6.1.1; codifica H.264 y AAC; filtros HDR, LUT, sonoridad y detección presentes |
| Chromium | Verificado | Headless Shell preinstalado; abre y renderiza la composición |
| Navegador propio de Remotion | Bloqueado | La red no permite `remotion.media`. Se usa el preinstalado con `MERAKI_BROWSER` |
| Remotion | Verificado | 4.0.551; 300 fotogramas renderizados |
| Whisper base (sherpa-onnx) | Verificado en parte | Texto correcto, sin tiempos por palabra. Descartado |
| Parakeet v3 (sherpa-onnx 2.0.4) | Verificado | 17 de 17 palabras con tiempos; audio de 7,1 s en 2,7 s, carga incluida |
| Hugging Face, remotion.dev | Bloqueados por la red | No hicieron falta |

El audio de la transcripción fue una voz sintética limpia en español mexicano. **No demuestra** el rendimiento con voz humana, ruido o acento costarricense.

## Pruebas automáticas
`npm test`: 20 de 20. Cubren paginación de subtítulos, HDR (HLG) a SDR, encuadre explícito, LUT, sonoridad y atenuación de música, acercamiento sobre imagen fija, protección del original, rechazo de entregas defectuosas y estructura de las 9 habilidades.

Las pruebas encontraron dos defectos reales en la mezcla, ya corregidos: la atenuación dependía del volumen de grabación, y `loudnorm` se quedaba en -15,5 LUFS con picos altos.

## Toma real
Un video vertical de 59 s con voz humana, procesado fuera de git. El original quedó intacto (mismo SHA-256).

| Medida | Entrada | Salida |
|---|---|---|
| Imagen | 720x1280, SDR, fps variable | 1080x1920, 30 fps constantes |
| Sonoridad | -19,4 LUFS, pico -0,6 dBTP | -14,2 LUFS, pico -2,0 dBTP |
| Control de calidad | | Todos los criterios pasan |
| Transcripción | | 133 palabras con tiempos; sin cotejar a oído |

Ampliar de 720 a 1080 no añade detalle: conviene pedir el archivo original de cámara.

## Prueba de concepto
Informe completo: [poc/qc-report.json](poc/qc-report.json) · Hoja: [poc/contact-sheet.jpg](poc/contact-sheet.jpg)

| Medida (FFprobe / FFmpeg) | Valor |
|---|---|
| Formato | 1080x1920, 30 fps, 300 fotogramas, 10,000 s |
| Códec | H.264 High, yuv420p, bt709 |
| Tamaño | 9,3 MB, 7,4 Mbps |
| Inicio rápido, decodificación, negros, congelados | Correctos |
| Audio | Sin pista, intencional |
| SHA-256 del MP4 entregado | `f57774993fb905c0c459a3f4a1f684db34a80c33ce34160fa2ea49a8a9dad5db` |

| Elemento pedido | Dónde verlo |
|---|---|
| Composición tipográfica editorial | 0:00 – 0:03 |
| Motion graphics propios | Toda la pieza: cuchara, gota, ondas y huella |
| Transición fluida | 0:02,7 – 0:03,6 (la miel se derrama) |
| Pantalla monocromática | 0:03,6 – 0:06 |
| Efecto de acercamiento | 0:05,7 – 0:06,5 (la cámara entra en la gota) |
| Subtítulos animados | 0:00,6 – 0:09 |

Defectos vistos al inspeccionar fotogramas y corregidos: inicio vacío, descendente de la «p» cortado, hilo de miel sobre el subtítulo, conector huérfano y casi 1 s vacío tras el acercamiento.

## Sin verificar
- Reproducción en un iPhone físico y revisión del movimiento a velocidad real por una persona. Claude inspeccionó fotogramas, no video en movimiento.
- Escucha humana de la mezcla.
- Toma HDR original de iPhone; la probada ya venía convertida a SDR.
