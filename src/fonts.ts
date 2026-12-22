import { loadFont } from "@remotion/fonts";
import fraunces from "@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2";
import frauncesItalic from "@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2";
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2";
import { font } from "./theme";

// Fuentes empaquetadas: el render no depende de la red.
const weight = "100 900";
const format = "woff2" as const;
loadFont({ family: font.display, url: fraunces, weight, format });
loadFont({ family: font.display, url: frauncesItalic, weight, style: "italic", format });
loadFont({ family: font.text, url: inter, weight, format });
