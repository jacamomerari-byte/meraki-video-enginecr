import { Img, staticFile, useCurrentFrame } from "remotion";
import { ease, tween } from "../lib/anim";
import { frames, type Quote } from "../lib/edit";

/** Escala a la que el mensaje se ve dentro de la captura. */
const IN_CHAT = 0.63;

/** Mensaje que sale del chat hacia el frente, más ancho que la columna. */
export const PulledQuote = ({ quote, accent }: { quote: Quote; accent: string }) => {
  const frame = useCurrentFrame();
  const pop = frames(quote.pop);
  const shown = tween(frame, [frames(quote.at), frames(quote.at) + 6], [0, 1]);
  const p = tween(frame, [pop, pop + 12], [0, 1], ease.out);
  const line = tween(frame, [pop + 14, pop + 26], [0, 1], ease.inOut);
  return (
    <div
      style={{
        position: "relative",
        alignSelf: "stretch",
        margin: "0 -14px 0 -46px",
        opacity: shown,
        transformOrigin: "0 0",
        transform: `translate(${(1 - p) * 70}px, ${-14 + p * 44}px) scale(${IN_CHAT + (1 - IN_CHAT) * p})`,
        borderRadius: 44,
        overflow: "hidden",
        boxShadow: `0 ${26 * p}px ${60 * p}px rgba(23,23,23,${0.34 * p})`,
      }}
    >
      <Img src={staticFile(quote.src)} style={{ width: "100%", display: "block" }} />
      {quote.underline && (
        <div style={{ position: "absolute", left: `${quote.underline[0] * 100}%`, top: `${quote.underline[1] * 100}%`, width: `${quote.underline[2] * 100}%`, height: 6, backgroundColor: accent, transformOrigin: "left", scale: `${line} 1` }} />
      )}
    </div>
  );
};
