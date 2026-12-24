#!/usr/bin/env node
// Operaciones de media con FFmpeg. Nunca modifica el original.
//   normalize entrada salida [--fit crop|pad]        1080x1920, 30 fps constantes, SDR bt709 (convierte HDR de iPhone)
//             [--restore]  limpia ruido y recupera nitidez con moderación   [--conform]  24 fps a 30 sin repetir fotogramas (1,25x, sin audio)
//   correct entrada salida [--red 1 --green 1 --blue 1 --sat 1]  balance por canal y saturación
//   grade entrada salida --lut x.cube [--mix 0.6]    aplica LUT con intensidad
//   master entrada salida [--music pista]            -14 LUFS, pico real bajo -1 dBTP; la música baja bajo la voz
//   still imagen salida [--seconds 4] [--zoom 1.12]  acercamiento lento sobre imagen fija
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    fit: { type: "string" },
    restore: { type: "boolean", default: false },
    conform: { type: "boolean", default: false },
    lut: { type: "string" },
    mix: { type: "string", default: "0.6" },
    music: { type: "string" },
    "music-level": { type: "string", default: "-22" },
    sfx: { type: "string" },
    seconds: { type: "string", default: "4" },
    red: { type: "string", default: "1" },
    green: { type: "string", default: "1" },
    blue: { type: "string", default: "1" },
    sat: { type: "string", default: "1" },
    zoom: { type: "string", default: "1.12" },
  },
});
const [command, ...paths] = positionals;

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64e6 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} falló:\n${r.stderr}`);
  return r;
};
const probe = (file) => JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]).stdout).streams;
const number = (name, min, max) => {
  const n = Number(opt[name]);
  if (!(n >= min && n <= max)) throw new Error(`--${name} debe estar entre ${min} y ${max}`);
  return n;
};
const BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
const X264 = ["-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", ...BT709, "-movflags", "+faststart"];
const TARGET_LUFS = -14;
const write = (args, out) => run("ffmpeg", ["-v", "error", "-y", ...args, out]);

const commands = {
  normalize([input, out]) {
    const v = probe(input).find((s) => s.codec_type === "video");
    if (!v) throw new Error("Sin pista de video");
    const turn = Math.abs(v.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? 0) % 180 === 90;
    const ratio = turn ? v.height / v.width : v.width / v.height;
    if (Math.abs(ratio - 9 / 16) > 0.01 && !["crop", "pad"].includes(opt.fit))
      throw new Error(`Proporción ${ratio.toFixed(3)}, no 9:16. Decide --fit crop (recorta) o --fit pad (bandas).`);
    const hdr = ["arib-std-b67", "smpte2084"].includes(v.color_transfer);
    const tone = hdr ? "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv," : "";
    const size =
      opt.fit === "pad"
        ? "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:-1:-1:color=0x0F0D0B"
        : "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920";
    // El ruido se quita antes de ampliar; la nitidez se da después y solo en luma, para no alisar ni teñir la piel.
    const [clean, sharp] = opt.restore ? ["hqdn3d=1.5:1.5:3:3,", ",unsharp=5:5:0.55:5:5:0"] : ["", ""];
    const [num, den] = v.avg_frame_rate.split("/").map(Number);
    if (opt.conform && Math.abs(num / den - 24) > 0.2) throw new Error(`--conform es para material de 24 fps; este tiene ${(num / den).toFixed(2)}`);
    const pace = opt.conform ? "setpts=N/(30*TB)," : "";
    write(["-i", input, "-map", "0:v:0", ...(opt.conform ? ["-an"] : ["-map", "0:a:0?"]), "-vf", `${pace}${tone}${clean}${size}${sharp},setsar=1,fps=30,format=yuv420p`, ...X264, "-c:a", "aac", "-b:a", "256k", "-ar", "48000"], out);
    console.log(hdr ? "HDR convertido a SDR bt709" : "Origen SDR");
  },

  correct([input, out]) {
    const [r, g, b] = ["red", "green", "blue"].map((name) => number(name, 0.7, 1.3));
    const sat = number("sat", 0, 1.5);
    // Trabaja en RGB: ganancia por canal y saturación sobre la luma bt709.
    const luma = [0.2126, 0.7152, 0.0722];
    const row = (i) => luma.map((l, j) => ((1 - sat) * l + (i === j ? sat : 0)) * [r, g, b][j]);
    const [R, G, B] = [0, 1, 2].map((i) => row(i).map((x) => x.toFixed(5)));
    const mixer = `rr=${R[0]}:rg=${R[1]}:rb=${R[2]}:gr=${G[0]}:gg=${G[1]}:gb=${G[2]}:br=${B[0]}:bg=${B[1]}:bb=${B[2]}`;
    write(["-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-vf", `scale=in_color_matrix=bt709:in_range=tv,format=gbrp,colorchannelmixer=${mixer},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, ...X264, "-c:a", "copy"], out);
  },

  grade([input, out]) {
    if (!opt.lut) throw new Error("Falta --lut");
    const mix = number("mix", 0, 1);
    const lut = resolve(opt.lut);
    if (/[':\\,;[\]]/.test(lut)) throw new Error("La ruta del LUT tiene caracteres que FFmpeg interpreta; muévelo a una ruta simple");
    write(
      ["-i", input, "-filter_complex", `[0:v]scale=in_color_matrix=bt709:in_range=tv,format=gbrp,split[a][b];[b]lut3d=${lut}[g];[g][a]blend=all_mode=normal:all_opacity=${mix},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`, "-map", "[v]", "-map", "0:a?", ...X264, "-c:a", "copy"],
      out,
    );
  },

  master([input, out]) {
    const hasVideo = probe(input).some((s) => s.codec_type === "video");
    const inputs = ["-i", input, ...(opt.music ? ["-stream_loop", "-1", "-i", opt.music] : []), ...(opt.sfx ? ["-i", opt.sfx] : [])];
    const measure = (graph) => {
      const r = run("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph}loudnorm=print_format=json[a]`, "-map", "[a]", "-f", "null", "-"]);
      const m = JSON.parse(r.stderr.slice(r.stderr.lastIndexOf("{")));
      if (!Number.isFinite(Number(m.input_i))) throw new Error("El audio está en silencio: no se puede normalizar");
      return m;
    };
    let mix = "[0:a]aresample=48000[pre]";
    if (opt.music) {
      // Voz a -16 y música a su nivel antes de mezclar: el balance no depende de cómo se grabó cada una.
      const voice = -16 - Number(measure("[0:a]aresample=48000,").input_i);
      const music = Number(opt["music-level"]) - Number(measure("[1:a]atrim=0:60,aresample=48000,").input_i);
      mix = `[0:a]aresample=48000,volume=${voice.toFixed(2)}dB,asplit[voz][llave];[1:a]aresample=48000,volume=${music.toFixed(2)}dB[m];[m][llave]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=400[bajo];[voz][bajo]amix=inputs=2:duration=first:normalize=0[pre]`;
    }
    if (opt.sfx) {
      // Los efectos llegan ya nivelados y no se atenúan: son breves y están colocados a mano.
      if (!opt.music) mix = `[0:a]aresample=48000,volume=${(-16 - Number(measure("[0:a]aresample=48000,").input_i)).toFixed(2)}dB[pre]`;
      mix = `${mix.replace(/\[pre\]$/, "[base]")};[${opt.music ? 2 : 1}:a]aresample=48000[fx];[base][fx]amix=inputs=2:duration=first:normalize=0[pre]`;
    }
    // Ganancia + limitador de pico real (a 192 kHz). El limitador resta algo de sonoridad: se corrige midiendo.
    const chain = (gain) => `${mix};[pre]volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${10 ** (-2 / 20)}:attack=5:release=80:level=0,aresample=48000`;
    const before = Number(measure(`${mix};[pre]`).input_i);
    let gain = TARGET_LUFS - before;
    for (let i = 0; i < 3; i++) {
      const miss = TARGET_LUFS - Number(measure(`${chain(gain)},`).input_i);
      if (Math.abs(miss) < 0.3) break;
      gain += miss;
    }
    write([...inputs, "-filter_complex", `${chain(gain)}[a]`, ...(hasVideo ? ["-map", "0:v:0", "-c:v", "copy", "-movflags", "+faststart"] : []), "-map", "[a]", "-c:a", "aac", "-b:a", "256k"], out);
    console.log(`Entrada ${before} LUFS -> objetivo ${TARGET_LUFS}`);
  },

  still([input, out]) {
    const frames = Math.round(number("seconds", 0.5, 60) * 30);
    const zoom = number("zoom", 1, 2);
    // Se sobremuestrea x3 porque zoompan redondea a píxel entero y temblaría.
    write(
      ["-i", input, "-vf", `scale=3240:5760:force_original_aspect_ratio=increase,crop=3240:5760,zoompan=z='1+${zoom - 1}*(1-cos(PI*on/${frames}))/2':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${frames}:s=1080x1920:fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1`, "-frames:v", String(frames), ...X264, "-an"],
      out,
    );
  },
};

if (!Object.hasOwn(commands, command ?? "") || paths.length !== 2) {
  console.error("Uso: node scripts/media.mjs normalize|correct|grade|master|still ... (ver cabecera)");
  process.exit(2);
}
if (resolve(paths[0]) === resolve(paths[1])) throw new Error("La salida no puede ser el original");
commands[command](paths);
