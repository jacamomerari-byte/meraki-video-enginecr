---
name: editorial-typography
description: Compone tipografía editorial para video vertical de Meraki - jerarquía, escala, fuentes variables y titulares animados. Usar al colocar cualquier texto en pantalla que no sea subtítulo.
---

# editorial-typography

## Principios creativos
- DM Sans lidera. Bodoni Moda aparece en palabras, citas o cifras breves; nunca en toda la pieza.
- Titulares en mayúsculas con tildes, combinando bold y regular. Subtítulos y cuerpo en minúsculas con ortografía correcta.
- El titular confirma o amplía lo que dice la voz; no lo copia.
- Una palabra protagonista por composición y ninguna repetida dentro de la frase.

## Procedimiento técnico
1. Definir titulares en `edit.json` como `lines`, con estilo `bold`, `regular` o `accent`.
2. Tamaños en 1080 px: titulares de 70 a 116, cifra protagonista hasta 210, subtítulos de 48 a 64, etiquetas de 24 a 30.
3. Zona de trabajo: 150 px arriba, 320 abajo, 100 a la izquierda y 180 a la derecha.
4. Aparición con máscara vertical de 180 a 300 ms (`src/components/Lines.tsx`).
5. Bodoni pierde los trazos finos en tamaño pequeño: bajar el eje óptico (`"opsz"`) a 14 en subtítulos y 30 en titulares.
6. Partir líneas por sentido. El ancho útil es de 800 px: comprobar las palabras largas.

## Herramientas
`src/fonts.ts` (fuentes empaquetadas, licencia OFL), `src/components/Lines.tsx`.

## Criterios de aceptación
- Se lee en una miniatura de 270 px de ancho.
- Tildes, eñes y descendentes completos.
- Ningún texto rebasa la zona de trabajo.
- Contraste de 4.5:1 o más en texto de apoyo.

## Pruebas
- Render de un fotograma en reposo por escena y revisión a tamaño real.
- Texto de control para fuentes nuevas: `ÁÉÍÓÚÑ áéíóúñü ¿¡ gjpqy`.

## Estado
Verificado en el reel piloto. No hay aviso automático si una línea rebasa el ancho.
