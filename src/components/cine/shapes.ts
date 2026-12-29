/**
 * The forms the sculpture takes. Every form uses the same number of blocks, so
 * any form can turn into any other. Units: the R stands 6 tall.
 */
import { MONOGRAM, MONOGRAM_SMALL } from "./monogram";

export type FormName =
  | "monogram"
  | "page"
  | "tunnel"
  | "camera"
  | "chat"
  | "workflow"
  | "skyline"
  | "braid"
  | "research"
  | "storyboard"
  | "construction"
  | "launch";

/** xyz + phase: where a block sits in the light pulse. Below zero, it stays unlit. */
export interface Form {
  place: Float32Array;
  /** Width, height, depth + rotation about z. */
  size: Float32Array;
  color: Float32Array;
  /**
   * How a block moves by itself: a centre x and y, how fast it turns about that
   * centre, and a beat. A positive beat stretches it, a negative one makes it hop.
   */
  move: Float32Array;
}

type Move = readonly [number, number, number, number];
const STILL: Move = [0, 0, 0, 0];

type RGB = readonly [number, number, number];
const WARM: RGB = [0.93, 0.88, 0.8];
const RED: RGB = [0.78, 0.012, 0.01];
const STEEL: RGB = [0.085, 0.088, 0.095];
const ASH: RGB = [0.3, 0.29, 0.275];
/** Firelight. */
const LAMP: RGB = [1, 0.62, 0.26];

/** Deterministic, so the sculpture is the same on every visit. */
function randomizer(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

class Builder {
  readonly form: Form;
  private i = 0;
  constructor(readonly n: number) {
    this.form = {
      place: new Float32Array(n * 4),
      size: new Float32Array(n * 4),
      color: new Float32Array(n * 3),
      move: new Float32Array(n * 4),
    };
  }
  /** Blocks asked for, including any that did not fit. */
  wanted = 0;
  add(p: RGB, s: RGB, c: RGB, phase = 0, rotation = 0, move: Move = STILL) {
    this.wanted += 1;
    if (this.i >= this.n) return;
    this.form.place.set([p[0], p[1], p[2], phase], this.i * 4);
    this.form.size.set([s[0], s[1], s[2], rotation], this.i * 4);
    this.form.color.set(c, this.i * 3);
    this.form.move.set(move, this.i * 4);
    this.i += 1;
  }
  /** Blocks a form has no use for shrink to nothing inside it. */
  done(): Form {
    const used = Math.max(1, this.i);
    for (let k = this.i; k < this.n; k += 1) {
      const from = (k * 7919) % used;
      for (let a = 0; a < 4; a += 1) {
        this.form.place[k * 4 + a] = this.form.place[from * 4 + a] ?? 0;
        this.form.move[k * 4 + a] = this.form.move[from * 4 + a] ?? 0;
      }
      for (let a = 0; a < 3; a += 1)
        this.form.color[k * 3 + a] = this.form.color[from * 3 + a] ?? 0;
    }
    return this.form;
  }
}

/** Doubles the R's resolution and smooths the steps out of its curves. */
function refine(rows: readonly string[]) {
  const near = [-1, 0, 1, 2];
  return Array.from({ length: rows.length * 2 }, (_, j) =>
    Array.from({ length: rows[0]!.length * 2 }, (_, i) => {
      const u = (i - 0.5) / 2;
      const v = (j - 0.5) / 2;
      let all = 0;
      let warm = 0;
      let red = 0;
      for (const dy of near)
        for (const dx of near) {
          const x = Math.floor(u) + dx;
          const y = Math.floor(v) + dy;
          const weight = Math.exp(-((x - u) ** 2 + (y - v) ** 2) / 0.9);
          const cell = rows[y]?.[x];
          all += weight;
          if (cell === "w") warm += weight;
          if (cell === "r") red += weight;
        }
      if ((warm + red) / all < 0.46) return ".";
      return red > warm ? "r" : "w";
    }).join(""),
  );
}

const refined = new Map<boolean, string[]>();
function monogramRows(small: boolean) {
  const known = refined.get(small);
  if (known) return known;
  const rows = refine(small ? MONOGRAM_SMALL : MONOGRAM);
  refined.set(small, rows);
  return rows;
}

export function blockCount(small: boolean) {
  return monogramRows(small).reduce((sum, row) => sum + row.replaceAll(".", "").length, 0);
}

/**
 * Orders a form's blocks left to right, then bottom to top. Block 1 of one form
 * becomes block 1 of the next, so sorted forms hand over in a clean sweep
 * instead of crossing through each other.
 */
function arrange(form: Form): Form {
  const n = form.place.length / 4;
  const x = (i: number) => form.place[i * 4] ?? 0;
  const y = (i: number) => form.place[i * 4 + 1] ?? 0;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => x(a) - x(b));
  const strip = Math.ceil(n / 48);
  const sorted: number[] = [];
  for (let k = 0; k < n; k += strip)
    sorted.push(...order.slice(k, k + strip).sort((a, b) => y(a) - y(b)));
  const pick = (from: Float32Array, width: number) => {
    const to = new Float32Array(from.length);
    sorted.forEach((i, k) => to.set(from.subarray(i * width, (i + 1) * width), k * width));
    return to;
  };
  return {
    place: pick(form.place, 4),
    size: pick(form.size, 4),
    color: pick(form.color, 3),
    move: pick(form.move, 4),
  };
}

