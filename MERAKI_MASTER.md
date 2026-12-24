# MERAKI MASTER

Documento central del proyecto. Última actualización: 24 de diciembre de 2026.

**Estado: dirección visual rehecha con el libro «ella es RUTH» v1.2; reel piloto aprobado el 22 de diciembre de 2026. Los dos siguientes, aprobados. Fase 2 (calidad de imagen y transiciones) aprobada: prueba con final en voz en off entregada, en espera de aprobación.**

## 1. Qué es
Un motor que recibe material desde el iPhone, propone una edición con criterio, la ejecuta en la nube y devuelve un MP4 validado para revisar y aprobar desde el mismo teléfono.

## 2. Requisitos
| Requisito | Estado |
|---|---|
| Render real de video vertical 1080x1920 en la nube | Verificado |
| Tipografía editorial, motion graphics, transiciones, acercamiento, subtítulos animados | Verificado en la prueba de concepto |
| Transcripción en español con tiempos por palabra, sin servicios externos | Verificado con voz sintética y con una toma real de 59 s; falta corrección humana del texto |
| Conversión HDR a SDR, LUT, mezcla y sonoridad | Sonoridad y normalización verificadas con una toma real SDR; HDR, LUT y música solo con material sintético |
| Control de calidad automático | Verificado, incluye caso de rechazo |
| Encargar y revisar desde iPhone | Implementado mediante Claude y una página privada; falta que una persona lo confirme en el teléfono |
| Montaje con tomas de cámara, reordenar tramos | Verificado con tres tomas reales de 57 a 104 s |
| Toma horizontal con aviso de voltear el celular | Verificado con una toma real |
| Música original y efectos sincronizados | Verificado por medición; falta escucha humana |
| Texto sin tapar cara ni manos | Verificado por medición en esas tomas |
| Títulos detrás de la persona, tomas de apoyo, transiciones por forma y por objeto | Verificado en una pieza; falta aprobación |
| Limpieza y nitidez moderadas para material de 720p | Implementado; no recupera detalle perdido |
| Final con voz en off grabada aparte: timbre y volumen igualados a la toma, escenas al ritmo de la voz | Verificado en una pieza (controles y transcripción); el ajuste se hizo a mano, sin script en el repositorio |
| Seguimiento suave del rostro | Pendiente: con 720p, acercar resta nitidez; requiere tomas 4K |
| Traer originales desde Google Drive | Bloqueado: el conector no descarga archivos de más de 10 MB |
| Subida directa de material, cola, biblioteca y aprobaciones en una app propia | Pendiente |
| Imagen a video generativa | Bloqueado: requiere elegir y autorizar un proveedor |

## 3. Arquitectura propuesta
```text
iPhone
  │  hoy: app de Claude (encargo, revisión)
  │  después: web app instalable (subir, revisar, aprobar)
  ▼
Control      encargos, versiones, aprobaciones      ← pendiente (Supabase, fase 3)
  │
  ├─ Almacén privado  originales, renders, enlaces que caducan   ← pendiente
  ▼
Cola de trabajos                                    ← pendiente
  ▼
Contenedor de proceso (Node + Python + FFmpeg + Chromium)
  1 ingesta      normalize: HDR→SDR, 30 fps, 9:16    verificado
  2 análisis     transcripción, pausas               verificado / receta
  3 dirección    Claude + .claude/skills             implementado
  4 composición  Remotion (src/)                     verificado
  5 acabado      LUT, voz y música                   verificado
  6 control      qc.mjs: informe + hoja              verificado
  ▼
MP4 + informe + hoja de contactos → aprobación humana
```

**Contrato entre módulos.** Cada etapa lee y escribe archivos: medios, `captions.json`, `zonas.json` y `edit.json` (plan de escenas). Así cada módulo se prueba, se reemplaza o se escala por separado, y el mismo contenedor sirve aquí, en un servidor propio o en una cola.

**Móvil.** El teléfono nunca procesa video: sube, mira y aprueba. Por eso la subida debe ser reanudable y directa al almacén, y la revisión usa una copia ligera.

**Dónde renderizar.** Un contenedor es suficiente: un reel de 61 s con toma tarda menos de 5 min en 4 CPU, control incluido. Remotion Lambda reparte el render y es más rápido, pero exige cuenta de AWS con costo; queda para cuando haya volumen.

### Estructura
```text
.claude/skills/   9 habilidades
src/              composición de Remotion: theme, components, lib, data
scripts/          doctor, render, qc, media, transcribe, subject_zones, check_overlap, matte, soundtrack, setup-asr
tests/            pruebas automáticas (material sintético generado al vuelo)
docs/             resultados técnicos y evidencia de la prueba
media/ out/       material y renders; ignorados por git
```

## 4. Integraciones oficiales de Remotion y Claude Code
| Integración | Qué aporta | Decisión |
|---|---|---|
| Habilidades oficiales (`npx remotion skills add`) | Buenas prácticas mantenidas por Remotion: subtítulos, transiciones, efectos, render | Leídas y aplicadas en esta fase. No copiadas al repositorio: ver D-04 |
| Servidor MCP de Remotion (`https://remotion.dev/mcp`) | Leer habilidades, gestionar licencia y miembros. **No renderiza** | No instalado; no hace falta |
| `@remotion/captions`, `fonts` | Formato de subtítulos, fuentes | En uso |
| `@remotion/whisper-webgpu` | Transcripción recomendada por Remotion | Descartado aquí: exige GPU |
| Remotion Lambda / Vercel Sandbox | Render en la nube | Pospuesto: servicios con costo |

