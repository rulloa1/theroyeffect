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
  | "survey"
  | "plan"
  | "frame"
  | "tower";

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
  get left() {
    return this.n - this.i;
  }
  add(p: RGB, s: RGB, c: RGB, phase = 0, rotation = 0, move: Move = STILL) {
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

const cellsOf = (rows: readonly string[]) =>
  rows.reduce((sum, row) => sum + row.replaceAll(".", "").length, 0);

export function blockCount(small: boolean) {
  return cellsOf(small ? MONOGRAM_SMALL : MONOGRAM);
}

function monogram(n: number, small: boolean): Form {
  const b = new Builder(n);
  const rnd = randomizer(7);
  const rows = small ? MONOGRAM_SMALL : MONOGRAM;
  const h = rows.length;
  const w = rows[0]!.length;
  const cell = 6 / h;
  rows.forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (ch === ".") return;
      const depth = 1.5 + rnd() * 0.55;
      const lift = ch === "r" ? -0.32 : 0;
      b.add(
        [(i - w / 2 + 0.5) * cell, (h / 2 - j - 0.5) * cell, lift - depth / 2 + 0.75],
        [cell * 0.965, cell * 0.965, depth],
        ch === "r" ? RED : WARM,
        i / w + j / h,
      );
    });
  });
  return b.done();
}

interface Panel {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  d: number;
  c: RGB;
}

/** A web page standing in space, its layers pulled apart. */
function page(n: number): Form {
  const panels: Panel[] = [
    { x: 0, y: 0, w: 8, h: 5.4, z: -0.9, d: 0.1, c: ASH },
    { x: -3.1, y: 2.25, w: 1.1, h: 0.36, z: 0.1, d: 0.24, c: RED },
    { x: 2.1, y: 2.25, w: 3, h: 0.24, z: 0.1, d: 0.18, c: STEEL },
    { x: -1.75, y: 1.1, w: 3.8, h: 0.62, z: 0.55, d: 0.34, c: STEEL },
    { x: -2.2, y: 0.3, w: 2.9, h: 0.62, z: 0.55, d: 0.34, c: STEEL },
    { x: -2.95, y: -0.45, w: 1.4, h: 0.4, z: 0.95, d: 0.3, c: RED },
    { x: 2.2, y: 0.55, w: 2.8, h: 2.5, z: 0.95, d: 0.26, c: WARM },
    { x: -2.55, y: -1.75, w: 2.2, h: 1.25, z: 0.3, d: 0.2, c: WARM },
    { x: 0, y: -1.75, w: 2.2, h: 1.25, z: 0.45, d: 0.2, c: WARM },
    { x: 2.55, y: -1.75, w: 2.2, h: 1.25, z: 0.6, d: 0.2, c: WARM },
  ];
  const tiles = (s: number) =>
    panels.reduce((t, p) => t + Math.ceil(p.w / s) * Math.ceil(p.h / s), 0);
  let s = 0.08;
  while (tiles(s) > n) s += 0.004;
  const b = new Builder(n);
  for (const p of panels) {
    const cols = Math.ceil(p.w / s);
    const rows = Math.ceil(p.h / s);
    const tw = p.w / cols;
    const th = p.h / rows;
    for (let j = 0; j < rows; j += 1)
      for (let i = 0; i < cols; i += 1) {
        const x = p.x - p.w / 2 + (i + 0.5) * tw;
        const y = p.y + p.h / 2 - (j + 0.5) * th;
        b.add([x, y, p.z], [tw * 0.93, th * 0.93, p.d], p.c, 0.5 - y / 5.4);
      }
  }
  return b.done();
}

