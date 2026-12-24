import type { Caption } from "@remotion/captions";
import type { Tone } from "../theme.ts";
import type { LayoutName } from "./layout.ts";

export type ArtName = "match" | "store" | "talk" | "align" | "formats" | "budgets" | "bag" | "funnel" | "plates" | "cargo" | "contrast" | "hub" | "tower" | "pieces" | "route";
export type Line = { text: string; style: "bold" | "regular" | "accent"; size?: number; at?: number };
/** Mensaje recortado de un chat: aparece a su tamaño, se despega en `pop` y crece. `underline`: x, y y ancho en proporción. */
export type Quote = { src: string; at: number; pop: number; underline?: [number, number, number] };
/**
 * Cómo entra una escena sobre la anterior; sin esto, corte directo.
 * iris: un círculo crece desde `at` (píxeles), con radio inicial `r` para nacer de una figura ya dibujada.
 * expand: ocupa de golpe la ventana `box` (x, y, ancho, alto) y crece hasta ser el fondo. Pensada para salir de una franja con `stay`.
 * Sobre una toma, el iris nace en una esquina baja: la cara es lo último que cubre.
 */
export type Enter = { kind: "iris"; at: [number, number]; r?: number } | { kind: "expand"; box: [number, number, number, number] };
type Base = { start: number; end: number; enter?: Enter };

/** Tiempos de escena en segundos del video final. */
export type Scene = Base &
  (
    | { kind: "card"; tone: Tone; lines: Line[]; art?: ArtName; beats?: number[]; note?: string; captions?: boolean; images?: { src: string; at: number }[]; quote?: Quote }
    /** `stay`: la toma no vuelve a cuadro completo al terminar. */
    | { kind: "band"; tone: Tone; lines: Line[]; art?: { name: ArtName; at: number }[]; captions?: boolean; stay?: boolean }
    /** Título entre el fondo y la persona. `cutout`: recorte de scripts/matte.py que empieza con la escena. */
    | { kind: "depth"; tone: Tone; lines: Line[]; cutout: string; top: number }
    /** Toma de apoyo sin audio; la voz sigue por debajo. `veil`: fondo sólido tras el subtítulo, para pantallas con texto.
     *  `tone`: la toma horizontal va entera, a lo ancho, sobre ese color. */
    | { kind: "broll"; src: string; from?: number; zoom?: number; veil?: boolean; tone?: Tone }
    | { kind: "video"; zoom?: number; mono?: boolean }
  );

export type Edit = {
  /** Geometría de la pieza; por defecto, vertical con subtítulo arriba. */
  layout?: LayoutName;
  /** Segundos que dura el aviso de girar el teléfono (solo en horizontal). */
  turnNotice?: number;
  /** Tramos del original, en el orden final. `src` es un archivo dentro de media/. */
  clips: { src: string; from: number; to: number }[];
  /** Subtítulos con tiempos del original. */
  captions: Caption[];
  /** Archivo opcional dentro de media/ con los subtítulos. */
  captionsSrc?: string;
  /** Palabras que van en Bodoni cursiva. */
  accents: string[];
  scenes: Scene[];
  /** Música y efectos que compone scripts/soundtrack.py; Remotion no los usa. */
  score?: { start: number; end: number; bars: number; mood: "groove" | "stroll" | "still" | "end" }[];
  /** Semitonos que se desplaza la música. */
  transpose?: number;
  sfx?: { name: string; at: number; end?: number; gain?: number }[];
  /** Segundos sin toma al final. */
  tail: number;
};

export const FPS = 30;
export const frames = (seconds: number) => Math.round(seconds * FPS);

/** Tramos con su posición final en fotogramas enteros. */
export const layoutClips = (edit: Edit) => {
  let start = 0;
  return edit.clips.map((clip) => {
    const duration = frames(clip.to - clip.from);
    const placed = { ...clip, start, duration };
    start += duration;
    return placed;
  });
};

export const totalFrames = (edit: Edit) => layoutClips(edit).reduce((sum, c) => sum + c.duration, 0) + frames(edit.tail);

/** Pasa los subtítulos al tiempo final. Una palabra pertenece al tramo que contiene su punto medio. */
export const mapCaptions = (edit: Edit): Caption[] =>
  layoutClips(edit).flatMap(({ from, to, start }) => {
    const offset = (start / FPS - from) * 1000;
    return edit.captions
      .filter((c) => (c.startMs + c.endMs) / 2 >= from * 1000 && (c.startMs + c.endMs) / 2 < to * 1000)
      .map((c) => ({ ...c, startMs: Math.max(c.startMs, from * 1000) + offset, endMs: Math.min(c.endMs, to * 1000) + offset }));
  });

export const validateEdit = (edit: Edit) => {
  const total = totalFrames(edit) / FPS;
  if (total <= 0) throw new Error("La edición no tiene duración");
  for (const c of edit.clips) if (!(c.from >= 0 && c.to > c.from)) throw new Error(`Tramo inválido: ${c.from}–${c.to}`);
  edit.scenes.forEach((s, i) => {
    if (!(s.start >= 0 && s.end > s.start && s.end <= total + 1 / FPS)) throw new Error(`Escena ${i} fuera de rango: ${s.start}–${s.end} de ${total.toFixed(2)} s`);
    if (s.enter && (!i || Math.abs(s.start - edit.scenes[i - 1].end) > 1e-6)) throw new Error(`La escena ${i} tiene transición de entrada y no sigue a otra`);
    if (i && s.start < edit.scenes[i - 1].end - 1e-6) throw new Error(`La escena ${i} se solapa con la anterior`);
  });
};
