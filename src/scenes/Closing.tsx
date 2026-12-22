import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { color, font } from "../theme";

const RINGS = 15;

/** Anillo orgánico: círculo deformado por armónicos, como una huella dactilar. */
const ring = (index: number, frame: number) => {
  const r = 70 + index * 43;
  const pts = Array.from({ length: 121 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    const k = 1 + 0.07 * Math.sin(3 * a + index * 0.32 + frame / 46) + 0.05 * Math.sin(2 * a - index * 0.21 - frame / 60);
    return `${(Math.cos(a) * r * k * 0.86).toFixed(1)} ${(Math.sin(a) * r * k * 1.2).toFixed(1)}`;
  });
  return `M ${pts.join(" L ")}`;
};

export const Closing = () => {
  const frame = useCurrentFrame();
  const push = tween(frame, [0, 104], [1.12, 1], ease.out);
  return (
    <AbsoluteFill style={{ backgroundColor: interpolateColors(frame, [0, 26], [color.honey[950], color.ink]) }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 860) scale(${push}) rotate(${-8 + frame * 0.06})`}>
          {Array.from({ length: RINGS }, (_, i) => {
            const p = tween(frame, [i * 1.4 - 8, i * 1.4 + 34], [0, 1], ease.inOut);
            return (
              <path
                key={i}
                d={ring(i, frame)}
                pathLength={1}
                fill="none"
                stroke={i % 3 === 0 ? color.honey[500] : color.honey[700]}
                strokeWidth={3}
                strokeDasharray={`${p} 1`}
                opacity={p > 0 ? 0.85 - i * 0.025 : 0}
              />
            );
          })}
        </g>
      </svg>
      <AbsoluteFill style={{ opacity: tween(frame, [20, 44], [0, 1]), background: "radial-gradient(ellipse 62% 21% at 50% 45.5%, rgba(15,13,11,0.93) 35%, rgba(15,13,11,0) 100%)" }} />
      <div style={{ position: "absolute", top: 690, width: "100%", textAlign: "center", fontFamily: font.display, color: color.white, fontSize: 280, lineHeight: 1.15, letterSpacing: "-0.05em" }}>
        {[..."Meraki"].map((char, i) => {
          // El eje de peso de la fuente variable crece: la palabra se entinta.
          const p = tween(frame, [-2 + i * 3, 36 + i * 3], [0, 1]);
          return (
            <span key={i} style={{ display: "inline-block", opacity: p, translate: `0 ${(1 - p) * 46}px`, fontVariationSettings: `"wght" ${100 + p * 340}, "opsz" 144, "SOFT" 40` }}>
              {char}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1030,
          width: "100%",
          textAlign: "center",
          fontFamily: font.display,
          fontStyle: "italic",
          fontSize: 56,
          fontWeight: 360,
          color: color.honey[300],
          opacity: tween(frame, [28, 50], [0, 1]),
          translate: `0 ${tween(frame, [28, 54], [22, 0])}px`,
        }}
      >
        amor y oficio en una misma obra
      </div>
    </AbsoluteFill>
  );
};
