import { useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { font } from "../theme";
import type { ArtName } from "../lib/edit";

type Props = { from: number; fg: string; accent: string; beats?: number[] };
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

/** Aparición con crecimiento corto, sin rebote. */
const usePop = (at: number) => tween(useCurrentFrame(), [at, at + 9], [0, 1]);

const Formats = ({ from, fg, accent }: Props) => (
  <>
    <Draw d="M 30 90 L 110 90 L 110 230 L 30 230 Z" at={from} color={fg} />
    <Draw d="M 58 140 L 88 160 L 58 180 Z" at={from + 8} color={accent} length={8} />
    <Draw d="M 135 90 L 270 90 L 270 180 L 135 180 Z" at={from + 10} color={fg} />
    <Draw d="M 150 168 L 185 128 L 208 152 L 224 138 L 256 168" at={from + 18} color={accent} />
    <Draw d="M 135 205 L 270 205 L 270 320 L 135 320 Z" at={from + 20} color={fg} />
    <Draw d="M 157 235 L 248 235 M 157 262 L 248 262 M 157 289 L 215 289" at={from + 28} color={accent} />
  </>
);

/** Dos presupuestos: el segundo entra cuando se menciona (2,9 s después). */
const Budgets = ({ from, fg, accent }: Props) => {
  const [a, b] = [usePop(from + 3), usePop(from + 87)];
  const label = { fontFamily: font.sans, fontWeight: 700, fontSize: 34, letterSpacing: "-0.02em", textAnchor: "middle" } as const;
  return (
    <>
      <rect x={20} y={360 - 280 * a} width={115} height={280 * a} fill={accent} />
      <text x={77} y={62} fill={fg} opacity={a} {...label}>+ $1000</text>
      <rect x={165} y={360 - 140 * b} width={115} height={140 * b} fill={fg} />
      <text x={222} y={202} fill={fg} opacity={b} {...label}>$500</text>
      <path d="M 0 362 L 300 362" stroke={fg} {...pen} strokeWidth={4} />
    </>
  );
};

const Bag = ({ from, fg, accent }: Props) => (
  <>
    <Draw d="M 60 150 L 240 150 L 255 340 L 45 340 Z" at={from} color={fg} />
    <Draw d="M 105 185 L 105 120 C 105 65 195 65 195 120 L 195 185" at={from + 9} color={accent} />
  </>
);

const Funnel = ({ from, fg, accent }: Props) => {
  const f = useCurrentFrame() - from;
  return (
    <>
      <Draw d="M 35 150 L 265 150 L 178 255 L 178 340 L 122 340 L 122 255 Z" at={from} color={fg} />
      {[85, 150, 215].map((x, i) => {
        const p = ((f - 10 - i * 9) / 45) % 1;
        const y = 70 + 200 * p;
        return p > 0 && f > 10 ? <circle key={x} cx={x + (150 - x) * p} cy={y} r={11} fill={accent} opacity={Math.min(1, 6 * p, 6 * (1 - p))} /> : null;
      })}
    </>
  );
};

/** Tres platos iguales: el estándar se repite. */
const Plates = ({ from, fg, accent }: Props) => {
  const pops = [usePop(from + 2), usePop(from + 14), usePop(from + 26)];
  return pops.map((p, i) => (
    <g key={i} transform={`translate(${-75 + i * 225} 200) scale(${0.85 + 0.15 * p})`} opacity={p} stroke={fg} {...pen}>
      <circle r={92} />
      <circle r={58} strokeWidth={4} />
      <path d="M -26 14 C -26 -24 26 -24 26 14 Z" fill={accent} stroke="none" />
    </g>
  ));
};

const Cargo = ({ from, fg, accent }: Props) => (
  <>
    <Draw d="M 10 250 L 290 250 L 250 330 L 50 330 Z" at={from} color={fg} />
    <Draw d="M 55 250 L 55 195 L 130 195 L 130 250 M 130 195 L 130 140 L 55 140 L 55 195 M 80 155 L 80 180 M 105 155 L 105 180 M 80 210 L 80 235 M 105 210 L 105 235" at={from + 8} color={accent} length={20} />
    <Draw d="M 195 250 L 195 130 L 250 130 L 250 250 M 210 155 L 235 155" at={from + 14} color={fg} />
  </>
);

/** Empresa y persona: dos formas que no encajan. */
const Contrast = ({ from, fg, accent }: Props) => {
  const p = tween(useCurrentFrame(), [from + 4, from + 34], [0, 1], ease.inOut);
  return (
    <>
      <rect x={65 - 125 * p} y={115} width={170} height={170} fill={fg} />
      <circle cx={150 + 125 * p} cy={200} r={88} fill={accent} />
    </>
  );
};

/** La matriz: un centro del que salen las piezas. */
const Hub = ({ from, fg, accent }: Props) => {
  const f = useCurrentFrame();
  const center = usePop(from);
  return (
    <>
      {[...Array(6)].map((_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const at = from + 10 + i * 9;
        const p = tween(f, [at, at + 12], [0, 1], ease.out);
        const [x, y] = [150 + Math.cos(a) * 165 * p, 200 + Math.sin(a) * 165 * p];
        return (
          <g key={i} opacity={p > 0 ? 1 : 0}>
            <path d={`M 150 200 L ${x} ${y}`} stroke={fg} {...pen} strokeWidth={5} />
            <circle cx={x} cy={y} r={24 * p} fill={fg} />
          </g>
        );
      })}
      <circle cx={150} cy={200} r={62 * center} fill={accent} />
    </>
  );
};

/** Bloques apilados que se tambalean cada vez más. */
const Tower = ({ from, fg, accent }: Props) => {
  const f = useCurrentFrame() - from;
  const sway = Math.sin(f / 6.5) * Math.min(1, f / 45);
  return [0, 1, 2, 3].map((i) => (
    <rect key={i} x={85} y={300 - i * 76} width={130} height={70} rx={4} fill={i % 2 ? accent : fg} transform={`rotate(${sway * i * 3.2} 150 370) translate(${sway * i * i * 4} 0)`} />
  ));
};

/** Un círculo entero que se parte y termina en pasos pequeños. beats: [se parte, se desarma]. */
const Pieces = ({ from, fg, accent, beats = [from + 14, from + 66] }: Props) => {
  const f = useCurrentFrame();
  const whole = usePop(from);
  const split = tween(f, [beats[0], beats[0] + 12], [0, 1]);
  const apart = tween(f, [beats[1], beats[1] + 18], [0, 1], ease.inOut);
  return (
    <>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M 0 0 L ${130 * x} 0 A 130 130 0 0 ${x * y > 0 ? 1 : 0} 0 ${130 * y} Z`} fill={accent} transform={`translate(${150 + x * 13 * split} ${200 + y * 13 * split}) scale(${whole * (1 - apart)})`} />
      ))}
      {[...Array(12)].map((_, i) => {
        const [x, y] = [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100];
        const [fromX, fromY] = [150 + Math.sign(x - 149) * 55, 200 + Math.sign(y - 200) * 55];
        return <circle key={i} cx={fromX + (x - fromX) * apart} cy={fromY + (y - fromY) * apart} r={32 * apart} fill={i === 4 ? accent : fg} />;
      })}
    </>
  );
};

/** Camino de un punto a otro. beats: [salida, trazo, llegada, paso 1, paso 2, paso 3]. */
const Route = ({ from, fg, accent, beats = [0, 10, 45, 70, 85, 100].map((b) => from + b) }: Props) => {
  const f = useCurrentFrame();
  const pop = (at: number) => tween(f, [at, at + 9], [0, 1]);
  const [a, line, z, ...steps] = beats;
  return (
    <>
      <Draw d="M 40 370 C 40 270 260 330 260 235 C 260 140 60 190 60 105 C 60 50 150 30 250 30" at={line} length={z - line} color={fg} />
      <circle cx={40} cy={370} r={26 * pop(a)} fill={fg} />
      <circle cx={250} cy={30} r={34 * pop(z)} fill={accent} />
      {[[150, 303], [205, 178], [84, 63]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={20 * pop(steps[i])} fill={accent} />
      ))}
    </>
  );
};

const arts = { pieces: Pieces, route: Route,  formats: Formats, budgets: Budgets, bag: Bag, funnel: Funnel, plates: Plates, cargo: Cargo, contrast: Contrast, hub: Hub, tower: Tower, match: Match, store: Store, talk: Talk, align: Align };

/** Ilustraciones propias de línea sobre un lienzo de 300x400. */
export const Art = ({ name, size, ...props }: { name: ArtName; size: number } & Props) => {
  const Drawing = arts[name];
  return (
    <svg viewBox="0 0 300 400" height={size * 1.18} width={size * 0.885} style={{ overflow: "visible" }}>
      <Drawing {...props} />
    </svg>
  );
};