function monogram(n: number, small: boolean): Form {
  const b = new Builder(n);
  const rnd = randomizer(7);
  const rows = monogramRows(small);
  const h = rows.length;
  const w = rows[0]!.length;
  const cell = 6 / h;
  rows.forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (ch === ".") return;
      const depth = 1.7 + rnd() * 0.12;
      const lift = ch === "r" ? -0.32 : 0;
      b.add(
        [(i - w / 2 + 0.5) * cell, (h / 2 - j - 0.5) * cell, lift - depth / 2 + 0.75],
        [cell * 0.99, cell * 0.99, depth],
        ch === "r" ? RED : WARM,
        i / w + j / h,
      );
    });
  });
  return b.done();
}

/** Web development: a browser window pulled into layers, a cursor on the button. */
function page(n: number): Form {
  const card = (x: number, z: number): Slab[] => [
    { x, y: -1.85, w: 2.3, h: 1.15, z, d: 0.2, c: ASH, inside: rounded(2.3, 1.15, 0.14) },
    { x: x - 0.72, y: -1.62, w: 0.42, h: 0.42, z: z + 0.16, d: 0.16, c: RED },
    { x: x + 0.3, y: -1.56, w: 1.1, h: 0.13, z: z + 0.16, d: 0.14, c: WARM },
    { x: x + 0.12, y: -1.8, w: 0.74, h: 0.1, z: z + 0.16, d: 0.12, c: WARM },
  ];
  return assemble(n, {
    slabs: [
      // Window and address bar
      { x: 0, y: 0, w: 8.2, h: 5.6, z: -0.6, d: 0.16, c: STEEL, inside: rounded(8.2, 5.6, 0.3) },
      { x: 0, y: 2.42, w: 7.8, h: 0.42, z: -0.42, d: 0.2, c: ASH, inside: rounded(7.8, 0.42, 0.2) },
      { x: 0.5, y: 2.42, w: 4.2, h: 0.2, z: -0.26, d: 0.14, c: WARM },
      // Headline, two lines of text and the button
      { x: -1.95, y: 1.42, w: 3.5, h: 0.44, z: 0.2, d: 0.3, c: WARM },
      { x: -2.4, y: 0.8, w: 2.6, h: 0.44, z: 0.2, d: 0.3, c: WARM },
      { x: -2.15, y: 0.24, w: 3.1, h: 0.12, z: 0.1, d: 0.14, c: ASH },
      { x: -2.4, y: 0.02, w: 2.6, h: 0.12, z: 0.1, d: 0.14, c: ASH },
      {
        x: -2.8,
        y: -0.55,
        w: 1.8,
        h: 0.56,
        z: 0.5,
        d: 0.34,
        c: RED,
        inside: rounded(1.8, 0.56, 0.18),
      },
      // The picture: a sun over two hills
      {
        x: 2.05,
        y: 0.5,
        w: 3.3,
        h: 2.7,
        z: 0.35,
        d: 0.22,
        c: WARM,
        inside: rounded(3.3, 2.7, 0.2),
      },
      {
        x: 2.05,
        y: -0.2,
        w: 3.3,
        h: 1.3,
        z: 0.58,
        d: 0.24,
        c: STEEL,
        inside: (x, y) =>
          y < 0.62 - Math.abs(x + 0.55) * 0.95 || y < 0.3 - Math.abs(x - 0.85) * 0.75,
      },
      ...card(-2.6, 0.15),
      ...card(0, 0.3),
      ...card(2.6, 0.45),
      // Cursor, just off the button
      {
        x: -0.7,
        y: -0.5,
        w: 0.8,
        h: 1.15,
        z: 1.1,
        d: 0.22,
        c: WARM,
        inside: (x, y) => {
          const across = x + 0.4;
          const down = 0.575 - y;
          const tail = Math.abs(across - 0.3 - (down - 0.6) * 0.45) < 0.09 && down > 0.5;
          return tail || (across < down * 0.85 && down + across * 0.5 < 0.95);
        },
      },
    ],
    discs: [
      ...[-3.6, -3.32, -3.04].map((x, i) => ({
        x,
        y: 2.42,
        r0: 0,
        r1: 0.1,
        z: -0.26,
        d: 0.14,
        c: i === 0 ? RED : STEEL,
      })),
      { x: 2.75, y: 1.15, r0: 0, r1: 0.36, z: 0.56, d: 0.24, c: RED },
    ],
  });
}

/** Immersive 3D: portals running away from the viewer, each lit along its inner edge. */
function tunnel(n: number): Form {
  const b = new Builder(n);
  const gates = 18;
  // Three beams a side: two make the frame, a thin one lines the opening.
  const per = Math.floor(n / gates / 4 / 3);
  for (let g = 0; g < gates; g += 1) {
    const z = 5 - g * 2.45;
    const twist = g * 0.1;
    const frame = [STEEL, ASH, WARM][g % 3]!;
    for (let side = 0; side < 4; side += 1)
      for (let lane = 0; lane < 3; lane += 1) {
        const half = [3.18, 3.42, 3.7][lane]!;
        for (let k = 0; k < per; k += 1) {
          const t = ((k + 0.5) / per) * 2 - 1;
          const a = twist + (side * Math.PI) / 2;
          const x = t * half;
          b.add(
            [x * Math.cos(a) - half * Math.sin(a), x * Math.sin(a) + half * Math.cos(a), z],
            [((2 * half) / per) * 0.99, lane ? 0.27 : 0.09, [0.95, 0.75, 0.5][lane]!],
            lane ? frame : g % 3 === 1 ? RED : WARM,
            g / gates,
            a,
          );
        }
      }
  }
  return b.done();
}

