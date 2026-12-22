import { loadFont } from "@remotion/fonts";
import bodoni from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-standard-normal.woff2";
import bodoniItalic from "@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-standard-italic.woff2";
import dmSans from "@fontsource-variable/dm-sans/files/dm-sans-latin-standard-normal.woff2";
import { font } from "./theme";

// Fuentes empaquetadas: el render no depende de la red.
const format = "woff2" as const;
loadFont({ family: font.sans, url: dmSans, weight: "100 1000", format });
loadFont({ family: font.accent, url: bodoni, weight: "400 900", format });
loadFont({ family: font.accent, url: bodoniItalic, weight: "400 900", style: "italic", format });
