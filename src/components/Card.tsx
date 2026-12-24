import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { frames, type Scene } from "../lib/edit";
import type { Layout } from "../lib/layout";
import { font, tones } from "../theme";
import { Art } from "./Art";
import { Label, Lines } from "./Lines";
import { PulledQuote } from "./PulledQuote";

/** Pantalla de pausa: fondo pleno, una idea, corte limpio. */
export const Card = ({ scene, layout }: { scene: Extract<Scene, { kind: "card" }>; layout: Layout }) => {
  const frame = useCurrentFrame();
  const { bg, fg, accent } = tones[scene.tone];
  const { left, right, top, bottom, label, art, artLeft } = layout.card;
  const alone = Boolean(scene.art) && !scene.lines.length;
  const start = frames(scene.start);
  const rule = tween(frame, [start, start + 14], [0, 1], ease.inOut);
  // Deriva mínima: la pausa respira y no parece un error de reproducción.
  const drift = tween(frame, [start, frames(scene.end)], [1, 1.04], (t) => t);
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {!scene.captions && (
        <div style={{ position: "absolute", left, right, top: label }}>
          <Label color={fg} />
          <div style={{ marginTop: 26, height: 2, backgroundColor: accent, transformOrigin: "left", scale: `${rule} 1` }} />
        </div>
      )}
      <div style={{ position: "absolute", left: left + (alone ? artLeft : 0), right, alignItems: alone ? "center" : "flex-start", top: scene.images ? label : top, bottom: scene.images ? layout.height - layout.caption.top + 50 : bottom, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, transformOrigin: "0 50%", scale: String(drift) }}>
        {scene.art && <Art name={scene.art} from={start} beats={scene.beats?.map(frames)} size={alone ? art : 420} fg={fg} accent={accent} />}
        <Lines lines={scene.lines} start={scene.start} size={116} fg={fg} accent={accent} />
        {scene.images?.map(({ src, at }) => {
          const p = tween(frame, [frames(at), frames(at) + 8], [0, 1], ease.out);
          // Al despegarse el mensaje, el resto del chat pasa a segundo plano.
          const dim = scene.quote ? tween(frame, [frames(scene.quote.pop), frames(scene.quote.pop) + 10], [1, 0.45]) : 1;
          return <Img key={src} src={staticFile(src)} style={{ width: "100%", marginTop: 14, opacity: dim, clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }} />;
        })}
        {scene.quote && <PulledQuote quote={scene.quote} accent={accent} />}
        {scene.note && (
          <div style={{ marginTop: 50, fontFamily: font.sans, fontSize: 52, color: fg, opacity: tween(frame, [start + 20, start + 28], [0, 1]) }}>{scene.note}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};
