import { useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import type { ArtName } from "../lib/edit";

type Props = { from: number; fg: string; accent: string };
const pen = { fill: "none", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Trazo que se dibuja solo. */
const Draw = ({ d, at, color, length = 14 }: { d: string; at: number; color: string; length?: number }) => {
  const p = tween(useCurrentFrame(), [at, at + length], [0, 1], ease.inOut);
  return <path d={d} pathLength={1} stroke={color} strokeDasharray={`${p} 1.1`} opacity={p > 0 ? 1 : 0} {...pen} />;
};

const Match = ({ from, fg, accent }: Props) => {
  const f = useCurrentFrame() - from;
  const lit = tween(f, [8, 24], [0, 1]);
  const flame = (h: number, w: number, k: number) => {
    const sway = Math.sin(f / 4 + k) * 7 + Math.sin(f / 2.3 + k * 2) * 3;
    return `M 150 205 C ${150 - w} 200 ${150 - w * 1.1} ${190 - h * 0.45} ${146 + sway * 0.4} ${165 - h * 0.7} C ${150 + sway} ${175 - h * 0.9} ${148 + sway} ${190 - h} ${156 + sway * 1.5} ${185 - h * 1.15} C ${154 + w * 0.7 + sway} ${190 - h * 0.7} ${150 + w * 1.25} ${190 - h * 0.35} 150 205 Z`;
  };
  return (
    <>
      <Draw d="M 150 205 L 150 390" at={from - 6} color={fg} length={10} />
      <g transform={`translate(150 205) scale(${lit}) translate(-150 -205)`}>
        <path d={flame(150, 58, 0)} fill={accent} />
        <path d={flame(78, 28, 1)} fill="none" stroke={fg} strokeWidth={4} />
      </g>
      <ellipse cx={150} cy={207} rx={11} ry={17} fill={fg} />
    </>
  );
};

const Store = ({ from, fg, accent }: Props) => (
  <>
    <Draw d="M 60 175 L 60 340 L 240 340 L 240 175" at={from} color={fg} />
    <Draw d="M 40 130 L 70 70 L 230 70 L 260 130 Z" at={from + 4} color={fg} />
    <Draw d="M 40 130 a 22 26 0 0 0 44 0 a 22 26 0 0 0 44 0 a 22 26 0 0 0 44 0 a 22 26 0 0 0 44 0 a 22 26 0 0 0 44 0" at={from + 9} color={accent} />
    <Draw d="M 165 340 L 165 220 L 212 220 L 212 340" at={from + 14} color={fg} />
    <Draw d="M 85 215 L 140 215 L 140 280 L 85 280 Z" at={from + 16} color={accent} />
  </>
);

const Talk = ({ from, fg, accent }: Props) => (
  <>
    <Draw d="M 40 90 L 200 90 L 200 200 L 105 200 L 70 235 L 70 200 L 40 200 Z" at={from} color={fg} />
    <Draw d="M 68 130 L 170 130 M 68 160 L 140 160" at={from + 9} color={fg} />
    <Draw d="M 130 235 L 130 300 L 200 300 L 232 335 L 232 300 L 262 300 L 262 170 L 225 170" at={from + 12} color={accent} />
  </>
);

const Align = ({ from, fg, accent }: Props) => {
  const p = tween(useCurrentFrame(), [from + 8, from + 40], [1, 0], ease.inOut);
  return (
    <>
      <path d="M 148 80 A 120 120 0 0 0 148 320 Z" fill={fg} transform={`translate(0 ${-78 * p})`} />
      <path d="M 152 80 A 120 120 0 0 1 152 320 Z" fill={accent} transform={`translate(0 ${78 * p})`} />
    </>
  );
};

const arts = { match: Match, store: Store, talk: Talk, align: Align };

/** Ilustraciones propias de línea sobre un lienzo de 300x400. */
export const Art = ({ name, size, ...props }: { name: ArtName; size: number } & Props) => {
  const Drawing = arts[name];
  return (
    <svg viewBox="0 0 300 400" height={size * 1.18} width={size * 0.885} style={{ overflow: "visible" }}>
      <Drawing {...props} />
    </svg>
  );
};
