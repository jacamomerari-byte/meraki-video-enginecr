import { interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { type Edit, FPS, frames, layoutClips, type Scene } from "../lib/edit";
import { footageView, framing } from "../lib/framing";
import type { Layout } from "../lib/layout";

const SHADOW = "rgba(23,23,23,0.78), rgba(23,23,23,0.6) 55%, rgba(23,23,23,0)";
export const shadows = {
  top: { inset: "0 0 auto 0", height: 430, background: `linear-gradient(${SHADOW})` },
  bottom: { inset: "auto 0 0 0", height: 620, background: `linear-gradient(to top, ${SHADOW})` },
  left: { inset: "0 auto 0 0", width: 760, background: `linear-gradient(to right, ${SHADOW})` },
};

/** Toma de cámara: cuadro completo o enmarcada en una franja. */
export const Footage = ({ edit, scene, layout, muted }: { edit: Edit; scene?: Scene; layout: Layout; muted?: boolean }) => {
  const frame = useCurrentFrame();
  const view = footageView(layout, scene, frame, frames(edit.turnNotice ?? 0));
  const zoom = scene?.kind === "video" && scene.zoom ? tween(frame, [frames(scene.start), frames(scene.end)], [1, scene.zoom], ease.out) : 1;
  const size = { width: layout.width, height: layout.height };

  return (
    <div style={{ position: "absolute", left: view.left, top: view.top, width: view.width, height: view.height, overflow: "hidden", opacity: scene?.kind === "card" || scene?.kind === "broll" ? 0 : 1 }}>
      <div style={{ position: "absolute", ...size, transformOrigin: "0 0", transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
        <div style={{ ...size, transformOrigin: layout.anchor.map((v) => `${v * 100}%`).join(" "), scale: String(zoom), filter: scene?.kind === "video" && scene.mono ? "grayscale(1) contrast(1.08)" : undefined }}>
          {layoutClips(edit).map((clip, i) => (
            <Sequence key={i} from={clip.start} durationInFrames={clip.duration} name={`Tramo ${i + 1}`} premountFor={FPS}>
              <OffthreadVideo
                muted={muted}
                src={staticFile(clip.src)}
                trimBefore={frames(clip.from)}
                volume={(f) => interpolate(f, [0, 1, clip.duration - 2, clip.duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                style={size}
              />
            </Sequence>
          ))}
        </div>
      </div>
      {/* Sombra suave dentro de la toma: hace legible el subtítulo. */}
      <div style={{ position: "absolute", opacity: 1 - framing(scene, frame), ...shadows[layout.shadow] }} />
    </div>
  );
};
