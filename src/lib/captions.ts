import type { Caption } from "@remotion/captions";

export type CaptionPage = { startMs: number; endMs: number; words: Caption[] };

const length = (words: Caption[]) => words.map((w) => w.text).join("").trim().length;

/** Agrupa palabras en páginas: corta por longitud, pausa, punto o coma tras una frase corta. */
export const paginate = (captions: Caption[], { maxChars = 30, gapMs = 350 } = {}): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  for (const word of captions) {
    const page = pages.at(-1);
    const last = page?.words.at(-1);
    const breaks =
      !page ||
      !last ||
      word.startMs - last.endMs > gapMs ||
      /[.!?…]$/.test(last.text) ||
      (/[,;:]$/.test(last.text) && length(page.words) >= 8) ||
      length([...page.words, word]) > maxChars;
    if (breaks) {
      const words = [word];
      // Un conector ("en", "de", "y") no cierra página: pasa con la frase que introduce.
      const orphan = page && page.words.length > 1 && last && word.startMs - last.endMs <= gapMs && /^\p{L}{1,3}$/u.test(last.text.trim());
      if (orphan) {
        page.words.pop();
        page.endMs = last.startMs;
        words.unshift(last);
      }
      pages.push({ startMs: words[0].startMs, endMs: word.endMs, words });
    } else {
      page.words.push(word);
      page.endMs = word.endMs;
    }
  }
  return pages;
};