/** A flat piece, tiled. `inside` cuts its outline, measured from its centre. */
interface Slab {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  d: number;
  c: RGB;
  inside?: (x: number, y: number) => boolean;
  move?: Move;
}

/** A round piece, tiled in rings so its edge stays smooth. */
interface Disc {
  x: number;
  y: number;
  r0: number;
  r1: number;
  z: number;
  d: number;
  c: RGB;
  inside?: (r: number, angle: number) => boolean;
  spin?: number;
  /** Used instead of a spin. */
  move?: Move;
}

/** A straight run of blocks. The light travels from its start to its end. */
interface Rod {
  from: readonly [number, number];
  to: readonly [number, number];
  z: number;
  d: number;
  t: number;
  c: RGB;
  phase?: number;
  lit?: boolean;
}

interface Kit {
  slabs?: Slab[];
  discs?: Disc[];
  rods?: Rod[];
}

function lay(b: Builder, kit: Kit, s: number) {
  for (const p of kit.slabs ?? []) {
    const cols = Math.max(1, Math.round(p.w / s));
    const rows = Math.max(1, Math.round(p.h / s));
    const tw = p.w / cols;
    const th = p.h / rows;
    for (let j = 0; j < rows; j += 1)
      for (let i = 0; i < cols; i += 1) {
        const x = (i + 0.5) * tw - p.w / 2;
        const y = p.h / 2 - (j + 0.5) * th;
        if (p.inside && !p.inside(x, y)) continue;
        b.add([p.x + x, p.y + y, p.z], [tw * 0.99, th * 0.99, p.d], p.c, -1, 0, p.move);
      }
  }
  for (const p of kit.discs ?? []) {
    const rings = Math.max(1, Math.round((p.r1 - p.r0) / s));
    const step = (p.r1 - p.r0) / rings;
    const move: Move = p.move ?? [p.x, p.y, p.spin ?? 0, 0];
    for (let k = 0; k < rings; k += 1) {
      const r = p.r0 + (k + 0.5) * step;
      const count = Math.max(4, Math.round((r * Math.PI * 2) / s));
      const wide = (r * Math.PI * 2) / count;
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2;
        if (p.inside && !p.inside(r, a)) continue;
        b.add(
          [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.z],
          [step * 0.99, wide * 0.99, p.d],
          p.c,
          -1,
          a,
          move,
        );
      }
    }
  }
  for (const p of kit.rods ?? []) {
    const dx = p.to[0] - p.from[0];
    const dy = p.to[1] - p.from[1];
    const len = Math.hypot(dx, dy);
    const count = Math.max(2, Math.round(len / s));
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      b.add(
        [p.from[0] + dx * t, p.from[1] + dy * t, p.z],
        [(len / count) * 0.99, p.t, p.d],
        p.c,
        p.lit === false ? -1 : (p.phase ?? 0) + t * len * 0.35,
        Math.atan2(dy, dx),
      );
    }
  }
}

/** Draws a form with the finest blocks that still fit the count every form shares. */
function fit(n: number, draw: (b: Builder, s: number) => void): Form {
  let low = 0.03;
  let high = 0.6;
  let best = new Builder(n);
  for (let k = 0; k < 9; k += 1) {
    const s = (low + high) / 2;
    const b = new Builder(n);
    draw(b, s);
    if (b.wanted <= n) {
      best = b;
      high = s;
    } else low = s;
  }
  return best.done();
}

const assemble = (n: number, kit: Kit, extra?: (b: Builder, s: number) => void) =>
  fit(n, (b, s) => {
    extra?.(b, s);
    lay(b, kit, s);
  });

const rounded = (w: number, h: number, r: number) => (x: number, y: number) => {
  const dx = Math.abs(x) - (w / 2 - r);
  const dy = Math.abs(y) - (h / 2 - r);
  return dx <= 0 || dy <= 0 || Math.hypot(dx, dy) <= r;
};

