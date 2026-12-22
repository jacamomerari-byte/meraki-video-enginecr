import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const names = ["strategic-video-editing", "motion-graphics", "editorial-typography", "cinematic-color-grading", "sound-design", "dynamic-subtitles", "image-to-video", "brand-identity", "quality-control"];

for (const name of names)
  test(`habilidad ${name}: completa y con rutas reales`, () => {
    const text = readFileSync(`.claude/skills/${name}/SKILL.md`, "utf8");
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .{40,}\\n---\\n`));
    for (const section of ["Principios", "Procedimiento técnico", "Herramientas", "Criterios de aceptación", "Pruebas", "Estado"]) assert.ok(text.includes(`\n## ${section}`), section);
    for (const [path] of text.matchAll(/\b(?:src|scripts)\/[\w./-]+\.(?:tsx?|mjs|py|sh)\b/g)) assert.ok(existsSync(path), path);
  });
