import { frames, type Scene } from "./edit.ts";
import type { Layout } from "./layout.ts";

const MOVE = 9;
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Cuánto está enmarcada la toma: 0 = cuadro completo, 1 = franja. */
export const framing = (scene: Scene | undefined, frame: number) => {
  if (scene?.kind !== "band") return 0;
  const [start, end] = [frames(scene.start), frames(scene.end)];
  return (start === 0 ? 1 : smooth((frame - start) / MOVE)) * (scene.stay ? 1 : smooth((end - frame) / MOVE));
};

export const NOTICE = { height: 580, shift: 210 } as const;

/** Presencia del aviso de girar el teléfono: 1 puesto, 0 retirado. */
export const noticeIn = (notice: number, frame: number) => 1 - smooth((frame - notice + MOVE) / MOVE);

/** Ventana y transformación de la toma. La usan el dibujo y la comprobación de cruces. */
export const footageView = (layout: Layout, scene: Scene | undefined, frame: number, notice = 0) => {
  const f = framing(scene, frame);
  const mix = (a: number, b: number) => a + (b - a) * f;
  const { window: w, scale, offset } = layout.band;
  return {
    left: mix(0, w.left),
    top: mix(0, w.top),
    width: mix(layout.width, w.width),
    height: mix(layout.height, w.height),
    scale: mix(1, scale),
    // Con el aviso puesto, la toma se corre para que no tape manos.
    x: mix(0, offset[0]) + (notice ? NOTICE.shift * noticeIn(notice, frame) : 0),
    y: mix(0, offset[1]),
  };
};

/** Subtítulo: sobre la toma o en la franja; se oculta mientras la toma se mueve. */
export const subtitlePosition = (layout: Layout, scene: Scene | undefined, frame: number) =>
  scene?.kind === "band"
    ? { ...layout.band.caption, visible: scene.captions !== false && framing(scene, frame) > 0.97 }
    : { ...layout.caption, visible: scene?.kind !== "card" || Boolean(scene.captions) };
