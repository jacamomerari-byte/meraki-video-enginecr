import type { Edit } from "../lib/edit";

/** Muestra de marca sin tomas: permite renderizar el repositorio limpio, sin material privado. */
export const demo: Edit = {
  clips: [],
  captions: [],
  accents: [],
  tail: 10,
  scenes: [
    { kind: "card", start: 0, end: 2.6, tone: "burgundy", lines: [{ text: "SU VOZ", style: "bold", at: -0.2 }, { text: "tiene peso.", style: "accent", at: 0.35 }] },
    { kind: "card", start: 2.6, end: 5, tone: "noir", lines: [], art: "match" },
    { kind: "card", start: 5, end: 7.4, tone: "ivory", lines: [{ text: "MENSAJE", style: "bold" }, { text: "con dirección.", style: "accent", at: 5.4 }], art: "align" },
    { kind: "card", start: 7.4, end: 10, tone: "burgundy", lines: [{ text: "COMUNIQUE", style: "bold" }, { text: "con intención.", style: "accent", at: 7.8 }], note: "La elegancia del criterio." },
  ],
};
