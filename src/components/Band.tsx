import { useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";
import { frames, type Scene } from "../lib/edit";
import { tones } from "../theme";
import { Art } from "./Art";
import { Lines } from "./Lines";

/** Composición híbrida: título y dibujo arriba, toma enmarcada abajo. */
export const Band = ({ scene }: { scene: Extract<Scene, { kind: "band" }> }) => {
  const frame = useCurrentFrame();
  const { fg, accent } = tones[scene.tone];
  const end = frames(scene.end);
  const art = scene.art?.filter((a) => frame >= frames(a.at)).at(-1);
  return (
    <div style={{ opacity: tween(frame, [end - 6, end], [1, 0]) }}>
      <div style={{ position: "absolute", left: 108, top: 165 }}>
        <Lines lines={scene.lines} start={scene.start} size={92} fg={fg} accent={accent} />
      </div>
      {art && (
        <div style={{ position: "absolute", right: 108, top: 165 }}>
          <Art key={art.name} name={art.name} from={frames(art.at)} size={270} fg={fg} accent={accent} />
        </div>
      )}
    </div>
  );
};
