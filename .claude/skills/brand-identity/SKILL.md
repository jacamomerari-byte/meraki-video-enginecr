---
name: brand-identity
description: Aplica la identidad visual de Meraki - paleta, tipografía, ilustración, textura y voz. Usar al empezar cualquier pieza y al revisar si un diseño pertenece a la marca.
---

# brand-identity

## Principios creativos
- Elegante, cálida y artesanal. Se reconoce sin ver el logotipo.
- Paleta: negro, beige, blanco y mieles. Ningún color ajeno sin una razón escrita.
- Ilustración en lugar de emojis. Formas orgánicas: gota, trazo, anillo, huella.
- Textura fina de grano; nada de brillos plásticos ni degradados de moda.
- Voz cercana y precisa, sin superlativos.

## Procedimiento técnico
1. Los valores viven en `src/theme.ts`. Ningún componente escribe un color a mano.
2. Combinaciones de partida: tinta sobre beige, miel 700 sobre beige, miel 950 sobre miel 500, blanco sobre tinta, miel 300 sobre tinta. Miel 700 sobre miel 500 solo para palabras gigantes decorativas.
3. Cliente nuevo: crear su propio archivo de tokens; no mezclar marcas ni sobrescribir la de Meraki.
4. Logotipo: usar el archivo oficial. Nunca redibujarlo ni inventarlo.

## Herramientas
`src/theme.ts`, `src/components/Grain.tsx`, habilidades `editorial-typography` y `motion-graphics`.

## Criterios de aceptación
- `grep -rnE "#[0-9A-Fa-f]{6}" src --include=*.tsx` no devuelve resultados.
- Dos familias tipográficas como máximo.
- Un fotograma cualquiera, sin texto, sigue pareciendo Meraki.

## Pruebas
- El comando anterior.
- Colocar la hoja de contactos junto a una pieza aprobada y comparar.

## Estado
Los tokens actuales son provisionales y **no están aprobados**. No usarlos en una entrega: faltan el manual, el logotipo y las fuentes oficiales. «Meraki» en la prueba es texto compuesto, no el logotipo.
