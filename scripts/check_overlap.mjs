#!/usr/bin/env node
// Comprueba que los subtítulos sobre la toma no toquen cara ni manos.
// node scripts/check_overlap.mjs edit.json captions.json zonas.json
import { readFileSync } from "node:fs";
import { FPS, frames, layoutClips, mapCaptions } from "../src/lib/edit.ts";
import { footageView, NOTICE, noticeIn, subtitlePosition } from "../src/lib/framing.ts";
import { layoutOf } from "../src/lib/layout.ts";
import { paginate } from "../src/lib/captions.ts";

const [editFile, captionsFile, zonesFile] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const edit = { ...read(editFile), captions: read(captionsFile) };
const zones = read(zonesFile);
const layout = layoutOf(edit.layout);
const LINE = 73; // alto de una línea de Subtitles.tsx
const notice = frames(edit.turnNotice ?? 0);
const hits = [];
// El aviso ocupa la parte alta del video vertical, que es la izquierda del lienzo girado.
for (let frame = 0; frame < notice; frame++) {
  const v = footageView(layout, edit.scenes[0], frame, notice);
  const edge = NOTICE.height * noticeIn(notice, frame);
  const zone = zones.reduce((a, b) => (Math.abs(b.t - frame / FPS) < Math.abs(a.t - frame / FPS) ? b : a));
  for (const [x0] of [zone.face, ...zone.hands].filter(Boolean)) if (v.x + x0 * layout.width < edge) hits.push(`aviso ${(frame / FPS).toFixed(1)} s`);
}
let samples = 0;
for (const page of paginate(mapCaptions(edit)))
  for (let t = page.startMs / 1000; t < page.endMs / 1000; t += 1 / FPS) {
    const scene = edit.scenes.find((s) => t >= s.start && t < s.end);
    if (scene?.kind === "card") continue; // la pausa cubre la toma
    const frame = Math.round(t * FPS);
    const line = subtitlePosition(layout, scene, frame);
    if (!line.visible || t < (edit.turnNotice ?? 0)) continue;
    const BOX = [line.left, line.top, line.left + line.width, line.top + line.lines * LINE + 12];
    const clip = layoutClips(edit).find((c) => t * FPS >= c.start && t * FPS < c.start + c.duration);
    if (!clip) continue;
    const at = t - clip.start / FPS + clip.from;
    const zone = zones.reduce((a, b) => (Math.abs(b.t - at) < Math.abs(a.t - at) ? b : a));
    samples++;
    const z = scene?.zoom ?? 1;
    const v = footageView(layout, scene, frame);
    const [ax, ay] = [layout.anchor[0] * layout.width, layout.anchor[1] * layout.height];
    const x = (p) => v.left + v.x + (ax + (p * layout.width - ax) * z) * v.scale;
    const y = (p) => v.top + v.y + (ay + (p * layout.height - ay) * z) * v.scale;
    // Lo que queda fuera de la ventana no se ve.
    const px = ([x0, y0, x1, y1]) => [Math.max(x(x0), v.left), Math.max(y(y0), v.top), x(x1), y(y1)];
    for (const [what, box] of [["cara", zone.face], ...zone.hands.map((h) => ["mano", h])]) {
      if (!box) continue;
      const [x0, y0, x1, y1] = px(box);
      if (x0 < BOX[2] && x1 > BOX[0] && y0 < BOX[3] && y1 > BOX[1]) hits.push(`${t.toFixed(1)} s ${what} (y ${Math.round(y0)})`);
    }
  }
console.log(`${samples} muestras · ${hits.length} cruces${hits.length ? `: ${hits.join(", ")}` : ""}`);
process.exit(samples && !hits.length ? 0 : 1);
