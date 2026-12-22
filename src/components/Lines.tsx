import type { CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import { tween } from "../lib/anim";
import { frames, type Line } from "../lib/edit";
import { font } from "../theme";

const styles: Record<Line["style"], CSSProperties> = {
  bold: { fontFamily: font.sans, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1 },
  regular: { fontFamily: font.sans, fontWeight: 400, letterSpacing: "-0.015em", lineHeight: 1.2 },
  accent: { fontFamily: font.accent, fontStyle: "italic", fontWeight: 420, fontVariationSettings: '"opsz" 30', letterSpacing: "-0.01em", lineHeight: 1.18 },
};

/** Titular con máscara vertical de 270 ms por línea. */
export const Lines = ({ lines, start, size, fg, accent }: { lines: Line[]; start: number; size: number; fg: string; accent: string }) => {
  const frame = useCurrentFrame();
  return lines.map((line, i) => {
    const at = frames(line.at ?? start + i * 0.1);
    const p = tween(frame, [at, at + 8], [0, 1]);
    return (
      <div key={i} style={{ ...styles[line.style], fontSize: line.size ?? size * (line.style === "accent" ? 1.12 : 1), color: line.style === "accent" ? accent : fg, whiteSpace: "nowrap", clipPath: "inset(-0.05em -1em -0.08em -1em)" }}>
        <div style={{ translate: `0 ${(1 - p) * 125}%` }}>{line.text}</div>
      </div>
    );
  });
};

export const Label = ({ color }: { color: string }) => (
  <div style={{ fontFamily: font.sans, fontWeight: 600, fontSize: 28, letterSpacing: "0.02em", color }}>ELLA ES RUTH</div>
);