/** Creative production: a film camera, its reels turning, aimed at the words. */
function filmCamera(n: number): Form {
  const reel = (x: number, y: number, r: number): Disc[] => [
    {
      x,
      y,
      r0: 0.2,
      r1: r,
      z: 0,
      d: 0.5,
      c: WARM,
      spin: -0.7,
      // Five round windows, as on a real reel.
      inside: (q, a) => {
        const turn = (Math.PI * 2) / 5;
        const near = a - Math.round(a / turn) * turn;
        const hole = r * 0.58;
        return Math.hypot(q * Math.cos(near) - hole, q * Math.sin(near)) > r * 0.24;
      },
    },
    { x, y, r0: r, r1: r + 0.12, z: 0, d: 0.72, c: STEEL, spin: -0.7 },
    { x, y, r0: 0, r1: 0.22, z: 0.05, d: 0.8, c: STEEL, spin: -0.7 },
  ];
  return assemble(n, {
    slabs: [
      { x: 0.75, y: -0.5, w: 4, h: 2.3, z: 0, d: 1.5, c: WARM },
      { x: 0.75, y: 0.74, w: 4, h: 0.18, z: 0, d: 1.6, c: STEEL },
      { x: -1.62, y: -0.45, w: 0.74, h: 1.2, z: 0, d: 1.2, c: STEEL },
      // The lens hood opens toward the headline.
      {
        x: -2.62,
        y: -0.45,
        w: 1.26,
        h: 2.2,
        z: 0,
        d: 1.7,
        c: STEEL,
        inside: (x, y) => Math.abs(y) < 0.72 - x * 0.62,
      },
      { x: 3.05, y: 0.2, w: 0.6, h: 0.5, z: 0.2, d: 0.5, c: STEEL },
      { x: -0.75, y: 0.25, w: 0.32, h: 0.32, z: 0.85, d: 0.24, c: RED },
      // Play, raised on the side of the body.
      {
        x: 0.95,
        y: -0.5,
        w: 1.15,
        h: 1.3,
        z: 0.88,
        d: 0.3,
        c: RED,
        inside: (x, y) => Math.abs(y) < (0.575 - x) * 0.565,
      },
    ],
    discs: [...reel(-0.2, 1.98, 1.02), ...reel(2.05, 1.98, 1.02)],
    rods: [
      { from: [0.6, -1.7], to: [-0.9, -3.4], z: 0.3, d: 0.2, t: 0.2, c: STEEL },
      { from: [0.8, -1.7], to: [0.8, -3.5], z: -0.4, d: 0.2, t: 0.2, c: STEEL },
      { from: [1, -1.7], to: [2.5, -3.4], z: 0.3, d: 0.2, t: 0.2, c: STEEL },
    ],
  });
}

/** AI: a caller's voice in one bubble, the agent answering in the other. */
function chat(n: number): Form {
  const bars = [0.5, 0.95, 1.5, 0.8, 1.9, 1.25, 2.1, 1.05, 1.6, 0.7, 1.15, 0.45];
  return assemble(
    n,
    {
      slabs: [
        { x: -0.7, y: 1.1, w: 6, h: 3, z: 0, d: 0.5, c: WARM, inside: rounded(6, 3, 0.75) },
        {
          x: -2.55,
          y: -0.75,
          w: 0.9,
          h: 0.8,
          z: 0,
          d: 0.5,
          c: WARM,
          inside: (x, y) => x < y + 0.12,
        },
        {
          x: 1.65,
          y: -1.75,
          w: 3.7,
          h: 1.7,
          z: 0.8,
          d: 0.5,
          c: RED,
          inside: rounded(3.7, 1.7, 0.6),
        },
        {
          x: 2.75,
          y: -2.85,
          w: 0.7,
          h: 0.6,
          z: 0.8,
          d: 0.5,
          c: RED,
          inside: (x, y) => x > -y - 0.1,
        },
        // The four-point spark people already read as AI.
        {
          x: 3.1,
          y: 1.75,
          w: 1.5,
          h: 1.5,
          z: 0.5,
          d: 0.3,
          c: RED,
          inside: (x: number, y: number) => Math.abs(x) ** 0.66 + Math.abs(y) ** 0.66 < 0.86,
        },
      ],
    },
    (b) => {
      bars.forEach((h, i) =>
        b.add([-3.05 + i * 0.43, 1.1, 0.42], [0.22, h, 0.4], STEEL, i * 0.21, 0, [0, 1.1, 0, 0.38]),
      );
      // Typing.
      [-0.85, 0, 0.85].forEach((x, i) =>
        b.add([1.65 + x, -1.75, 1.18], [0.4, 0.4, 0.3], WARM, i * 0.16, 0, [0, 0, 0, -0.26]),
      );
    },
  );
}

/** Automation: mail comes in, the gear turns, the calendar and report fill in. */
function workflow(n: number): Form {
  const teeth = 9;
  return assemble(
    n,
    {
      slabs: [
        // Mail
        { x: -3.05, y: 0, w: 2.4, h: 1.7, z: 0, d: 0.35, c: WARM },
        // Calendar
        { x: 2.95, y: 1.65, w: 2.2, h: 1.6, z: 0, d: 0.35, c: WARM },
        { x: 2.95, y: 2.65, w: 2.2, h: 0.42, z: 0.05, d: 0.45, c: RED },
        // Report
        { x: 2.95, y: -1.75, w: 2.2, h: 2, z: 0, d: 0.35, c: WARM },
      ],
      discs: [
        {
          x: 0,
          y: 0,
          r0: 0.42,
          r1: 1.3,
          z: 0.1,
          d: 0.7,
          c: RED,
          spin: 0.45,
          inside: (r, a) => r < 0.98 || Math.cos(a * teeth) > 0,
        },
      ],
      rods: [
        { from: [-1.8, 0], to: [-1.3, 0], z: 0, d: 0.22, t: 0.24, c: ASH },
        { from: [0.75, 1.1], to: [1.8, 1.75], z: 0, d: 0.22, t: 0.24, c: ASH, phase: 0.7 },
        { from: [0.75, -1.1], to: [1.8, -1.75], z: 0, d: 0.22, t: 0.24, c: ASH, phase: 0.7 },
        // The envelope's flap
        { from: [-4.2, 0.8], to: [-3.05, -0.12], z: 0.24, d: 0.16, t: 0.13, c: STEEL, lit: false },
        { from: [-1.9, 0.8], to: [-3.05, -0.12], z: 0.24, d: 0.16, t: 0.13, c: STEEL, lit: false },
        // Booked
        { from: [2.4, 1.65], to: [2.8, 1.22], z: 0.28, d: 0.22, t: 0.2, c: STEEL, lit: false },
        { from: [2.74, 1.2], to: [3.55, 2.1], z: 0.28, d: 0.22, t: 0.2, c: STEEL, lit: false },
      ],
    },
    (b) => {
      [2.45, 3.45].forEach((x) => b.add([x, 2.92, 0.1], [0.14, 0.42, 0.55], STEEL, -1));
      [0.55, 0.9, 0.7, 1.35].forEach((h, i) =>
        b.add(
          [2.2 + i * 0.5, -2.5 + h / 2, 0.32],
          [0.32, h, 0.3],
          i === 3 ? RED : STEEL,
          -1 - i * 0.3,
          0,
          [0, -2.5, 0, 0.12],
        ),
      );
    },
  );
}

