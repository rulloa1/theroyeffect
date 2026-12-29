import { describe, expect, it } from "vitest";
import { blockCount, buildForms } from "../shapes";

describe.each([false, true])("sculpture forms (small screen: %s)", (small) => {
  const forms = Object.entries(buildForms(small));
  const n = blockCount(small);

  it.each(forms)("%s fills every block with usable numbers", (_, form) => {
    expect(form.place.length).toBe(n * 4);
    expect(form.move.length).toBe(n * 4);
    for (const list of [form.place, form.size, form.color, form.move])
      expect(list.every(Number.isFinite)).toBe(true);
  });

  it.each([
    "page",
    "camera",
    "chat",
    "workflow",
    "research",
    "storyboard",
    "construction",
    "launch",
  ])("%s uses most of its blocks", (name) => {
    const size = buildForms(small)[name as "camera"].size;
    let used = 0;
    for (let i = 0; i < n; i += 1) if ((size[i * 4] ?? 0) > 0) used += 1;
    expect(used / n).toBeGreaterThan(0.8);
  });
});
