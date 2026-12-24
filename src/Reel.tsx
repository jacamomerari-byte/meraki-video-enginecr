import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Band } from "./components/Band";
import { Broll } from "./components/Broll";
import { Card } from "./components/Card";
import { Depth } from "./components/Depth";
import { Footage } from "./components/Footage";
import { Subtitles } from "./components/Subtitles";
import { TurnNotice } from "./components/TurnNotice";
import { type Edit, frames, mapCaptions, type Scene } from "./lib/edit";
import { enterClip } from "./lib/enter";
import { subtitlePosition } from "./lib/framing";
import { type Layout, layoutOf } from "./lib/layout";
import { color, tones } from "./theme";

const toneOf = (scene?: Scene) => (scene && "tone" in scene && scene.tone ? tones[scene.tone] : tones.noir);

/** Una escena completa. La saliente va sin sonido: la voz la lleva siempre la escena actual. */
const Layer = ({ edit, scene, layout, leaving }: { edit: Edit; scene?: Scene; layout: Layout; leaving?: boolean }) => (
  <AbsoluteFill style={{ backgroundColor: scene?.kind === "card" || scene?.kind === "band" ? toneOf(scene).bg : color.noir }}>
    {!(leaving && (scene?.kind === "card" || scene?.kind === "broll")) && <Footage edit={edit} scene={scene} layout={layout} muted={leaving} />}
    {scene?.kind === "card" && <Card key={scene.start} scene={scene} layout={layout} />}
    {scene?.kind === "band" && <Band key={scene.start} scene={scene} layout={layout} />}
    {scene?.kind === "depth" && <Depth key={scene.start} scene={scene} />}
    {scene?.kind === "broll" && <Broll key={scene.start} scene={scene} layout={layout} />}
  </AbsoluteFill>
);

export const Reel = (edit: Edit) => {
  const frame = useCurrentFrame();
  const layout = layoutOf(edit.layout);
  const captions = useMemo(() => mapCaptions(edit), [edit]);
  const index = edit.scenes.findIndex((s) => frame >= frames(s.start) && frame < frames(s.end));
  const scene = edit.scenes[index];
  const clip = enterClip(scene, frame, layout);
  const { visible, ...box } = subtitlePosition(layout, scene, frame);
  const notice = frames(edit.turnNotice ?? 0);
  return (
    <AbsoluteFill style={{ backgroundColor: scene?.kind === "card" || scene?.kind === "band" ? toneOf(scene).bg : color.noir }}>
      <div
        style={{
          position: "absolute",
          width: layout.width,
          height: layout.height,
          // Giro en sentido horario: lo de arriba queda a la derecha, igual que en la toma.
          ...(layout.rotated && { left: layout.height, transformOrigin: "0 0", transform: "rotate(90deg)" }),
        }}
      >
        {clip && <Layer edit={edit} scene={edit.scenes[index - 1]} layout={layout} leaving />}
        <AbsoluteFill style={{ clipPath: clip }}>
          <Layer edit={edit} scene={scene} layout={layout} />
        </AbsoluteFill>
        {/* El subtítulo espera a que la escena termine de entrar. */}
        {visible && !clip && frame >= notice && <Subtitles captions={captions} accents={edit.accents} box={box} tone={toneOf(scene?.kind === "depth" ? undefined : scene)} />}
      </div>
      {frame < notice && <TurnNotice end={notice} />}
    </AbsoluteFill>
  );
};
