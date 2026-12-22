#!/usr/bin/env node
// Renderiza y valida: node scripts/render.mjs [edit.json] [salida.mp4] [--music m.wav] [--sfx e.wav] [--music-level -22]
// Sin argumentos renderiza la muestra de marca. Con audio, iguala la sonoridad a -14 LUFS.
import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync } from "node:fs";
import { dirname } from "node:path";

const args = process.argv.slice(2);
const flags = args.findIndex((a) => a.startsWith("--"));
const sound = flags < 0 ? [] : args.slice(flags);
const [props, out = "out/demo.mp4"] = flags < 0 ? args : args.slice(0, flags);
const run = (cmd, ...args) => {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
mkdirSync(dirname(out), { recursive: true });
run("npx", "remotion", "render", "src/index.ts", "Reel", out, "--log=error", "--concurrency=100%", ...(props ? [`--props=${props}`] : ["--muted"]));
if (props) {
  const mastered = out.replace(/\.mp4$/, ".master.mp4");
  run("node", "scripts/media.mjs", "master", out, mastered, ...sound);
  renameSync(mastered, out);
}
run("node", "scripts/qc.mjs", out);
