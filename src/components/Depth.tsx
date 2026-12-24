import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";
import { FPS, frames, type Scene } from "../lib/edit";
import { tones } from "../theme";
import { Lines } from "./Lines";

/** Título detrás de la persona: fondo, texto y su recorte encima. */
export const Depth = ({ scene }: { scene: Extract<Scene, { kind: "depth" }> }) => {
  const [start, end] = [frames(scene.start), frames(scene.end)];
  const { fg, accent } = tones[scene.tone];
  // El texto se mueve menos que la persona: refuerza la distancia.
  const drift = tween(useCurrentFrame(), [start, end], [14, -14], (t) => t);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: scene.top, translate: `${drift}px 0`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Lines lines={scene.lines} start={scene.start} size={300} fg={fg} accent={accent} />
      </div>
      <Sequence from={start} premountFor={FPS}>
        <OffthreadVideo muted transparent src={staticFile(scene.cutout)} style={{ width: "100%", height: "100%" }} />
      </Sequence>
    </AbsoluteFill>
  );
};
