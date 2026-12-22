import type { CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";

/** Letras que suben desde una máscara. El recorte deja aire para tildes y descendentes. */
export const RiseText = ({ text, from, stagger = 2, style }: { text: string; from: number; stagger?: number; style?: CSSProperties }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ whiteSpace: "pre", clipPath: "inset(-0.05em -1em -0.2em -1em)", ...style }}>
      {[...text].map((char, i) => {
        const p = tween(frame, [from + i * stagger, from + i * stagger + 24], [0, 1]);
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", translate: `0 ${(1 - p) * 1.45}em`, rotate: `${(1 - p) * 8}deg` }}>
            {char}
          </span>
        );
      })}
    </div>
  );
};
