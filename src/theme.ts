// Tokens de marca provisionales: única fuente de color y tipografía del motor.
export const color = {
  ink: "#0F0D0B",
  beige: "#E9DFCF",
  white: "#FBF8F3",
  honey: { 100: "#F2D49B", 300: "#E3B464", 500: "#CF9235", 700: "#9A6118", 900: "#4A2A08", 950: "#2A1804" },
} as const;

export const font = { display: "Fraunces", text: "Inter" } as const;

// Zona segura para interfaces de Reels/TikTok en 1080x1920.
export const safe = { x: 90, top: 220, bottom: 400 } as const;
