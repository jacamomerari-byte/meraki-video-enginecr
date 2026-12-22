import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(17);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setOverwriteOutput(true);

// Sin variable, Remotion descarga su propio navegador (opción recomendada por ellos).
// En redes que bloquean remotion.media: MERAKI_BROWSER=/ruta/a/chrome-headless-shell
if (process.env.MERAKI_BROWSER) Config.setBrowserExecutable(process.env.MERAKI_BROWSER);

// El material privado vive en media/, fuera de git, y Remotion lo sirve desde ahí.
if (existsSync("media")) Config.setPublicDir("media");
