---
name: brand-identity
description: Aplica la identidad visual de Meraki - paleta, tipografía, ilustración, textura y voz. Usar al empezar cualquier pieza y al revisar si un diseño pertenece a la marca.
---

# brand-identity

Marca activa: **ella es RUTH**, según su libro v1.2 (diciembre de 2026). Idea rectora: «La elegancia del criterio».

## Principios creativos
- Autoridad serena, curiosidad intelectual, cercanía selectiva. Evitar lujo vacío, estética motivacional genérica, adornos y plantillas repetidas.
- Que se reconozca por composición, tratamiento fotográfico y tipografía, no por una firma.
- Todo texto dirigido a la audiencia va en **usted**. Nunca mezclar con tú o vos.
- Una idea por pantalla. No repetir literalmente el gancho.
- Dibujos propios de línea en lugar de emojis.

## Procedimiento técnico
1. Color, desde `src/theme.ts`: Noir #171717, Soft Ivory #F4F0E8, Butter Yellow #F5E5A3, Deep Burgundy #702C40; complementos Stone #B7B0A5, Midnight Blue #20364F, Espresso #49382F.
2. Proporción orientativa: 55 % noir y marfil, 30 % amarillo y burgundy, 15 % complementos. Un color distintivo por pieza, o ambos en cantidades desiguales.
3. Contraste: noir o burgundy sobre amarillo; marfil o amarillo sobre burgundy. **Nunca texto amarillo sobre marfil.** Usar solo los pares de `tones`.
4. Tipografía: DM Sans lidera; Bodoni Moda es acento breve (ver `editorial-typography`).
5. Fotografía: monocromo editorial (retrato, autoridad) o cálido cinematográfico (procesos, vida diaria).
6. Las fotos del libro son referencias de terceros: no se publican ni se copian al repositorio.
7. No hay logotipo definitivo. Usar la etiqueta «ELLA ES RUTH» en DM Sans; no inventar una firma.

## Herramientas
`src/theme.ts`, `src/components/Card.tsx`, `src/components/Band.tsx`, `src/components/Art.tsx`.

## Criterios de aceptación
Lista del libro, antes de publicar:
- Un objetivo y una sola idea principal.
- Dos familias tipográficas y paleta aprobada.
- Se lee en móvil, respeta zonas seguras y usa usted.
- El encuadre preserva mirada y manos.
- Cada corte conserva frase e intención.
- Música, gráficos y tomas de apoyo refuerzan el contenido.
- Piel con textura y color coherente.
- Datos con fuente y licencias verificadas.
- Se reconocería sin logotipo.

## Pruebas
- `grep -rnE "#[0-9A-Fa-f]{6}" src --include=*.tsx` no devuelve resultados.
- Medir un píxel plano del MP4: Burgundy debe dar 702C40 con tolerancia de 2 por canal.

## Estado
Implementado y verificado en el reel piloto. El propio libro deja paleta y tipografías pendientes de validar con ese piloto.
