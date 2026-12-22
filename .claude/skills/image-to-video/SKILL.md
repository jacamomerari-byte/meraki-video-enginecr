---
name: image-to-video
description: Convierte fotografías o ilustraciones en planos en movimiento para Meraki - acercamientos, paralaje por capas y animación de ilustraciones. Usar cuando el material de partida sea imagen fija.
---

# image-to-video

## Principios creativos
- El movimiento dirige la mirada a un punto concreto; si no lo hay, la imagen queda quieta.
- Lento y continuo: entre 4 % y 15 % de cambio de escala en 4 s.
- La fotografía de una persona no se deforma ni se altera: se mueve la cámara, no el rostro.
- Imagen generada por IA y fotografía real nunca se confunden: se indica cuál es cuál.

## Procedimiento técnico
1. Comprobar el tamaño: al menos 1080x1920 multiplicado por el zoom final.
2. Acercamiento simple: `node scripts/media.mjs still foto.jpg salida.mp4 --seconds 4 --zoom 1.12`. Recorta al centro; si el sujeto no está ahí, reencuadrar antes.
3. Punto de interés o capas: escena de Remotion con `transformOrigin` en el sujeto y cada capa a distinta velocidad.
4. Integrar como una escena más y pasar control de calidad.

## Herramientas
FFmpeg (`zoompan` con sobremuestreo para evitar temblor), Remotion. Los generadores de video por IA son servicios externos, normalmente de pago: requieren aprobación previa y revisar el permiso de uso de cada imagen.

## Criterios de aceptación
- Sin temblor ni saltos de píxel al ver el video a tamaño real.
- El sujeto permanece dentro del cuadro de principio a fin.
- Sin pixelado en el punto de máximo zoom.

## Pruebas
- `npm test`: duración exacta y crecimiento real del sujeto entre el primer y el último fotograma.

## Estado
Verificado: acercamiento sobre imagen fija. Pendiente: paralaje por capas. Bloqueado: imagen a video generativa, a la espera de elegir y autorizar proveedor.
