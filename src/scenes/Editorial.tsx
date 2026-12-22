import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RiseText } from "../components/RiseText";
import { ease, tween } from "../lib/anim";
import { color, font, safe } from "../theme";

const DISCS = [150, 214, 250, 262, 250, 214, 150];

/** Cuchara de miel: ilustración vectorial propia. Eje vertical, cabeza en el origen. */
const Dipper = ({ frame }: { frame: number }) => (
  <g>
    <rect x={-17} y={-900} width={34} height={820} rx={17} fill={color.honey[700]} />
    <rect x={-17} y={-900} width={11} height={820} rx={5} fill={color.honey[500]} />
    {DISCS.map((w, i) => {
      const p = tween(frame, [-14 + i * 2, 12 + i * 2], [0, 1]);
      const y = -96 + i * 42;
      return (
        <g key={i} transform={`translate(0 ${y}) scale(${p} 1)`}>
          <rect x={-w / 2} y={0} width={w} height={33} rx={16.5} fill={i % 2 ? color.honey[500] : color.honey[700]} />
          <rect x={-w / 2 + 18} y={7} width={w * 0.42} height={7} rx={3.5} fill={color.honey[100]} opacity={0.75} />
        </g>
      );
    })}
  </g>
);

export const Editorial = () => {
  const frame = useCurrentFrame();
  const push = tween(frame, [0, 108], [1, 1.045], (t) => t);
  const drop = tween(frame, [-12, 26], [-420, 0]);
  const sway = Math.sin(frame / 22) * 2.2;
  const thread = tween(frame, [30, 92], [0, 1], ease.inOut);
  const rule = tween(frame, [-6, 34], [0, 1], ease.inOut);
  // El hilo cae por el margen derecho, fuera del titular y de los subtítulos.
  const tip = 640 + thread * 1500;

  return (
    <AbsoluteFill style={{ backgroundColor: color.beige, scale: push }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <circle cx={900} cy={440} r={tween(frame, [-14, 30], [0, 330])} fill={color.honey[100]} opacity={0.55} />
        <path
          d={`M 954 600 C 956 700 964 ${tip - 160} 964 ${tip - 40} A 13 17 0 1 0 970 ${tip - 40} C 970 ${tip - 160} 978 700 980 600 Z`}
          fill={color.honey[500]}
          opacity={thread > 0 ? 1 : 0}
        />
        <g transform={`translate(955 ${450 + drop}) rotate(${sway + 14} 0 0)`}>
          <Dipper frame={frame} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: safe.x,
          top: 760,
          fontFamily: font.display,
          color: color.ink,
          fontSize: 196,
          lineHeight: 1.02,
          letterSpacing: "-0.045em",
          fontVariationSettings: '"opsz" 144, "SOFT" 30, "WONK" 0',
          fontWeight: 340,
        }}
      >
        <RiseText text="Lo hecho" from={-16} />
        <RiseText text="con alma" from={-4} />
        <RiseText text="permanece" from={10} style={{ fontStyle: "italic", color: color.honey[700], fontWeight: 420, fontSize: 184 }} />
      </div>
      <div style={{ position: "absolute", left: safe.x, right: safe.x, top: 700, height: 3, backgroundColor: color.ink, scale: `${rule} 1`, transformOrigin: "left" }} />
    </AbsoluteFill>
  );
};
