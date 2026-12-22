#!/usr/bin/env node
// Diagnóstico real del entorno: ejecuta cada herramienta, no solo mira si existe.
// node scripts/doctor.mjs  ·  Sale con 1 si falta algo obligatorio.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { cpus, totalmem } from "node:os";

const sh = (cmd, args, env) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 60000, env: { ...process.env, ...env } });
  return { ok: !r.error && r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
};
const rows = [];
const add = (name, required, r, show = (o) => o.split("\n")[0]) => rows.push({ name, required, ok: r.ok, detail: r.ok ? show(r.out) : r.out.split("\n")[0] || "no disponible" });

add("Node.js >= 22", true, { ok: Number(process.versions.node.split(".")[0]) >= 22, out: process.version });
add("Python", false, sh("python3", ["--version"]));
add("FFprobe", true, sh("ffprobe", ["-version"]));
add("FFmpeg codifica H.264 + AAC", true, sh("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "testsrc2=d=0.2", "-f", "lavfi", "-i", "sine=d=0.2", "-c:v", "libx264", "-c:a", "aac", "-f", "null", "-"]), () => sh("ffmpeg", ["-version"]).out.split("\n")[0]);
const filters = sh("ffmpeg", ["-hide_banner", "-filters"]).out;
const missing = ["zscale", "tonemap", "lut3d", "loudnorm", "sidechaincompress", "zoompan", "blackdetect", "freezedetect"].filter((f) => !new RegExp(`\\s${f}\\s`).test(filters));
add("Filtros de FFmpeg", true, { ok: !missing.length, out: missing.length ? `faltan: ${missing.join(", ")}` : "HDR, LUT, sonoridad, ducking, detección" });
const remotion = "node_modules/remotion/package.json";
add("Remotion", true, { ok: existsSync(remotion), out: existsSync(remotion) ? JSON.parse(readFileSync(remotion, "utf8")).version : "ejecuta npm ci" });
const list = sh("npx", ["remotion", "compositions", "src/index.ts"]);
add("Chromium abre la composición", true, { ok: list.ok && list.out.includes("MerakiPoc"), out: list.ok ? "MerakiPoc" : list.out });
const python = process.env.MERAKI_PYTHON ?? (existsSync(".venv/bin/python") ? ".venv/bin/python" : "python3");
add("Transcripción: sherpa-onnx", false, sh(python, ["-c", "import sherpa_onnx, numpy; print(sherpa_onnx.__version__)"]), (o) => o.split("\n").at(-1));
const model = process.env.MERAKI_ASR_MODEL ?? ".models/parakeet-tdt-0.6b-v3-int8";
add("Transcripción: modelo", false, { ok: existsSync(`${model}/encoder.int8.onnx`), out: existsSync(`${model}/encoder.int8.onnx`) ? model : "ejecuta npm run setup:asr" });

for (const r of rows) console.log(`${r.ok ? "OK   " : r.required ? "FALTA" : "AVISO"}  ${r.name}: ${r.detail}`);
console.log(`Máquina: ${cpus().length} CPU · ${(totalmem() / 2 ** 30).toFixed(0)} GB RAM`);
process.exit(rows.every((r) => r.ok || !r.required) ? 0 : 1);
