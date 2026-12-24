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
`npm test`: 25 de 25. Cubren paginación y traslado de subtítulos al reordenar, validación del plan de escenas, HDR (HLG) a SDR, encuadre explícito, balance de color, LUT, sonoridad, atenuación de música y efectos, imagen fija, protección del original, rechazo de entregas defectuosas y las 9 habilidades.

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

## Primera prueba de concepto
Render de 10 s que pasó el control técnico. La dirección visual no fue aprobada y se retiró del código; queda en el historial de git.

## Reel piloto con marca «ella es RUTH»
| Medida | Valor |
|---|---|
| Formato | 1080x1920, 30 fps, 1831 fotogramas, H.264 yuv420p bt709, AAC |
| Control de calidad | Todos los criterios pasan |
| Cruces de subtítulo con cara o manos | 0 en 1386 fotogramas |
| Color de marca medido en el MP4 | Burgundy 712D41 frente a 702C40 |

El control detectó tres pantallas inmóviles y un roce de 1 px con el cabello; ambos se corrigieron en el diseño. La inspección visual encontró además un cruce del subtítulo con el título mientras la franja se movía, que el control no detectaba; ahora el subtítulo se oculta en ese movimiento y hay una prueba que lo cubre.

## Transcripción de tomas largas
Con un audio de 104 s, el modelo confundió español con inglés. `transcribe.py` ahora divide en las pausas y repite los tramos sospechosos. El texto final se contrastó con otros dos modelos fijados en español. Una cifra mal oída se corrigió así.

## Sin verificar
- Reproducción en un iPhone físico y revisión del movimiento a velocidad real por una persona. Claude inspeccionó fotogramas, no video en movimiento.
- Escucha humana de la mezcla.
- Toma HDR original de iPhone; la probada ya venía convertida a SDR.