/** A dark city on the horizon, behind the work. */
function skyline(n: number): Form {
  const b = new Builder(n);
  const rnd = randomizer(23);
  const cols = Math.floor(Math.sqrt(n * 2.1));
  const rows = Math.floor(n / cols);
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < cols; i += 1) {
      const x = ((i + 0.5) / cols - 0.5) * 34;
      const z = 2 - (j / rows) * 24;
      const h = 0.15 + Math.pow(rnd(), 4) * (0.6 + Math.abs(x) * 0.2 + j * 0.07);
      b.add(
        [x, -3.4 + h / 2, z],
        [(34 / cols) * 0.8, h, (24 / rows) * 0.8],
        rnd() > 0.985 ? RED : STEEL,
        rnd() * 4,
      );
    }
  return b.done();
}

/** Four cables that become one. */
function braid(n: number): Form {
  const b = new Builder(n);
  const strands = 4;
  const around = 8;
  const steps = Math.floor(n / strands / around);
  const colors: RGB[] = [RED, STEEL, ASH, STEEL];
  for (let s = 0; s < strands; s += 1)
    for (let k = 0; k < steps; k += 1)
      for (let lane = 0; lane < around; lane += 1) {
        const t = (k + 0.5) / steps;
        const open = Math.pow(Math.max(0, 1 - t * 1.5), 1.6);
        const turn = t * 9 + (s * Math.PI) / 2;
        const tight = 0.46 + open * 0.4;
        // Each cable is a ring of wires that twists as it runs.
        const q = (lane / around) * Math.PI * 2 + t * 26;
        b.add(
          [
            -8.5 + t * 17,
            (s - 1.5) * 0.95 * open + Math.sin(turn) * tight + Math.sin(q) * 0.25,
            Math.cos(turn) * tight + Math.cos(q) * 0.25,
          ],
          [(17 / steps) * 1.02, 0.2, 0.2],
          colors[s]!,
          t * 3,
        );
      }
  return b.done();
}

/** A person, seen as an icon: a head over rounded shoulders. */
const person = (x: number, y: number, k: number, z: number, d: number, c: RGB): Kit => ({
  discs: [{ x, y: y + 0.42 * k, r0: 0, r1: 0.27 * k, z, d, c }],
  slabs: [
    {
      x,
      y: y - 0.24 * k,
      w: 1.04 * k,
      h: 0.6 * k,
      z,
      d,
      c,
      inside: (px, py) => {
        const up = py / k + 0.3;
        return Math.abs(px / k) < 0.52 * Math.sqrt(Math.max(0, 1 - (up / 0.62) ** 2.4));
      },
    },
  ],
});

const combine = (...kits: Kit[]): Kit => ({
  slabs: kits.flatMap((k) => k.slabs ?? []),
  discs: kits.flatMap((k) => k.discs ?? []),
  rods: kits.flatMap((k) => k.rods ?? []),
});

/** Discover: everyone who visits, and one of them under the glass. */
function research(n: number): Form {
  const crowd = [-3.1, -1.55, 0, 1.55, 3.1].flatMap((x, i) =>
    [1.75, 0.1, -1.55].map((y, j) =>
      person(x, y, 0.92, -0.35, 0.3, (i * 2 + j) % 5 === 3 ? WARM : ASH),
    ),
  );
  return assemble(
    n,
    combine(...crowd, person(0.75, 0.25, 2.05, 0.95, 0.4, RED), {
      discs: [
        { x: 0.75, y: 0.2, r0: 0, r1: 1.72, z: 0.55, d: 0.1, c: STEEL },
        { x: 0.75, y: 0.2, r0: 1.72, r1: 2.02, z: 0.75, d: 0.6, c: WARM },
      ],
      rods: [
        { from: [2.16, -1.21], to: [2.5, -1.55], z: 0.75, d: 0.3, t: 0.3, c: STEEL, lit: false },
        { from: [2.5, -1.55], to: [3.95, -3], z: 0.75, d: 0.5, t: 0.52, c: RED, lit: false },
      ],
    }),
  );
}

