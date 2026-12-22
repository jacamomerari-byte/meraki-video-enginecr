// Marca «ella es RUTH», libro v1.2 (diciembre de 2026). Única fuente de color y tipografía.
export const color = {
  noir: "#171717",
  ivory: "#F4F0E8",
  butter: "#F5E5A3",
  burgundy: "#702C40",
  stone: "#B7B0A5",
  midnight: "#20364F",
  espresso: "#49382F",
} as const;

export type Tone = "noir" | "ivory" | "butter" | "burgundy";

/** Combinaciones permitidas por el libro. No hay amarillo sobre marfil. */
export const tones: Record<Tone, { bg: string; fg: string; accent: string }> = {
  noir: { bg: color.noir, fg: color.ivory, accent: color.butter },
  ivory: { bg: color.ivory, fg: color.noir, accent: color.burgundy },
  butter: { bg: color.butter, fg: color.noir, accent: color.burgundy },
  burgundy: { bg: color.burgundy, fg: color.ivory, accent: color.butter },
};

export const font = { sans: "DM Sans", accent: "Bodoni Moda" } as const;

/** Zona de trabajo para reels en 1080x1920. */
export const safe = { top: 150, bottom: 320, left: 100, right: 180 } as const;
