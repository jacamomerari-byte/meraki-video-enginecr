#!/usr/bin/env node
// Control de calidad de una entrega: node scripts/qc.mjs video.mp4 [--seconds 10] [--fps 30]
// Escribe <video>.qc.json y <video>.sheet.jpg. Sale con código 1 si algún criterio falla.
import { spawnSync } from "node:child_process";
import { openSync, readSync, closeSync, statSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { seconds: { type: "string" }, fps: { type: "string", default: "30" }, width: { type: "string", default: "1080" }, height: { type: "string", default: "1920" } },
});
const [file] = positionals;
if (!file) throw new Error("Uso: node scripts/qc.mjs video.mp4 [--seconds 10]");

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64e6 });
  if (r.error) throw r.error;
  return r;
};
const probe = run("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", file]);
if (probe.status !== 0) throw new Error(probe.stderr);
const { streams, format } = JSON.parse(probe.stdout);
const v = streams.find((s) => s.codec_type === "video");
const a = streams.find((s) => s.codec_type === "audio");
if (!v) throw new Error("El archivo no tiene pista de video");

// Orden de cajas MP4: moov antes que mdat permite reproducir mientras descarga.
const boxes = [];
const fd = openSync(file, "r");
for (let pos = 0, size = statSync(file).size; pos + 8 <= size; ) {
  const b = Buffer.alloc(16);
  readSync(fd, b, 0, 16, pos);
  let len = b.readUInt32BE(0);
  if (len === 1) len = Number(b.readBigUInt64BE(8));
  if (len === 0) len = size - pos;
  if (len < 8) break;
  boxes.push(b.toString("latin1", 4, 8));
  pos += len;
}
closeSync(fd);

const [num, den] = v.avg_frame_rate.split("/").map(Number);
const fps = num / den;
const duration = Number(format.duration);
const scan = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-an", "-vf", "blackdetect=d=0.4:pix_th=0.03:pic_th=0.995,freezedetect=n=0.0003:d=1", "-f", "null", "-"]);
const decode = run("ffmpeg", ["-v", "error", "-i", file, "-f", "null", "-"]);

const checks = [];
const check = (name, ok, value) => checks.push({ name, ok, value });
check("resolución", v.width === +values.width && v.height === +values.height, `${v.width}x${v.height}`);
check("fps", Math.abs(fps - values.fps) < 0.01, fps);
check("códec H.264 yuv420p", v.codec_name === "h264" && v.pix_fmt === "yuv420p", `${v.codec_name} ${v.profile} ${v.pix_fmt}`);
check("color bt709", v.color_space === "bt709" && v.color_primaries === "bt709" && v.color_transfer === "bt709", `${v.color_space}/${v.color_primaries}/${v.color_transfer}`);
if (values.seconds) check("duración", Math.abs(duration - values.seconds) <= 1 / fps, duration);
check("fotogramas = duración x fps", Math.abs(v.nb_read_frames - v.duration * fps) <= 1, Number(v.nb_read_frames));
check("inicio rápido (moov antes de mdat)", boxes.indexOf("moov") >= 0 && boxes.indexOf("moov") < boxes.indexOf("mdat"), boxes.join(" "));
check("decodifica sin errores", decode.status === 0 && !decode.stderr.trim(), decode.stderr.trim() || "ok");
const black = scan.stderr.match(/black_start:\S+ black_end:\S+/g) ?? [];
const frozen = scan.stderr.match(/freeze_start: \S+/g) ?? [];
check("sin tramos negros > 0,4 s", scan.status === 0 && !black.length, black.join("; ") || "ninguno");
check("sin tramos congelados > 1 s", scan.status === 0 && !frozen.length, frozen.join("; ") || "ninguno");
if (a) {
  const loud = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
  const m = JSON.parse(loud.stderr.slice(loud.stderr.lastIndexOf("{")));
  check("sonoridad -14 ±1 LUFS", Math.abs(Number(m.input_i) + 14) <= 1, m.input_i);
  check("pico real <= -1 dBTP", Number(m.input_tp) <= -1, m.input_tp);
}

const base = file.replace(/\.[^.]+$/, "");
const sheet = run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `fps=${12 / duration},scale=360:-2,tile=6x2`, "-frames:v", "1", "-q:v", "3", `${base}.sheet.jpg`]);
if (sheet.status !== 0) throw new Error(sheet.stderr);
const pass = checks.every((c) => c.ok);
const report = { file, pass, sizeMB: +(format.size / 1e6).toFixed(2), bitrateMbps: +(format.bit_rate / 1e6).toFixed(2), audio: a ? a.codec_name : "sin pista", checks };
writeFileSync(`${base}.qc.json`, JSON.stringify(report, null, 2) + "\n");
for (const c of checks) console.log(`${c.ok ? "PASA " : "FALLA"}  ${c.name}: ${c.value}`);
console.log(`Audio: ${report.audio} · ${report.sizeMB} MB · ${report.bitrateMbps} Mbps · revisar a ojo ${base}.sheet.jpg`);
process.exit(pass ? 0 : 1);
