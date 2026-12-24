import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";
import { FPS, frames, type Scene } from "../lib/edit";
import type { Layout } from "../lib/layout";
import { color, tones } from "../theme";
import { shadows } from "./Footage";

/** Toma de apoyo a cuadro completo, con acercamiento lento. */
export const Broll = ({ scene, layout }: { scene: Extract<Scene, { kind: "broll" }>; layout: Layout }) => {
  const [start, end] = [frames(scene.start), frames(scene.end)];
  const zoom = tween(useCurrentFrame(), [start, end], [1, scene.zoom ?? 1.05], (t) => t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: scene.tone && tones[scene.tone].bg }}>
      <Sequence from={start} premountFor={FPS}>
        <OffthreadVideo muted src={staticFile(scene.src)} trimBefore={frames(scene.from ?? 0)} style={{ width: "100%", height: "100%", objectFit: scene.tone ? "contain" : "cover", scale: String(zoom) }} />
      </Sequence>
      {!scene.tone && <div style={{ position: "absolute", ...shadows[layout.shadow], ...(scene.veil && { background: `linear-gradient(${layout.shadow === "left" ? "to right" : layout.shadow === "bottom" ? "to top" : "to bottom"}, ${color.noir} 68%, transparent)` }) }} />}
    </AbsoluteFill>
  );
};
