#!/usr/bin/env node
// Renderiza y valida: node scripts/render.mjs [Composición] [segundos]
import { spawnSync } from "node:child_process";
const [id = "MerakiPoc", seconds = "10"] = process.argv.slice(2);
if (!/^[A-Za-z0-9-]+$/.test(id)) throw new Error("Nombre de composición no válido");
for (const args of [
  ["npx", "remotion", "render", "src/index.ts", id, `out/${id}.mp4`, "--log=error"],
  ["node", "scripts/qc.mjs", `out/${id}.mp4`, "--seconds", seconds],
]) {
  const r = spawnSync(args[0], args.slice(1), { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