/** Design: three scenes sketched as screens, the visitor's path drawn between them. */
function storyboard(n: number): Form {
  const sheet = (x: number, y: number, z: number): Slab[] => [
    { x, y, w: 2.9, h: 2.1, z, d: 0.16, c: WARM, inside: rounded(2.9, 2.1, 0.16) },
    { x, y: y + 0.86, w: 2.5, h: 0.1, z: z + 0.12, d: 0.1, c: ASH },
  ];
  const line = (x: number, y: number, w: number, z: number, h = 0.13, c = STEEL): Slab => ({
    x: x + w / 2,
    y,
    w,
    h,
    z: z + 0.14,
    d: 0.16,
    c,
  });
  const a = { x: -2.55, y: 1.6, z: 0 };
  const b = { x: 1.35, y: 0.75, z: 0.35 };
  const c = { x: -1.55, y: -1.65, z: 0.7 };
  return assemble(n, {
    slabs: [
      // Opening scene: a headline beside a picture.
      ...sheet(a.x, a.y, a.z),
      line(a.x - 1.2, a.y + 0.42, 1.15, a.z, 0.24),
      line(a.x - 1.2, a.y + 0.08, 0.85, a.z, 0.24),
      line(a.x - 1.2, a.y - 0.26, 1.05, a.z, 0.08, ASH),
      line(a.x - 1.2, a.y - 0.6, 0.6, a.z, 0.24, RED),
      line(a.x + 0.2, a.y - 0.05, 1.05, a.z, 1.3, ASH),
      // Second scene: the work, as a grid.
      ...sheet(b.x, b.y, b.z),
      ...[-1.2, -0.38, 0.44].flatMap((x, i) => [
        line(b.x + x, b.y + 0.32, 0.72, b.z, 0.6, i === 1 ? RED : ASH),
        line(b.x + x, b.y - 0.46, 0.72, b.z, 0.6, i === 1 ? ASH : STEEL),
      ]),
      // Third scene: getting in touch.
      ...sheet(c.x, c.y, c.z),
      line(c.x - 1.2, c.y + 0.46, 1.5, c.z, 0.24),
      line(c.x - 1.2, c.y + 0.06, 2.4, c.z, 0.2, ASH),
      line(c.x - 1.2, c.y - 0.26, 2.4, c.z, 0.2, ASH),
      line(c.x - 1.2, c.y - 0.68, 1, c.z, 0.28, RED),
    ],
    discs: [
      { x: a.x + 1.45, y: a.y + 0.2, r0: 0, r1: 0.2, z: 0.5, d: 0.3, c: RED },
      { x: b.x - 1.45, y: b.y + 0.35, r0: 0, r1: 0.2, z: 0.75, d: 0.3, c: RED },
      { x: b.x + 0.3, y: b.y - 1.05, r0: 0, r1: 0.2, z: 0.8, d: 0.3, c: RED },
      { x: c.x + 1.45, y: c.y - 0.1, r0: 0, r1: 0.2, z: 1.1, d: 0.3, c: RED },
    ],
    rods: [
      { from: [-1.1, 1.8], to: [-0.1, 1.1], z: 0.55, d: 0.12, t: 0.12, c: RED },
      { from: [1.65, -0.3], to: [1.35, -1.75], z: 0.85, d: 0.12, t: 0.12, c: RED, phase: 0.5 },
      { from: [1.35, -1.75], to: [-0.1, -1.75], z: 0.95, d: 0.12, t: 0.12, c: RED, phase: 1 },
      // The pencil, still on the page
      { from: [1.62, -1.98], to: [1.76, -1.86], z: 1.1, d: 0.1, t: 0.1, c: STEEL, lit: false },
      { from: [1.76, -1.86], to: [1.9, -1.74], z: 1.1, d: 0.22, t: 0.22, c: ASH, lit: false },
      { from: [1.9, -1.74], to: [2.06, -1.6], z: 1.1, d: 0.34, t: 0.36, c: ASH, lit: false },
      { from: [2.06, -1.6], to: [3.6, -0.27], z: 1.1, d: 0.42, t: 0.46, c: WARM, lit: false },
      { from: [3.6, -0.27], to: [3.74, -0.15], z: 1.1, d: 0.44, t: 0.48, c: STEEL, lit: false },
      { from: [3.74, -0.15], to: [4, 0.07], z: 1.1, d: 0.42, t: 0.46, c: RED, lit: false },
    ],
  });
}

