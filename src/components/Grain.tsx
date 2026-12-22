import { AbsoluteFill, useCurrentFrame } from "remotion";

const noise = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="400" height="400" filter="url(#n)"/></svg>',
)}")`;

/** Grano fino que cambia cada 2 fotogramas: da textura y evita bandas en degradados. */
export const Grain = ({ opacity = 0.07 }: { opacity?: number }) => {
  const step = Math.floor(useCurrentFrame() / 2);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: noise,
        backgroundPosition: `${(step * 137) % 400}px ${(step * 211) % 400}px`,
        mixBlendMode: "overlay",
        opacity: opacity * 3,
      }}
    />
  );
};
