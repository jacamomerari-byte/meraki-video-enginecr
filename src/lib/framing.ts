import { BAND_TOP, frames, type Scene } from "./edit.ts";

const MOVE = 9;
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Cuánto está enmarcada la toma: 0 = cuadro completo, 1 = franja. */
export const framing = (scene: Scene | undefined, frame: number) => {
  if (scene?.kind !== "band") return 0;
  const [start, end] = [frames(scene.start), frames(scene.end)];
  return (start === 0 ? 1 : smooth((frame - start) / MOVE)) * smooth((end - frame) / MOVE);
};

export const SUBTITLE = { top: 188, height: 88, left: 100, right: 930 } as const;

/** Línea de subtítulo. En franja va pegada al borde de la toma y se oculta mientras la toma se mueve. */
export const subtitlePosition = (scene: Scene | undefined, frame: number) => {
  if (scene?.kind !== "band") return { top: SUBTITLE.top, visible: true };
  const top = framing(scene, frame) * BAND_TOP - 100;
  return { top, visible: framing(scene, frame) > 0.97 };
};
