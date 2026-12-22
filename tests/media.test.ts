// Prueba cada operación con material sintético generado al vuelo: ningún video vive en el repositorio.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";

const dir = mkdtempSync(join(tmpdir(), "meraki-"));
after(() => rmSync(dir, { recursive: true }));
const at = (name: string) => join(dir, name);
const sh = (cmd: string, args: string[]) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64e6 });
const ff = (...args: string[]) => {
  const r = sh("ffmpeg", ["-v", "error", "-y", ...args]);
  assert.equal(r.status, 0, r.stderr);
};
const media = (...args: string[]) => sh("node", ["scripts/media.mjs", ...args]);
const ok = (r: ReturnType<typeof sh>) => assert.equal(r.status, 0, r.stderr);
const video = (file: string) => JSON.parse(sh("ffprobe", ["-v", "error", "-count_frames", "-select_streams", "v", "-show_streams", "-of", "json", file]).stdout).streams[0];
/** Color medio RGB del primer fotograma. */
const mean = (file: string, crop = "iw:ih") => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `crop=${crop},scale=1:1:flags=area:in_color_matrix=bt709,format=rgb24`, "-frames:v", "1", "-f", "rawvideo", "-"]);
  return [...r.stdout.subarray(0, 3)];
};

test("normalize convierte HLG de iPhone a SDR 1080x1920 a 30 fps", () => {
  ff("-f", "lavfi", "-i", "testsrc2=s=540x960:r=24:d=1", "-vf", "format=yuv420p10le", "-c:v", "libx265", "-x265-params", "log-level=error", "-color_primaries", "bt2020", "-color_trc", "arib-std-b67", "-colorspace", "bt2020nc", at("hdr.mov"));
  const r = media("normalize", at("hdr.mov"), at("sdr.mp4"));
  ok(r);
  assert.match(r.stdout, /HDR convertido/);
  const v = video(at("sdr.mp4"));
  assert.deepEqual([v.width, v.height, v.avg_frame_rate, v.pix_fmt, v.color_transfer], [1080, 1920, "30/1", "yuv420p", "bt709"]);
  assert.equal(Number(v.nb_read_frames), 30);
});

test("normalize exige decidir el encuadre si el origen no es 9:16", () => {
  ff("-f", "lavfi", "-i", "testsrc2=s=640x360:r=30:d=0.5", at("wide.mp4"));
  assert.notEqual(media("normalize", at("wide.mp4"), at("w.mp4")).status, 0);
  ok(media("normalize", at("wide.mp4"), at("w.mp4"), "--fit", "pad"));
  assert.equal(video(at("w.mp4")).height, 1920);
});

test("grade calienta los medios y respeta negro, blanco y duración", () => {
  ff("-f", "lavfi", "-i", "color=0x808080:s=270x480:r=30:d=0.5", "-vf", "drawbox=0:0:90:480:black:fill,drawbox=180:0:90:480:white:fill,scale=out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709", at("gray.mp4"));
  ok(media("lut", at("look.cube")));
  ok(media("grade", at("gray.mp4"), at("graded.mp4"), "--lut", at("look.cube"), "--mix", "1"));
  const [r, , b] = mean(at("graded.mp4"), "40:480:115:0");
  assert.ok(r - b >= 12, `medio r=${r} b=${b}`);
  assert.ok(Math.max(...mean(at("graded.mp4"), "40:480:20:0")) <= 6);
  assert.ok(Math.min(...mean(at("graded.mp4"), "40:480:210:0")) >= 249);
  assert.equal(video(at("graded.mp4")).nb_read_frames, video(at("gray.mp4")).nb_read_frames);
});

test("master entrega -14 LUFS y la música cede ante la voz", () => {
  // "Voz": ruido rosa los primeros 4 s y silencio después. Música: tono de 220 Hz.
  ff("-f", "lavfi", "-i", "anoisesrc=c=pink:r=48000:d=8:a=0.3", "-af", "highpass=f=1000,volume='if(lt(t,4),1,0)':eval=frame", at("voz.wav"));
  ff("-f", "lavfi", "-i", "sine=f=220:r=48000:d=3", at("musica.wav"));
  ok(media("master", at("voz.wav"), at("m.m4a"), "--music", at("musica.wav")));
  const out = sh("ffmpeg", ["-hide_banner", "-nostats", "-i", at("m.m4a"), "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr;
  const m = JSON.parse(out.slice(out.lastIndexOf("{")));
  assert.ok(Math.abs(Number(m.input_i) + 14) <= 1, `${m.input_i} LUFS`);
  assert.ok(Number(m.input_tp) <= -1, `${m.input_tp} dBTP`);
  const level = (from: number) =>
    Number(sh("ffmpeg", ["-hide_banner", "-ss", String(from), "-t", "2", "-i", at("m.m4a"), "-af", "bandpass=f=220:w=20,bandpass=f=220:w=20,volumedetect", "-f", "null", "-"]).stderr.match(/mean_volume: (\S+)/)![1]);
  assert.ok(level(5.5) - level(1) >= 6, `con voz ${level(1)} dB, sin voz ${level(5.5)} dB`);
});

test("still acerca la imagen y dura lo pedido", () => {
  ff("-f", "lavfi", "-i", "color=white:s=1080x1920", "-vf", "drawbox=340:760:400:400:black:fill", "-frames:v", "1", at("img.png"));
  ok(media("still", at("img.png"), at("still.mp4"), "--seconds", "1", "--zoom", "1.5"));
  assert.equal(Number(video(at("still.mp4")).nb_read_frames), 30);
  ff("-sseof", "-0.05", "-i", at("still.mp4"), "-frames:v", "1", at("last.png"));
  assert.ok(mean(at("last.png"))[0] < mean(at("still.mp4"))[0] - 10, "el cuadro negro debe ocupar más al final");
});

test("nunca escribe sobre el original", () => {
  assert.notEqual(media("still", at("img.png"), at("img.png")).status, 0);
});

test("el control de calidad rechaza una entrega defectuosa", () => {
  ff("-f", "lavfi", "-i", "color=black:s=720x1280:r=25:d=2", at("bad.mp4"));
  const r = sh("node", ["scripts/qc.mjs", at("bad.mp4"), "--seconds", "10"]);
  assert.equal(r.status, 1);
  for (const name of ["resolución", "fps", "duración", "sin tramos negros"]) assert.match(r.stdout, new RegExp(`FALLA\\s+${name}`));
});
