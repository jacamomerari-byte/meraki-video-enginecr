import { ease, tween } from "./anim.ts";
import { frames, type Scene } from "./edit.ts";
import type { Layout } from "./layout.ts";

const LENGTH = { iris: 16, expand: 18 } as const;

/** Máscara de entrada de la escena, o undefined cuando ya ocupa todo el cuadro. */
export const enterClip = (scene: Scene | undefined, frame: number, { width, height }: Layout) => {
  const enter = scene?.enter;
  if (!scene || !enter) return undefined;
  const t = frame - frames(scene.start);
  if (t >= LENGTH[enter.kind]) return undefined;
  if (enter.kind === "iris") {
    const [x, y] = enter.at;
    const full = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    return `circle(${tween(t, [0, LENGTH.iris], [enter.r ?? 0, full], ease.inOut)}px at ${x}px ${y}px)`;
  }
  const [x, y, w, h] = enter.box;
  const grow = tween(t, [4, LENGTH.expand], [1, 0], ease.inOut);
  return `inset(${y * grow}px ${(width - x - w) * grow}px ${(height - y - h) * grow}px ${x * grow}px)`;
};
