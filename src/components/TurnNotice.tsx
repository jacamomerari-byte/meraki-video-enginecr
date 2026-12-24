import { useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { NOTICE, noticeIn } from "../lib/framing";
import { safe, tones } from "../theme";
import { Lines } from "./Lines";

/** Aviso para girar el teléfono. Va derecho: se lee antes de girarlo. El dibujo gira en el sentido correcto. */
export const TurnNotice = ({ end }: { end: number }) => {
  const frame = useCurrentFrame();
  const { bg, fg, accent } = tones.burgundy;
  const turn = tween(frame, [14, 34], [0, 1], ease.inOut) - tween(frame, [50, 54], [0, 1]) + tween(frame, [56, 74], [0, 1], ease.inOut);
  return (
    <div style={{ position: "absolute", inset: "0 0 auto 0", height: NOTICE.height, backgroundColor: bg, translate: `0 ${-NOTICE.height * (1 - noticeIn(end, frame))}px` }}>
      <div style={{ position: "absolute", left: safe.left + 8, top: 220 }}>
        <Lines lines={[{ text: "VOLTEE", style: "bold", at: -0.3 }, { text: "su celular.", style: "accent", at: -0.2 }]} start={0} size={112} fg={fg} accent={accent} />
      </div>
      <svg viewBox="-150 -150 300 300" width={330} height={330} style={{ position: "absolute", right: 90, top: 185, overflow: "visible" }}>
        <g transform={`rotate(${-90 * turn})`} fill="none" stroke={fg} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
          <rect x={-58} y={-108} width={116} height={216} rx={18} />
          <path d="M -14 -88 L 14 -88" stroke={accent} />
          {/* La persona está acostada en la pantalla y queda derecha al girar. */}
          <g transform="rotate(90)" stroke={accent}>
            <circle cx={0} cy={-14} r={17} />
            <path d="M -34 34 C -34 8 34 8 34 34" />
          </g>
        </g>
        <path d="M 118 -62 A 134 134 0 0 0 62 -118 M 62 -118 L 88 -122 M 62 -118 L 74 -94" fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
