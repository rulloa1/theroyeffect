import { describe, expect, it } from "vitest";
import { cueAt } from "../director";
import { blockCount, buildForms } from "../shapes";

const mark = (form: "monogram" | "page" | "tunnel", top: number) => ({
  form,
  tone: form === "page" ? "light" : "dark",
  key: form,
  top,
  bottom: top + 1000,
  from: top + 250,
  to: top + 750,
});
const marks = [mark("monogram", 0), mark("page", 1000), mark("tunnel", 2000)];

describe("cueAt", () => {
  it("holds a form still in the middle of its scene", () => {
    expect(cueAt(marks, 1500)).toMatchObject({ from: "page", to: "page", mix: 0, tone: "light" });
  });
  it("morphs across the boundary without a jump", () => {
    const before = cueAt(marks, 999)!;
    const after = cueAt(marks, 1001)!;
    expect(before).toMatchObject({ from: "monogram", to: "page" });
    expect(after).toMatchObject({ from: "monogram", to: "page" });
    expect(after.mix - before.mix).toBeLessThan(0.01);
  });
  it("changes tone halfway", () => {
    expect(cueAt(marks, 990)?.tone).toBe("dark");
    expect(cueAt(marks, 1010)?.tone).toBe("light");
  });
  it("stays on the last form past the end, and copes with no scenes", () => {
    expect(cueAt(marks, 9999)).toMatchObject({ from: "tunnel", to: "tunnel" });
    expect(cueAt([], 10)).toBeNull();
  });
});

describe("buildForms", () => {
  it("gives every form the same number of finite blocks", () => {
    for (const small of [true, false]) {
      const n = blockCount(small);
      for (const form of Object.values(buildForms(small))) {
        expect(form.place.length).toBe(n * 4);
        expect(form.size.length).toBe(n * 4);
        expect([...form.place, ...form.size, ...form.color].every(Number.isFinite)).toBe(true);
      }
    }
  });
});
