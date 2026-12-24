import { useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";
import { frames, type Scene } from "../lib/edit";
import type { Layout } from "../lib/layout";
import { tones } from "../theme";
import { Art } from "./Art";
import { Lines } from "./Lines";

/** Composición híbrida: título y dibujo sobre color, toma enmarcada al lado o abajo. */
export const Band = ({ scene, layout }: { scene: Extract<Scene, { kind: "band" }>; layout: Layout }) => {
  const frame = useCurrentFrame();
  const { fg, accent } = tones[scene.tone];
  const { title, art: spot } = layout.band;
  const end = frames(scene.end);
  const art = scene.art?.filter((a) => frame >= frames(a.at)).at(-1);
  return (
    <div style={{ opacity: scene.stay ? 1 : tween(frame, [end - 6, end], [1, 0]) }}>
      <div style={{ position: "absolute", left: title.left, top: title.top }}>
        <Lines lines={scene.lines} start={scene.start} size={92} fg={fg} accent={accent} />
      </div>
      {art && (
        <div style={{ position: "absolute", left: spot.left, top: spot.top }}>
          <Art key={art.name} name={art.name} from={frames(art.at)} size={spot.size} fg={fg} accent={accent} />
        </div>
      )}
    </div>
  );
};