/** Portals running away from the viewer; the camera flies down the middle. */
function tunnel(n: number): Form {
  const b = new Builder(n);
  const gates = 15;
  const per = Math.floor(n / gates / 4);
  for (let g = 0; g < gates; g += 1) {
    const z = 5 - g * 2.9;
    const half = 3.4;
    const twist = g * 0.11;
    const c = g % 4 === 2 ? RED : g % 2 ? WARM : ASH;
    for (let side = 0; side < 4; side += 1)
      for (let k = 0; k < per; k += 1) {
        const t = ((k + 0.5) / per) * 2 - 1;
        const a = twist + (side * Math.PI) / 2;
        const lx = t * half;
        const ly = half;
        b.add(
          [lx * Math.cos(a) - ly * Math.sin(a), lx * Math.sin(a) + ly * Math.cos(a), z],
          [((2 * half) / per) * 0.9, 0.34 + (k % 3) * 0.1, 0.55 + (k % 2) * 0.35],
          c,
          g / gates,
          a,
        );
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
        b.add([p.x + x, p.y + y, p.z], [tw * 0.95, th * 0.95, p.d], p.c, -1);
      }
  }
  for (const p of kit.discs ?? []) {
    const rings = Math.max(1, Math.round((p.r1 - p.r0) / s));
    const step = (p.r1 - p.r0) / rings;
    const move: Move = [p.x, p.y, p.spin ?? 0, 0];
    for (let k = 0; k < rings; k += 1) {
      const r = p.r0 + (k + 0.5) * step;
      const count = Math.max(4, Math.round((r * Math.PI * 2) / s));
      const wide = (r * Math.PI * 2) / count;
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2;
        if (p.inside && !p.inside(r, a)) continue;
        b.add(
          [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.z],
          [step * 0.95, wide * 0.97, p.d],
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
        [(len / count) * 0.95, p.t, p.d],
        p.c,
        p.lit === false ? -1 : (p.phase ?? 0) + t * len * 0.35,
        Math.atan2(dy, dx),
      );
    }
  }
}

/** Uses the finest blocks that still fit the count every form shares. */
function assemble(n: number, kit: Kit, extra?: (b: Builder) => void): Form {
  for (let s = 0.07; ; s += 0.004) {
    const trial = new Builder(n + 1);
    extra?.(trial);
    lay(trial, kit, s);
    if (trial.left < 1) continue;
    const b = new Builder(n);
    extra?.(b);
    lay(b, kit, s);
    return b.done();
  }
}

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
function chat(n: number, small: boolean): Form {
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
        // The four-point spark people already read as AI. Coarse blocks turn it
        // into a cross, so small screens go without.
        ...(small
          ? []
          : [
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
            ]),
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

/** Four strands that become one beam. */
function braid(n: number): Form {
  const b = new Builder(n);
  const strands = 4;
  const per = Math.floor(n / strands);
  const lanes = 4;
  const colors: RGB[] = [RED, STEEL, ASH, STEEL];
  for (let s = 0; s < strands; s += 1)
    for (let k = 0; k < per; k += 1) {
      const t = Math.floor(k / lanes) / (per / lanes);
      const lane = k % lanes;
      const x = -8.5 + t * 17;
      const open = Math.pow(Math.max(0, 1 - t * 1.5), 1.6);
      const turn = t * 9 + (s * Math.PI) / 2;
      const tight = 0.46 + open * 0.4;
      const y = (s - 1.5) * 0.95 * open + Math.sin(turn) * tight;
      const z = Math.cos(turn) * tight;
      b.add(
        [x, y + (lane % 2) * 0.26 - 0.13, z + (lane > 1 ? 0.26 : 0) - 0.13],
        [(17 / (per / lanes)) * 0.86, 0.24, 0.24],
        colors[s]!,
        t * 3,
      );
    }
  return b.done();
}

const SITE = 5;

/** Discover: a cleared site and a few markers. */
function survey(n: number): Form {
  const b = new Builder(n);
  const rnd = randomizer(41);
  const side = Math.floor(Math.sqrt(n));
  for (let j = 0; j < side; j += 1)
    for (let i = 0; i < side; i += 1) {
      const x = ((i + 0.5) / side - 0.5) * SITE * 2;
      const z = ((j + 0.5) / side - 0.5) * SITE * 2;
      const pin = rnd() > 0.988;
      const h = pin ? 0.9 + rnd() * 1.2 : 0.05;
      b.add([x, h / 2 - 2, z], [0.07, h, 0.07], pin ? RED : WARM, Math.hypot(x, z) / 3);
    }
  return b.done();
}

/** Design: the plan, drawn at full size on the ground. */
function plan(n: number): Form {
  const b = new Builder(n);
  const walls: [number, number, number, number][] = [
    [-4, -3, 4, -3],
    [4, -3, 4, 3],
    [4, 3, -4, 3],
    [-4, 3, -4, -3],
    [-1.4, -3, -1.4, 1],
    [-4, 1, 0.4, 1],
    [1.6, 1, 4, 1],
    [1.6, -3, 1.6, -0.6],
    [-1.4, -0.6, 0.6, -0.6],
    [2.8, 1, 2.8, 3],
  ];
  const total = walls.reduce((t, [a, c, d, e]) => t + Math.hypot(d - a, e - c), 0);
  const step = (total * 3) / n;
  for (const [x1, z1, x2, z2] of walls) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const count = Math.max(1, Math.floor(len / step));
    const along = x1 !== x2;
    for (let k = 0; k < count; k += 1)
      for (let c = 0; c < 3; c += 1) {
        const t = (k + 0.5) / count;
        b.add(
          [x1 + (x2 - x1) * t, -1.9 + c * 0.2, z1 + (z2 - z1) * t],
          along ? [(len / count) * 0.94, 0.17, 0.2] : [0.2, 0.17, (len / count) * 0.94],
          c === 2 ? RED : WARM,
          t + c * 0.2,
        );
      }
  }
  return b.done();
}