/** Develop: the page goes up. A crane lowers the picture into the open frame. */
function construction(n: number): Form {
  // The load rises and settles as one piece.
  const load: Move = [0, 0, 0, -0.22];
  const beams = (x0: number, x1: number, y0: number, y1: number): Rod[] => {
    const bar = (from: [number, number], to: [number, number]): Rod => ({
      from,
      to,
      z: -0.1,
      d: 0.16,
      t: 0.1,
      c: ASH,
      lit: false,
    });
    const across = [0, 1, 2, 3].map((k) => x0 + ((x1 - x0) * k) / 3);
    const up = [0, 1, 2, 3].map((k) => y0 + ((y1 - y0) * k) / 3);
    return [
      ...across.map((x) => bar([x, y0], [x, y1])),
      ...up.map((y) => bar([x0, y], [x1, y])),
      bar([x0, y0], [across[1]!, up[1]!]),
      bar([across[2]!, up[2]!], [x1, y1]),
    ];
  };
  const peak = 3.15;
  const mast = 3.75;
  return assemble(n, {
    slabs: [
      // Finished: the bar, the headline side and two of the cards
      { x: -0.45, y: 1.02, w: 6.7, h: 0.42, z: 0, d: 0.36, c: STEEL },
      { x: -0.2, y: 1.02, w: 3.4, h: 0.16, z: 0.22, d: 0.12, c: WARM },
      { x: -2.3, y: -0.45, w: 3, h: 2.44, z: 0, d: 0.3, c: WARM },
      { x: -2.45, y: 0.32, w: 2.2, h: 0.3, z: 0.24, d: 0.24, c: STEEL },
      { x: -2.8, y: -0.1, w: 1.5, h: 0.3, z: 0.24, d: 0.24, c: STEEL },
      { x: -2.55, y: -0.5, w: 2, h: 0.1, z: 0.2, d: 0.14, c: ASH },
      { x: -2.7, y: -0.72, w: 1.7, h: 0.1, z: 0.2, d: 0.14, c: ASH },
      { x: -2.95, y: -1.2, w: 1.2, h: 0.4, z: 0.3, d: 0.34, c: RED },
      { x: -2.8, y: -2.45, w: 2, h: 1.3, z: 0, d: 0.3, c: ASH },
      { x: -2.8, y: -2.25, w: 1.5, h: 0.14, z: 0.22, d: 0.14, c: WARM },
      { x: -3.1, y: -2.55, w: 0.9, h: 0.14, z: 0.22, d: 0.14, c: WARM },
      { x: -0.45, y: -2.45, w: 2, h: 1.3, z: 0, d: 0.3, c: ASH },
      { x: -0.45, y: -2.25, w: 1.5, h: 0.14, z: 0.22, d: 0.14, c: WARM },
      { x: -0.75, y: -2.55, w: 0.9, h: 0.14, z: 0.22, d: 0.14, c: WARM },
      // On the hook: the picture, a hill and a sun
      { x: 1.05, y: 0.25, w: 2.5, h: 1.7, z: 0.95, d: 0.24, c: WARM, move: load },
      {
        x: 1.05,
        y: -0.15,
        w: 2.5,
        h: 0.9,
        z: 1.15,
        d: 0.22,
        c: STEEL,
        move: load,
        inside: (x, y) =>
          y < 0.4 - Math.abs(x + 0.45) * 0.85 || y < 0.12 - Math.abs(x - 0.65) * 0.7,
      },
      { x: 1.05, y: 2.93, w: 0.5, h: 0.2, z: 0.95, d: 0.4, c: STEEL },
      { x: mast + 0.42, y: peak - 0.42, w: 0.5, h: 0.55, z: 0.95, d: 0.5, c: STEEL },
    ],
    discs: [
      { x: 1.65, y: 0.65, r0: 0, r1: 0.25, z: 1.12, d: 0.2, c: RED, move: load },
      ...[-3.55, -3.32, -3.09].map((x) => ({
        x,
        y: 1.02,
        r0: 0,
        r1: 0.09,
        z: 0.22,
        d: 0.12,
        c: RED,
      })),
    ],
    rods: [
      ...beams(-0.65, 2.9, -1.67, 0.77),
      ...beams(0.75, 2.9, -3.1, -1.8),
      // Crane: braced mast, jib, stays and the lines down to the load
      {
        from: [mast - 0.17, -3.1],
        to: [mast - 0.17, peak],
        z: 0.95,
        d: 0.1,
        t: 0.1,
        c: RED,
        lit: false,
      },
      {
        from: [mast + 0.17, -3.1],
        to: [mast + 0.17, peak],
        z: 0.95,
        d: 0.1,
        t: 0.1,
        c: RED,
        lit: false,
      },
      ...Array.from({ length: 15 }, (_, k): Rod => {
        const way = k % 2 ? 0.17 : -0.17;
        const y = -3.1 + k * 0.416;
        return {
          from: [mast - way, y],
          to: [mast + way, y + 0.416],
          z: 0.95,
          d: 0.06,
          t: 0.06,
          c: RED,
          lit: false,
        };
      }),
      { from: [-0.6, peak], to: [mast + 0.75, peak], z: 0.95, d: 0.2, t: 0.16, c: RED, lit: false },
      { from: [mast, peak], to: [mast, peak + 0.7], z: 0.95, d: 0.14, t: 0.14, c: RED, lit: false },
      {
        from: [-0.4, peak],
        to: [mast, peak + 0.65],
        z: 0.95,
        d: 0.05,
        t: 0.05,
        c: RED,
        lit: false,
      },
      { from: [1.05, 2.85], to: [0.15, 1.3], z: 0.95, d: 0.04, t: 0.04, c: ASH, lit: false },
      { from: [1.05, 2.85], to: [1.95, 1.3], z: 0.95, d: 0.04, t: 0.04, c: ASH, lit: false },
      {
        from: [mast - 0.7, -3.15],
        to: [mast + 0.7, -3.15],
        z: 0.95,
        d: 1,
        t: 0.14,
        c: STEEL,
        lit: false,
      },
    ],
  });
}

