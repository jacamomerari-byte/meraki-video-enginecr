# MERAKI VIDEO ENGINE

Sistema de edición audiovisual asistida por IA, operado desde iPhone y ejecutado en la nube. Estado, decisiones y backlog: `MERAKI_MASTER.md`. Leerlo al empezar y actualizarlo al terminar.

## Reglas obligatorias
- No simular funciones ni resultados. Usar solo cuatro estados: **implementado**, **verificado** (con prueba ejecutada), **pendiente**, **bloqueado** (con causa).
- No contratar ni instalar servicios de pago sin autorización expresa.
- No solicitar todavía claves privadas de Supabase.
- No modificar ELLA OS ni ningún otro repositorio.
- No guardar credenciales en git.
- No subir material de clientes: ni video, ni audio, ni fotos, ni transcripciones. **Este repositorio es público.** El material va en `media/` y los renders en `out/`, ambos ignorados.
- Trabajar en una rama. No fusionar a `main` sin aprobación.
- Detenerse al final de cada fase y esperar aprobación.

## Comandos
| Acción | Comando |
|---|---|
| Instalar | `npm ci` |
| Diagnóstico del entorno | `npm run doctor` |
| Tipos y pruebas | `npm run typecheck && npm test` |
| Renderizar la muestra de marca | `npm run render` (salida en `out/`) |
| Renderizar un reel | `npm run render -- media/edit.json out/reel.mp4` |
| Instalar transcripción | `npm run setup:asr` |
| Operaciones de media | `node scripts/media.mjs` (ver cabecera) |

En redes que bloquean `remotion.media`, definir antes el navegador:
`export MERAKI_BROWSER=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell)`

## Forma de trabajo
1. Usar la habilidad que corresponda de `.claude/skills/`. Orden habitual: `strategic-video-editing`, `brand-identity`, las de oficio y `quality-control`.
2. No declarar terminada una pieza sin `qc.mjs` en verde **y** fotogramas inspeccionados.
3. Los originales no se modifican nunca.
4. Al entregar, enviar el MP4 y la hoja de contactos de forma visible desde el iPhone.

## Convenciones técnicas
- Entrega: 1080x1920, 30 fps, H.264 yuv420p, bt709; con audio, -14 LUFS y pico de -1 dBTP o menos.
- Animación solo con `useCurrentFrame()`; nada de CSS animado ni aleatoriedad sin semilla.
- Marca: ella es RUTH. Color y tipografía solo desde `src/theme.ts`; textos a la audiencia en usted.
- El plan de cada pieza (`edit.json`) y su transcripción son privados: van en `media/`.
- Todos los paquetes `remotion` y `@remotion/*` en la misma versión exacta.
- Textos en español con ortografía completa; identificadores de código en inglés.
