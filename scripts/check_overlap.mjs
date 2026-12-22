#!/usr/bin/env node
// Comprueba que los subtítulos sobre la toma no toquen cara ni manos.
// node scripts/check_overlap.mjs edit.json captions.json zonas.json
import { readFileSync } from "node:fs";
import { BAND_TOP, FPS, layoutClips, mapCaptions } from "../src/lib/edit.ts";
import { framing, SUBTITLE, subtitlePosition } from "../src/lib/framing.ts";
import { paginate } from "../src/lib/captions.ts";

const [editFile, captionsFile, zonesFile] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const edit = { ...read(editFile), captions: read(captionsFile) };
const zones = read(zonesFile);
const hits = [];
let samples = 0;
for (const page of paginate(mapCaptions(edit)))
  for (let t = page.startMs / 1000; t < page.endMs / 1000; t += 1 / FPS) {
    const scene = edit.scenes.find((s) => t >= s.start && t < s.end);
    if (scene?.kind === "card") continue; // la pausa cubre la toma
    const frame = Math.round(t * FPS);
    const line = subtitlePosition(scene, frame);
    if (!line.visible) continue;
    const BOX = [SUBTITLE.left, line.top, SUBTITLE.right, line.top + SUBTITLE.height];
    const clip = layoutClips(edit).find((c) => t * FPS >= c.start && t * FPS < c.start + c.duration);
    if (!clip) continue;
    const at = t - clip.start / FPS + clip.from;
    const zone = zones.reduce((a, b) => (Math.abs(b.t - at) < Math.abs(a.t - at) ? b : a));
    samples++;
    const z = scene?.zoom ?? 1;
    // Misma geometría que Footage.tsx: acercamiento y, en franja, ventana reducida al pie.
    const f = framing(scene, frame);
    const scale = 1 - 0.2 * f;
    const x = (v) => 108 * f + (540 + (v * 1080 - 540) * z) * scale;
    const y = (v) => BAND_TOP * f + f * (1920 - BAND_TOP - 1536) + (365 + (v * 1920 - 365) * z) * scale;
    const px = ([x0, y0, x1, y1]) => [x(x0), Math.max(y(y0), BAND_TOP * f), x(x1), y(y1)];
    for (const [what, box] of [["cara", zone.face], ...zone.hands.map((h) => ["mano", h])]) {
      if (!box) continue;
      const [x0, y0, x1, y1] = px(box);
      if (x0 < BOX[2] && x1 > BOX[0] && y0 < BOX[3] && y1 > BOX[1]) hits.push(`${t.toFixed(1)} s ${what} (y ${Math.round(y0)})`);
    }
  }
console.log(`${samples} muestras · ${hits.length} cruces${hits.length ? `: ${hits.join(", ")}` : ""}`);
process.exit(samples && !hits.length ? 0 : 1);
