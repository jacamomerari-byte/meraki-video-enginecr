---
name: editorial-typography
description: Compone tipografía editorial para video vertical de Meraki - jerarquía, escala, fuentes variables y titulares animados. Usar al colocar cualquier texto en pantalla que no sea subtítulo.
---

# editorial-typography

## Principios creativos
- La tipografía es imagen: tamaño grande, interlínea ajustada y aire alrededor.
- Contraste por escala, peso y cursiva; no por sumar fuentes.
- El titular no repite lo que dice la voz: lo confirma o lo amplía.
- Sin palabras repetidas dentro de una frase, sin muletillas.
- Una sola palabra acentuada por composición.

## Procedimiento técnico
1. Fraunces (títulos) e Inter (texto) se cargan desde el paquete en `src/fonts.ts`; el render no usa la red.
2. Mínimos en 1080 px de ancho: titular 84 px, texto de apoyo 44 px. Márgenes laterales de 80 px o más.
3. En Fraunces grande: `"opsz" 144`, espaciado entre -0.03 y -0.05 em, interlínea entre 1.0 y 1.15.
4. Aparición con `RiseText`: el recorte deja 0.2 em abajo para no cortar p, g, j ni tildes.
5. Peso animado: `fontVariationSettings` con `"wght"`; no combinar con `fontWeight` en el mismo elemento.
6. Partir las líneas a mano, por sentido. Nunca dejar un conector solo.

## Herramientas
`@fontsource-variable/fraunces`, `@fontsource-variable/inter` (licencia OFL), `@remotion/fonts`, `src/components/RiseText.tsx`.

## Criterios de aceptación
- Se lee en la miniatura de 270 px de ancho.
- Tildes, eñes y descendentes completos en los fotogramas de reposo.
- Contraste mínimo 4.5:1 en texto de apoyo y 3:1 en titulares.
- Dos familias como máximo.

## Pruebas
- Render de un fotograma en reposo por escena y revisión a tamaño real.
- Texto de control para fuentes nuevas: `ÁÉÍÓÚÑ áéíóúñü ¿¡ gjpqy`.

## Estado
Verificado: carga local, titulares con máscara, eje de peso. Limitación: Fraunces no incluye griego, así que «μεράκι» requiere otra fuente.
