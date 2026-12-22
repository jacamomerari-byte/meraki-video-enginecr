import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { paginate } from "../src/lib/captions.ts";

const word = (text: string, startMs: number, endMs: number) => ({ text, startMs, endMs, timestampMs: null, confidence: null });
const texts = (pages: ReturnType<typeof paginate>) => pages.map((p) => p.words.map((w) => w.text).join("").trim());

test("corta por pausa, puntuación y longitud", () => {
  assert.deepEqual(texts(paginate([word(" a", 0, 100), word(" b", 600, 700)])), ["a", "b"]);
  assert.deepEqual(texts(paginate([word(" fin.", 0, 100), word(" Otra", 100, 200)])), ["fin.", "Otra"]);
  assert.deepEqual(texts(paginate([word(" uno", 0, 1), word(" dos", 1, 2)], { maxChars: 5 })), ["uno", "dos"]);
});

test("un conector no queda huérfano al final de la página", () => {
  const pages = paginate([word(" dejas", 0, 10), word(" en", 10, 20), word(" cada", 20, 30)], { maxChars: 9 });
  assert.deepEqual(texts(pages), ["dejas", "en cada"]);
  assert.equal(pages[0].endMs, 10);
});

test("lista vacía no produce páginas", () => assert.deepEqual(paginate([]), []));

test("los subtítulos de la prueba son monótonos, legibles y caben en 10 s", () => {
  const captions = JSON.parse(readFileSync(new URL("../src/data/poc-captions.json", import.meta.url), "utf8"));
  captions.forEach((c: any, i: number) => {
    assert.ok(c.endMs > c.startMs);
    if (i) assert.ok(c.startMs >= captions[i - 1].endMs);
  });
  assert.ok(captions.at(-1).endMs <= 10000);
  for (const p of paginate(captions)) {
    const chars = p.words.map((w) => w.text).join("").trim().length;
    assert.ok(chars / ((p.endMs - p.startMs) / 1000) <= 20, "más de 20 caracteres por segundo");
  }
});
