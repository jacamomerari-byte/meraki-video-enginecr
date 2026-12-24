type Box = { left: number; top: number; width: number };

/** Geometría de cada formato. Las medidas son del lienzo de edición, antes de girarlo. */
export type Layout = {
  width: number;
  height: number;
  /** El lienzo se edita horizontal y se gira 90° dentro del video vertical. */
  rotated?: boolean;
  /** Subtítulo sobre la toma completa; `lines` es el máximo de líneas. */
  caption: Box & { lines: number };
  shadow: "top" | "bottom" | "left";
  /** Punto fijo del acercamiento, en proporción. */
  anchor: [number, number];
  band: { window: Box & { height: number }; scale: number; offset: [number, number]; title: Box; caption: Box & { lines: number }; art: { left: number; top: number; size: number } };
  card: { left: number; right: number; top: number; bottom: number; label: number; art: number; artLeft: number };
};

const portrait: Layout = {
  width: 1080,
  height: 1920,
  caption: { left: 108, top: 188, width: 822, lines: 1 },
  shadow: "top",
  anchor: [0.5, 0.19],
  band: {
    window: { left: 108, top: 620, width: 864, height: 1300 },
    scale: 0.8,
    offset: [0, -236],
    title: { left: 108, top: 165, width: 864 },
    caption: { left: 108, top: 520, width: 864, lines: 1 },
    art: { left: 733, top: 165, size: 270 },
  },
  card: { left: 100, right: 100, top: 360, bottom: 320, label: 210, art: 860, artLeft: 0 },
};

export const layouts = {
  /** Aire sobre la cabeza: subtítulo arriba. */
  portrait,
  /** Rostro pegado al borde superior: subtítulo sobre el pecho. */
  portraitLow: {
    ...portrait,
    caption: { left: 108, top: 1480, width: 822, lines: 1 },
    shadow: "bottom",
    anchor: [0.5, 0.3],
    band: { ...portrait.band, window: { left: 108, top: 560, width: 810, height: 1360 }, scale: 0.75, offset: [0, 0], caption: { left: 108, top: 456, width: 864, lines: 1 } },
  },
  /** Toma horizontal que se ve girando el teléfono. La columna izquierda queda libre de cara. */
  landscape: {
    width: 1920,
    height: 1080,
    rotated: true,
    caption: { left: 150, top: 230, width: 390, lines: 4 },
    shadow: "left",
    anchor: [0.62, 0.35],
    band: {
      window: { left: 720, top: 0, width: 1200, height: 1080 },
      scale: 1,
      offset: [-370, 0],
      title: { left: 150, top: 200, width: 540 },
      caption: { left: 150, top: 700, width: 500, lines: 3 },
      art: { left: 150, top: 420, size: 200 },
    },
    card: { left: 150, right: 330, top: 200, bottom: 100, label: 100, art: 620, artLeft: 420 },
  },
} satisfies Record<string, Layout>;

export type LayoutName = keyof typeof layouts;
export const layoutOf = (name?: LayoutName): Layout => layouts[name ?? "portrait"];
