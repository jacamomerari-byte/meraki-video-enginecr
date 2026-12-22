import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RiseText } from "../components/RiseText";
import { ease, tween } from "../lib/anim";
import { color, font } from "../theme";

const CX = 540;
const CY = 1000;
const SURFACE = 1215;
const HIT = 46;
const DIVE: [number, number] = [92, 121];

/** Pantalla monocromática: todo vive en la familia miel. La cámara entra en la gota. */
export const Drop = () => {
  const frame = useCurrentFrame();
  const drift = tween(frame, [0, 84], [1, 1.1], (t) => t);
  const dive = tween(frame, DIVE, [0, 1], ease.inOut);
  const zoom = drift * Math.pow(14, dive);
  const y = tween(frame, [24, HIT], [-1250, 0], (t) => t * t) + Math.sin(Math.max(0, frame - HIT) / 9) * 9;
  const since = Math.max(0, frame - HIT);
  const squash = since > 0 ? Math.exp(-since / 7) * Math.sin(since / 2.4) * 0.16 : 0;
  const detail = tween(frame, [DIVE[0], DIVE[0] + 12], [1, 0], ease.inOut);

  return (
    <AbsoluteFill style={{ backgroundColor: color.honey[500], overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, ${color.honey[300]} 0%, ${color.honey[500]} 62%)` }} />
      <div
        style={{
          position: "absolute",
          top: 330,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          fontFamily: font.display,
          fontStyle: "italic",
          fontWeight: 380,
          fontSize: 370,
          lineHeight: 1.15,
          letterSpacing: "-0.05em",
          fontVariationSettings: '"opsz" 144, "SOFT" 60',
          color: color.honey[700],
          transformOrigin: `${CX}px ${CY - 330}px`,
          scale: zoom,
          opacity: detail,
        }}
      >
        <RiseText text="huella" from={HIT - 6} stagger={3} />
      </div>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})`}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = tween(frame, [HIT + i * 7, HIT + i * 7 + 62], [0, 1]);
            return (
              <ellipse
                key={i}
                cx={CX}
                cy={SURFACE}
                rx={p * 620}
                ry={p * 150}
                fill="none"
                stroke={color.honey[700]}
                strokeWidth={9 * (1 - p) + 1.5}
                opacity={(p > 0 ? 1 - p * 0.85 : 0) * detail}
              />
            );
          })}
          <ellipse cx={CX} cy={SURFACE} rx={tween(frame, [24, HIT], [20, 105])} ry={tween(frame, [24, HIT], [5, 22])} fill={color.honey[700]} opacity={0.6 * tween(frame, [24, HIT], [0, 1]) * detail} />
          <g transform={`translate(${CX} ${CY + y}) scale(${1 + squash} ${1 - squash})`}>
            <path d="M 0 -215 C 26 -120 132 -40 132 52 A 132 132 0 0 1 -132 52 C -132 -40 -26 -120 0 -215 Z" fill={color.honey[950]} />
            <path d="M -86 62 C -86 104 -58 134 -22 142" fill="none" stroke={color.honey[500]} strokeWidth={13} strokeLinecap="round" opacity={detail} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
