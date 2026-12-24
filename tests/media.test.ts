// Prueba cada operación con material sintético generado al vuelo: ningún video vive en el repositorio.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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

test("correct quita rojo, baja saturación y no mueve los neutros sin pedirlo", () => {
  const bt709 = ["-vf", "scale=out_color_matrix=bt709,format=yuv420p", "-colorspace", "bt709"];
  ff("-f", "lavfi", "-i", "color=0xC87864:s=270x480:r=30:d=0.5", ...bt709, at("skin.mp4"));
  ok(media("correct", at("skin.mp4"), at("skin2.mp4"), "--red", "0.95", "--sat", "0.85"));
  const [before, now] = [mean(at("skin.mp4")), mean(at("skin2.mp4"))];
  assert.ok(now[0] - now[2] < before[0] - before[2] - 15, `${before} -> ${now}`);
  assert.equal(video(at("skin2.mp4")).nb_read_frames, video(at("skin.mp4")).nb_read_frames);
  ff("-f", "lavfi", "-i", "color=0x808080:s=270x480:r=30:d=0.5", ...bt709, at("gray.mp4"));
  ok(media("correct", at("gray.mp4"), at("gray2.mp4"), "--sat", "0.5"));
  mean(at("gray2.mp4")).forEach((x) => assert.ok(Math.abs(x - 128) <= 3));
});

test("grade aplica el LUT con la intensidad pedida", () => {
  writeFileSync(at("invert.cube"), "LUT_3D_SIZE 2\n1 1 1\n0 1 1\n1 0 1\n0 0 1\n1 1 0\n0 1 0\n1 0 0\n0 0 0\n");
  ff("-f", "lavfi", "-i", "color=black:s=270x480:r=30:d=0.2", "-colorspace", "bt709", at("black.mp4"));
  ok(media("grade", at("black.mp4"), at("half.mp4"), "--lut", at("invert.cube"), "--mix", "0.5"));
  assert.ok(Math.abs(mean(at("half.mp4"))[0] - 128) <= 6, String(mean(at("half.mp4"))));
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

test("master coloca el efecto en su segundo exacto, con y sin música", () => {
  ff("-f", "lavfi", "-i", "sine=f=2500:r=48000:d=0.2", "-af", "volume=-6dB,adelay=6000,apad=whole_dur=8", at("fx.wav"));
  for (const music of [[], ["--music", at("musica.wav")]]) {
    ok(media("master", at("voz.wav"), at("fx.m4a"), "--sfx", at("fx.wav"), ...music));
    const level = (from: number) =>
      Number(sh("ffmpeg", ["-hide_banner", "-ss", String(from), "-t", "0.15", "-i", at("fx.m4a"), "-af", "bandpass=f=2500:w=100,bandpass=f=2500:w=100,volumedetect", "-f", "null", "-"]).stderr.match(/mean_volume: (\S+)/)![1]);
    assert.ok(level(6.03) - level(5.7) >= 20 && level(6.03) - level(6.5) >= 20, `${level(5.7)} ${level(6.03)} ${level(6.5)}`);
  }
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

test("normalize --conform lleva 24 fps a 30 conservando cada fotograma y rechaza otras velocidades", () => {
  ff("-f", "lavfi", "-i", "testsrc2=s=270x480:r=24:d=1", at("b24.mp4"));
  ff("-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=0.5", at("b30.mp4"));
  ok(media("normalize", at("b24.mp4"), at("b.mp4"), "--conform", "--restore"));
  const v = video(at("b.mp4"));
  assert.deepEqual([v.avg_frame_rate, Number(v.nb_read_frames)], ["30/1", 24]);
  assert.notEqual(media("normalize", at("b30.mp4"), at("c.mp4"), "--conform").status, 0);
});
