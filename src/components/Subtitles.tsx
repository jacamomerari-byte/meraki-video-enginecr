import type { Caption } from "@remotion/captions";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ease, tween } from "../lib/anim";
import { paginate } from "../lib/captions";
import { color, font, safe } from "../theme";

const HOLD_MS = 180;

/** Subtítulos por palabra: cada una entra con su tiempo y un trazo miel sigue la voz. */
export const Subtitles = ({ captions, lightFrom }: { captions: Caption[]; lightFrom: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pages = useMemo(() => paginate(captions), [captions]);
  const index = pages.findIndex((p, i) => ms >= p.startMs && ms < Math.min(p.endMs + HOLD_MS, pages[i + 1]?.startMs ?? Infinity));
  if (index < 0) return null;

  const page = pages[index];
  const light = frame >= lightFrom;
  const base = light ? color.white : color.honey[950];
  const accent = light ? color.honey[300] : color.honey[900];
  const exit = tween(ms, [page.endMs, page.endMs + HOLD_MS], [1, 0], ease.in);

  return (
    <div
      style={{
        position: "absolute",
        left: safe.x,
        right: safe.x,
        bottom: safe.bottom,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "0 16px",
        opacity: exit,
        fontFamily: font.text,
        fontSize: 54,
        fontWeight: 560,
        letterSpacing: "-0.02em",
        lineHeight: 1.35,
        color: base,
      }}
    >
      {page.words.map((w) => {
        const enter = tween(ms, [w.startMs - 60, w.startMs + 200], [0, 1]);
        const progress = tween(ms, [w.startMs, w.endMs], [0, 1], ease.inOut);
        const leave = tween(ms, [w.endMs, w.endMs + 220], [0, 1], ease.inOut);
        return (
          <span
            key={w.startMs}
            style={{ position: "relative", opacity: 0.28 + 0.72 * enter, translate: `0 ${(1 - enter) * 10}px` }}
          >
            {w.text.trim()}
            <span
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: -2,
                height: 5,
                borderRadius: 3,
                backgroundColor: accent,
                clipPath: `inset(0 ${(1 - progress) * 100}% 0 ${leave * 100}%)`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
};
