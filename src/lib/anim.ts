import { Easing, interpolate } from "remotion";

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
};

/** Interpolación acotada: ninguna animación se sale de su rango. */
export const tween = (
  frame: number,
  [start, end]: [number, number],
  [from, to]: [number, number],
  easing: (t: number) => number = ease.out,
) => interpolate(frame, [start, end], [from, to], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