Fuentes: [repositorio de habilidades](https://github.com/remotion-dev/skills), [documentación de habilidades](https://www.remotion.dev/docs/agents/skills), [MCP](https://www.remotion.dev/docs/agents/mcp), [comparación de render](https://remotion.dev/docs/compare-ssr), [licencia](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md). El sitio de Remotion está bloqueado en este entorno: sus páginas se consultaron mediante buscador; las habilidades y la licencia, directamente en sus archivos.

## 5. Dependencias
| Dependencia | Versión | Licencia / costo |
|---|---|---|
| Node.js | 22.18 o superior | Libre |
| FFmpeg / FFprobe | 6.1 | GPL; se usa como programa externo |
| Remotion y `@remotion/*` | 4.0.551 | Gratis para personas y empresas de hasta 3 personas. Con más, licencia de empresa de pago: [precios](https://www.remotion.dev/docs/license/pricing) |
| React | 19 | MIT |
| DM Sans, Bodoni Moda | Fontsource | OFL, uso comercial permitido |
| Chromium | Lo descarga Remotion o `MERAKI_BROWSER` | Libre |
| sherpa-onnx (opcional) | 2.0.4 | Apache 2.0 |
| FluidSynth y FluidR3 GM (música) | apt | LGPL 2.1 y MIT |
| MediaPipe (opcional) | 1.5.0 | Apache 2.0 |
| Modelo Parakeet TDT 0.6b v3 (opcional) | int8, 466 MB | CC BY 4.0: exige atribución a NVIDIA |

Ningún servicio de pago contratado. Ninguna credencial utilizada.

## 6. Decisiones
| ID | Decisión | Motivo |
|---|---|---|
| D-01 | Remotion para gráficos, FFmpeg para media | Texto y SVG con control total; FFmpeg es más rápido y fiable para color y audio |
| D-02 | Transcripción local con Parakeet v3 | Whisper base acertó el texto, pero el modelo disponible no daba tiempos por palabra. Además, el audio no sale de la máquina |
| D-03 | Fuentes dentro del paquete | El render no depende de la red |
| D-04 | No copiar las habilidades de Remotion | El repositorio es público y su copia no incluye archivo de licencia. Se instalan con un comando cuando se apruebe |
| D-05 | Ningún video en git, ni siquiera el propio | Repositorio público. Queda la hoja de contactos y el informe; el MP4 se regenera con `npm run render` |
| D-06 | Música original compuesta por código y efectos propios | Sin costo ni licencias de terceros; se adapta a los cortes de cada pieza |
| D-07 | Marca «ella es RUTH» en `src/theme.ts` | Libro v1.2. La primera prueba, no aprobada, se retiró |
| D-10 | Las tomas horizontales no se recortan a vertical | Se ven girando el teléfono; un aviso derecho lo indica los primeros 3 s |
| D-11 | Recorte de la persona con Robust Video Matting | Conserva el cabello. Modelo GPL-3.0: se usa como herramienta local y no se incluye en el repositorio |
| D-08 | Licencia gratuita de Remotion | Empresa de 2 personas; revisar si supera 3 |
| D-09 | El repositorio pasará a privado | Decidido; falta hacerlo en la configuración de GitHub |

## 7. Riesgos
| Riesgo | Respuesta |
|---|---|
| **El repositorio es público** | Recomendado: hacerlo privado antes de trabajar con clientes |
| Licencia de Remotion si la empresa supera 3 personas | Hoy son 2: cubierta por la licencia gratuita. Revisar si crece |
| La máquina actual es temporal y se borra | Almacén privado en la fase 3; mientras tanto, descargar cada entrega |
| Render probado con otra versión de Chromium que la propia de Remotion | Permitir `remotion.media` en la red del entorno |
| Archivos grandes de iPhone | Subida reanudable y límite por encargo |

## 8. Backlog priorizado
| Prioridad | Tarea | Fase | Depende de |
|---|---|---|---|
| P0 | Pasar el repositorio a privado | 1 | Titular de la cuenta |
| P1 | Escenas reutilizables con parámetros y tokens por cliente | 2 | Segundo cliente |
| P1 | Pruebas automáticas en cada cambio (GitHub Actions), sin material de clientes | 2 | Aprobación |
| P1 | Imagen de contenedor reproducible | 2 | Ninguna |
| P2 | Almacén, cola, versiones y aprobaciones | 3 | Supabase y sus claves, por canal seguro |
| P2 | Web app para iPhone | 3 | Lo anterior |
| P3 | Imagen a video generativa | 4 | Proveedor y presupuesto |
| P3 | Render distribuido | 4 | Volumen real |

## 9. Próximas acciones
1. Revisar la prueba de la fase 2.
2. Pasar el repositorio a privado.
3. Resolver la llegada de originales de cámara sin comprimir.