/** Launch: the finished site on a laptop and a phone, and a rocket off the screen. */
function launch(n: number): Form {
  const tilt = 0.32;
  /** Stands a point of the upright rocket along its line of flight. */
  const fly = (x: number, y: number): [number, number] => [
    1 + x * Math.cos(tilt) + y * Math.sin(tilt),
    0.75 - x * Math.sin(tilt) + y * Math.cos(tilt),
  ];
  return assemble(
    n,
    {
      slabs: [
        // Laptop
        {
          x: -1.1,
          y: -0.35,
          w: 5.6,
          h: 3.6,
          z: -0.2,
          d: 0.18,
          c: STEEL,
          inside: rounded(5.6, 3.6, 0.2),
        },
        { x: -1.1, y: -0.35, w: 5.2, h: 3.2, z: -0.06, d: 0.12, c: WARM },
        { x: -1.1, y: 1.08, w: 5.2, h: 0.3, z: 0.04, d: 0.12, c: STEEL },
        { x: -2.35, y: 0.42, w: 2.2, h: 0.32, z: 0.08, d: 0.2, c: STEEL },
        { x: -2.65, y: 0, w: 1.6, h: 0.32, z: 0.08, d: 0.2, c: STEEL },
        { x: -2.5, y: -0.4, w: 1.9, h: 0.1, z: 0.06, d: 0.14, c: ASH },
        { x: -2.95, y: -0.8, w: 1, h: 0.34, z: 0.12, d: 0.24, c: RED },
        ...[-2.8, -1.1, 0.6].map((x) => ({
          x,
          y: -1.5,
          w: 1.45,
          h: 0.6,
          z: 0.06,
          d: 0.16,
          c: ASH,
        })),
        { x: -1.1, y: -2.28, w: 6.5, h: 0.22, z: 0.7, d: 2, c: ASH },
        { x: -1.1, y: -2.27, w: 1, h: 0.1, z: 1.72, d: 0.06, c: STEEL },
        // Phone
        {
          x: 2.95,
          y: -1.2,
          w: 1.35,
          h: 2.5,
          z: 1.1,
          d: 0.2,
          c: STEEL,
          inside: rounded(1.35, 2.5, 0.2),
        },
        { x: 2.95, y: -1.2, w: 1.15, h: 2.2, z: 1.22, d: 0.1, c: WARM },
        { x: 2.85, y: -0.55, w: 0.8, h: 0.18, z: 1.3, d: 0.14, c: STEEL },
        { x: 2.75, y: -0.82, w: 0.6, h: 0.18, z: 1.3, d: 0.14, c: STEEL },
        { x: 2.95, y: -1.4, w: 0.95, h: 0.62, z: 1.3, d: 0.12, c: ASH },
        { x: 2.75, y: -2.02, w: 0.6, h: 0.24, z: 1.3, d: 0.18, c: RED },
      ],
    },
    (b, s) => {
      const cell = Math.max(0.075, s * 1.15);
      // The rocket: a round hull built up in rings of blocks.
      const hull = (y: number) =>
        y > 0.9
          ? 0.56 * Math.sqrt(Math.max(0, 1 - ((y - 0.9) / 1.35) ** 1.7))
          : 0.56 - (0.9 - y) * 0.07;
      const rows = Math.ceil(3.2 / cell);
      for (let j = 0; j < rows; j += 1) {
        const y = -1 + (j + 0.5) * cell;
        const radius = hull(y);
        if (radius < 0.04) continue;
        // Only the half that faces the visitor.
        const count = Math.max(2, Math.round((radius * Math.PI) / cell));
        for (let i = 0; i < count; i += 1) {
          const a = ((i + 0.5) / count) * Math.PI;
          const x = Math.cos(a) * radius;
          const [px, py] = fly(x, y);
          const port = Math.hypot(x, y - 0.62);
          b.add(
            [px, py, 1.3 + Math.sin(a) * radius],
            [cell * 1.12, cell * 0.99, cell * 1.4],
            port < 0.17 ? STEEL : port < 0.27 || y > 1.5 || y < -0.8 ? ASH : WARM,
            -1,
            -tilt,
          );
        }
      }
      // Fins
      for (const way of [-1, 1])
        for (let j = 0; j * cell < 1; j += 1)
          for (let i = 0; i * cell < 0.5 - Math.abs(j * cell - 0.35) * 0.6; i += 1) {
            const [px, py] = fly(way * (0.48 + i * cell), -1.2 + j * cell - i * cell * 0.5);
            b.add([px, py, 1.35], [cell * 0.99, cell * 0.99, 0.2], STEEL, -1, -tilt);
          }
      // Flame, flickering
      for (let i = -3; i <= 3; i += 1)
        for (let j = 0; j < 9 - Math.abs(i) * 2; j += 1) {
          const [px, py] = fly(i * 0.11, -1.13 - j * 0.13);
          b.add(
            [px, py, 1.35],
            [0.105, 0.125, 0.3 - Math.abs(i) * 0.05],
            Math.abs(i) + j * 0.35 < 2 ? WARM : LAMP,
            -1 - ((i * i * 0.17 + j * 0.13) % 1),
            -tilt,
            [0, 0, 0, -0.07],
          );
        }
    },
  );
}

export function buildForms(small: boolean): Record<FormName, Form> {
  const n = blockCount(small);
  const forms: Record<FormName, Form> = {
    monogram: monogram(n, small),
    page: page(n),
    tunnel: tunnel(n),
    camera: filmCamera(n),
    chat: chat(n),
    workflow: workflow(n),
    skyline: skyline(n),
    braid: braid(n),
    research: research(n),
    storyboard: storyboard(n),
    construction: construction(n),
    launch: launch(n),
  };
  for (const name of Object.keys(forms) as FormName[]) forms[name] = arrange(forms[name]);
  return forms;
}
