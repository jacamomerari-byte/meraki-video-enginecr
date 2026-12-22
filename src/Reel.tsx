import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Band } from "./components/Band";
import { Card } from "./components/Card";
import { Footage } from "./components/Footage";
import { Subtitles } from "./components/Subtitles";
import { TurnNotice } from "./components/TurnNotice";
import { type Edit, frames, mapCaptions } from "./lib/edit";
import { subtitlePosition } from "./lib/framing";
import { layoutOf } from "./lib/layout";
import { color, tones } from "./theme";

export const Reel = (edit: Edit) => {
  const frame = useCurrentFrame();
  const layout = layoutOf(edit.layout);
  const captions = useMemo(() => mapCaptions(edit), [edit]);
  const scene = edit.scenes.find((s) => frame >= frames(s.start) && frame < frames(s.end));
  const tone = scene && scene.kind !== "video" ? tones[scene.tone] : tones.noir;
  const { visible, ...box } = subtitlePosition(layout, scene, frame);
  const notice = frames(edit.turnNotice ?? 0);
  return (
    <AbsoluteFill style={{ backgroundColor: scene && scene.kind !== "video" ? tone.bg : color.noir }}>
      <div
        style={{
          position: "absolute",
          width: layout.width,
          height: layout.height,
          // Giro en sentido horario: lo de arriba queda a la derecha, igual que en la toma.
          ...(layout.rotated && { left: layout.height, transformOrigin: "0 0", transform: "rotate(90deg)" }),
        }}
      >
        <Footage edit={edit} scene={scene} layout={layout} />
        {scene?.kind === "card" && <Card key={scene.start} scene={scene} layout={layout} />}
        {scene?.kind === "band" && <Band key={scene.start} scene={scene} layout={layout} />}
        {visible && frame >= notice && <Subtitles captions={captions} accents={edit.accents} box={box} tone={tone} />}
      </div>
      {frame < notice && <TurnNotice end={notice} />}
    </AbsoluteFill>
  );
};
