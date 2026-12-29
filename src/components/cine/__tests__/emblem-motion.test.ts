import { describe, expect, it } from "vitest";
import { coast } from "../emblem-motion";

/** Lets go of the emblem and waits five seconds. */
const release = (yaw: number, speed: number, fps = 60) => {
  const spin = { yaw, speed };
  for (let i = 0; i < 5 * fps; i++) coast(spin, 1 / fps);
  return spin;
};

describe("coast", () => {
  it("returns to the face it started on after a small nudge", () => {
    expect(release(0.6, 0).yaw).toBeCloseTo(0, 2);
  });
  it("goes on to the other face once past the edge", () => {
    expect(release(1.8, 0).yaw).toBeCloseTo(Math.PI, 2);
  });
  it.each([
    [0.3, 14],
    [-2, -14],
    [5, 6],
  ])("always stops facing the visitor (yaw %s, speed %s)", (yaw, speed) => {
    for (const fps of [20, 60, 120]) {
      const spin = release(yaw, speed, fps);
      const turns = spin.yaw / Math.PI;
      expect(Math.abs(turns - Math.round(turns))).toBeLessThan(0.01);
      expect(Math.abs(spin.speed)).toBeLessThan(0.02);
    }
  });
});
