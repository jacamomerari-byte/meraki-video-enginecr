import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Band } from "./components/Band";
import { Card } from "./components/Card";
import { Footage } from "./components/Footage";
import { Subtitles } from "./components/Subtitles";
import { type Edit, frames, mapCaptions } from "./lib/edit";
import { subtitlePosition } from "./lib/framing";
import { color, tones } from "./theme";

export const Reel = (edit: Edit) => {
  const frame = useCurrentFrame();
  const captions = useMemo(() => mapCaptions(edit), [edit]);
  const scene = edit.scenes.find((s) => frame >= frames(s.start) && frame < frames(s.end));
  const subtitle = subtitlePosition(scene, frame);
  return (
    <AbsoluteFill style={{ backgroundColor: scene && scene.kind !== "video" ? tones[scene.tone].bg : color.noir }}>
      <Footage edit={edit} scene={scene} />
      {scene?.kind === "card" && <Card key={scene.start} scene={scene} />}
      {scene?.kind === "band" && <Band key={scene.start} scene={scene} />}
      {subtitle.visible && !(scene?.kind === "card" && !scene.captions) && (
        <Subtitles
          captions={captions}
          accents={edit.accents}
          top={subtitle.top}
          tone={scene && scene.kind !== "video" ? tones[scene.tone] : tones.noir}
        />
      )}
    </AbsoluteFill>
  );
};
