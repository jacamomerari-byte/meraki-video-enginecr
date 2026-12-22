import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ease } from "../lib/anim";
import { color } from "../theme";

// Goteos: [posición x, ancho, largo] relativos al ancho y alto del cuadro.
const DRIPS = [
  [0.08, 0.07, 0.16],
  [0.27, 0.09, 0.3],
  [0.47, 0.06, 0.13],
  [0.66, 0.1, 0.36],
  [0.9, 0.08, 0.2],
] as const;

export const liquidPath = (progress: number, w: number, h: number) => {
  const level = progress * 1.12 - 0.06;
  const stretch = Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
  const points: string[] = [];
  for (let i = 0; i <= 216; i++) {
    const x = i / 216;
    const drip = DRIPS.reduce((sum, [cx, width, len]) => sum + len * Math.exp(-(((x - cx) / width) ** 2) * 2), 0);
    points.push(`L ${(x * w).toFixed(1)} ${((level + drip * stretch) * h).toFixed(1)}`);
  }
  return `path("M 0 ${-h} ${points.join(" ")} L ${w} ${-h} Z")`;
};

const Liquid = ({ children, presentationDirection, presentationProgress }: TransitionPresentationComponentProps<Record<string, never>>) => {
  const { width, height } = useVideoConfig();
  if (presentationDirection === "exiting") return <AbsoluteFill>{children}</AbsoluteFill>;
  if (presentationProgress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = ease.inOut(presentationProgress);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: color.honey[700], clipPath: liquidPath(Math.min(1, p + 0.035 * Math.sin(Math.PI * p)), width, height) }} />
      <AbsoluteFill style={{ clipPath: liquidPath(p, width, height) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** La escena entrante se derrama desde arriba como miel. */
export const liquidWipe = (): TransitionPresentation<Record<string, never>> => ({ component: Liquid, props: {} });