/** Develop (part built) and Launch (complete, lit). */
function building(n: number, complete: boolean): Form {
  const b = new Builder(n);
  const floors = 15;
  const ring = Math.floor(n / floors);
  const perSide = Math.floor(ring / 4);
  const top = complete ? floors : 9;
  const rnd = randomizer(5);
  for (let f = 0; f < floors; f += 1)
    for (let s = 0; s < 4; s += 1)
      for (let k = 0; k < perSide; k += 1) {
        const half = 1.75 - f * 0.045;
        const a = (s * Math.PI) / 2;
        const t = ((k + 0.5) / perSide) * 2 - 1;
        const x = Math.round(Math.cos(a)) * half - Math.round(Math.sin(a)) * t * half;
        const z = Math.round(Math.sin(a)) * half + Math.round(Math.cos(a)) * t * half;
        const face = Math.round(Math.cos(a)) !== 0;
        const wide = ((half * 2) / perSide) * 0.9;
        if (f >= top) {
          // Waiting around the site, ready to be set.
          const r = 2.6 + rnd() * 1.5;
          const q = rnd() * Math.PI * 2;
          b.add([Math.cos(q) * r, -1.9 + rnd() * 5, Math.sin(q) * r], [0.13, 0.13, 0.13], ASH, q);
          continue;
        }
        const bare = !complete && f > 5 && k % 3 !== 0;
        b.add(
          [x, -1.8 + f * 0.42, z],
          face
            ? [bare ? 0.05 : 0.16, bare ? 0.05 : 0.33, wide]
            : [wide, bare ? 0.05 : 0.33, bare ? 0.05 : 0.16],
          (complete && f === floors - 1) || (!complete && f === top - 1) ? RED : WARM,
          f / floors,
        );
      }
  return b.done();
}

export function buildForms(small: boolean): Record<FormName, Form> {
  const n = blockCount(small);
  return {
    monogram: monogram(n, small),
    page: page(n),
    tunnel: tunnel(n),
    camera: filmCamera(n),
    chat: chat(n, small),
    workflow: workflow(n),
    skyline: skyline(n),
    braid: braid(n),
    survey: survey(n),
    plan: plan(n),
    frame: building(n, false),
    tower: building(n, true),
  };
}
