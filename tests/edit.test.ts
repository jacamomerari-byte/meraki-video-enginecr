import assert from "node:assert/strict";
import test from "node:test";
import { type Edit, mapCaptions, totalFrames, validateEdit } from "../src/lib/edit.ts";
import { enterClip } from "../src/lib/enter.ts";
import { footageView, subtitlePosition } from "../src/lib/framing.ts";
import { type Layout, layouts } from "../src/lib/layout.ts";

const word = (text: string, startMs: number, endMs: number) => ({ text, startMs, endMs, timestampMs: null, confidence: null });
const edit: Edit = {
  clips: [{ src: "a.mp4", from: 10, to: 12 }, { src: "a.mp4", from: 0, to: 3 }],
  captions: [word(" uno", 500, 900), word(" fuera", 5000, 5400), word(" diez", 10100, 10600)],
  accents: [],
  tail: 1,
  scenes: [{ kind: "video", start: 0, end: 2 }, { kind: "video", start: 2, end: 6 }],
};

test("al reordenar, los subtítulos siguen a su tramo y lo descartado desaparece", () => {
  assert.deepEqual(mapCaptions(edit).map((c) => [c.text, Math.round(c.startMs), Math.round(c.endMs)]), [[" diez", 100, 600], [" uno", 2500, 2900]]);
  assert.equal(totalFrames(edit), 180);
});

test("rechaza escenas solapadas o fuera de rango", () => {
  validateEdit(edit);
  assert.throws(() => validateEdit({ ...edit, scenes: [{ kind: "video", start: 0, end: 3 }, { kind: "video", start: 2, end: 4 }] }), /solapa/);
  assert.throws(() => validateEdit({ ...edit, scenes: [{ kind: "video", start: 5, end: 9 }] }), /rango/);
});

test("el subtítulo se oculta mientras la franja se mueve y queda fuera de la toma después", () => {
  const band = { kind: "band", tone: "ivory", lines: [], start: 1, end: 3 } as const;
  for (const layout of Object.values(layouts) as Layout[]) {
    assert.equal(subtitlePosition(layout, band, 31).visible, false);
    assert.equal(subtitlePosition(layout, band, 89).visible, false);
    const line = subtitlePosition(layout, band, 60);
    const view = footageView(layout, band, 60);
    assert.equal(line.visible, true);
    assert.ok(line.top + line.lines * 73 <= view.top || line.left + line.width <= view.left);
  }
});

test("en una franja la toma llena la ventana sin dejar huecos", () => {
  const band = { kind: "band", tone: "ivory", lines: [], start: 1, end: 3 } as const;
  for (const layout of Object.values(layouts) as Layout[]) {
    const v = footageView(layout, band, 60);
    assert.ok(v.x <= 0 && v.y <= 0 && v.x + layout.width * v.scale >= v.width - 1 && v.y + layout.height * v.scale >= v.height - 1);
  }
});

test("una transición de entrada exige una escena anterior pegada", () => {
  const iris = { kind: "iris", at: [540, 960] } as const;
  validateEdit({ ...edit, scenes: [{ kind: "video", start: 0, end: 2 }, { kind: "video", start: 2, end: 4, enter: iris }] });
  assert.throws(() => validateEdit({ ...edit, scenes: [{ kind: "video", start: 0, end: 2, enter: iris }] }), /transición/);
  assert.throws(() => validateEdit({ ...edit, scenes: [{ kind: "video", start: 0, end: 2 }, { kind: "video", start: 3, end: 4, enter: iris }] }), /transición/);
});

test("el iris nace de la figura indicada y siempre termina cubriendo el cuadro", () => {
  const scene = { kind: "video", start: 1, end: 3, enter: { kind: "iris", at: [1080, 1920], r: 40 } } as const;
  assert.equal(enterClip(scene, 30, layouts.portrait), "circle(40px at 1080px 1920px)");
  assert.equal(enterClip(scene, 60, layouts.portrait), undefined);
  assert.equal(enterClip({ kind: "video", start: 1, end: 3 }, 30, layouts.portrait), undefined);
});

test("la ventana que crece empieza exactamente en la franja y la franja no se retira", () => {
  const { left, top, width, height } = layouts.portrait.band.window;
  const scene = { kind: "broll", src: "x.mp4", start: 1, end: 3, enter: { kind: "expand", box: [left, top, width, height] } } as const;
  const [t, r, b, l] = enterClip(scene, 30, layouts.portrait)!.match(/[\d.]+/g)!.map(Number);
  assert.deepEqual([t, r, b, l], [top, 1080 - left - width, 1920 - top - height, left]);
  assert.equal(footageView(layouts.portrait, { kind: "band", tone: "ivory", lines: [], start: 0, end: 1, stay: true }, 30).top, top);
});
