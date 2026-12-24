import type { Caption } from "@remotion/captions";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { tween } from "../lib/anim";
import { paginate } from "../lib/captions";
import { font } from "../theme";

const HOLD_MS = 400;
type Props = { captions: Caption[]; accents: string[]; box: { left: number; top: number; width: number; lines: number }; tone: { fg: string; accent: string } };

/** Subtítulo: cada palabra aparece cuando se dice. */
export const Subtitles = ({ captions, accents, box, tone }: Props) => {
  const { fps } = useVideoConfig();
  const ms = (useCurrentFrame() / fps) * 1000;
  const pages = useMemo(() => paginate(captions), [captions]);
  const page = pages.find((p, i) => ms >= p.startMs - 40 && ms < Math.min(p.endMs + HOLD_MS, (pages[i + 1]?.startMs ?? Infinity) - 40));
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: box.left, top: box.top, ...(box.lines > 1 && { width: box.width, flexWrap: "wrap" }), display: "flex", alignItems: "baseline", columnGap: 14, whiteSpace: "nowrap", fontFamily: font.sans, fontSize: 56, fontWeight: 400, lineHeight: 1.3, letterSpacing: "-0.01em", color: tone.fg }}>
      {page.words.map((w) => {
        const p = tween(ms, [w.startMs - 40, w.startMs + 160], [0, 1]);
        const accent = accents.includes(w.text.trim().replace(/[.,!?¿¡]/g, "").toLowerCase());
        return (
          <span key={w.startMs} style={{ opacity: p, translate: `0 ${(1 - p) * 14}px`, ...(accent && { fontFamily: font.accent, fontStyle: "italic", fontSize: 66, fontWeight: 500, fontVariationSettings: '"opsz" 14', color: tone.accent }) }}>
            {w.text.trim()}
          </span>
        );
      })}
    </div>
  );
};
