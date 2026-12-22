import { interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween, ease } from "../lib/anim";
import { BAND_TOP, type Edit, FPS, frames, layoutClips, type Scene } from "../lib/edit";
import { framing } from "../lib/framing";

const FRAME = { left: 108, width: 864, scale: 0.8 };

/** Toma de cámara. En una franja se enmarca completa (no pierde manos) y queda al pie del cuadro. */
export const Footage = ({ edit, scene }: { edit: Edit; scene?: Scene }) => {
  const frame = useCurrentFrame();
  const framed = framing(scene, frame);
  const zoom = scene?.kind === "video" && scene.zoom ? tween(frame, [frames(scene.start), frames(scene.end)], [1, scene.zoom], ease.out) : 1;
  const height = 1920 - BAND_TOP;
  const mix = (a: number, b: number) => a + (b - a) * framed;

  return (
    <div style={{ position: "absolute", left: mix(0, FRAME.left), top: mix(0, BAND_TOP), width: mix(1080, FRAME.width), height: mix(1920, height), overflow: "hidden", opacity: scene?.kind === "card" ? 0 : 1 }}>
      <div
        style={{
          position: "absolute",
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translateY(${mix(0, height - 1920 * FRAME.scale)}px) scale(${mix(1, FRAME.scale)})`,
        }}
      >
        {/* El ancla está a la altura del cabello: al acercar, la cabeza no sube hacia el subtítulo. */}
        <div style={{ width: "100%", height: "100%", transformOrigin: "50% 19%", scale: String(zoom), filter: scene?.kind === "video" && scene.mono ? "grayscale(1) contrast(1.08)" : undefined }}>
          {layoutClips(edit).map((clip, i) => (
            <Sequence key={i} from={clip.start} durationInFrames={clip.duration} name={`Tramo ${i + 1}`} premountFor={FPS}>
              <OffthreadVideo
                src={staticFile(clip.src)}
                trimBefore={frames(clip.from)}
                volume={(f) => interpolate(f, [0, 1, clip.duration - 2, clip.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                style={{ width: 1080, height: 1920 }}
              />
            </Sequence>
          ))}
        </div>
      </div>
      {/* Sombra suave dentro de la toma: hace legible el subtítulo sobre el techo claro. */}
      <div style={{ position: "absolute", inset: "0 0 auto 0", height: 430, opacity: 1 - framed, background: "linear-gradient(rgba(23,23,23,0.78), rgba(23,23,23,0.6) 55%, rgba(23,23,23,0))" }} />
    </div>
  );
};
