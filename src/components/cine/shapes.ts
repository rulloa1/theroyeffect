/**
 * The forms the sculpture takes. Every form uses the same number of blocks, so
 * any form can turn into any other. Units: the R stands 6 tall.
 */
import { MONOGRAM, MONOGRAM_SMALL } from "./monogram";

export type FormName =
  | "monogram"
  | "page"
  | "tunnel"
  | "iris"
  | "voice"
  | "loop"
  | "skyline"
  | "braid"
  | "survey"
  | "plan"
  | "frame"
  | "tower";

/** xyz + phase (where a block sits in the form's light pulse). */
export interface Form {
  place: Float32Array;
  /** Width, height, depth + rotation about z. */
  size: Float32Array;
  color: Float32Array;
}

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
    };
  }
  get left() {
    return this.n - this.i;
  }
  add(p: RGB, s: RGB, c: RGB, phase = 0, rotation = 0) {
    if (this.i >= this.n) return;
    this.form.place.set([p[0], p[1], p[2], phase], this.i * 4);
    this.form.size.set([s[0], s[1], s[2], rotation], this.i * 4);
    this.form.color.set(c, this.i * 3);
    this.i += 1;
  }
  /** Blocks a form has no use for shrink to nothing inside it. */
  done(): Form {
    const used = Math.max(1, this.i);
    for (let k = this.i; k < this.n; k += 1) {
      const from = (k * 7919) % used;
      for (let a = 0; a < 4; a += 1)
        this.form.place[k * 4 + a] = this.form.place[from * 4 + a] ?? 0;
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

/** A lens iris: nine blades closing on the light. */
function iris(n: number): Form {
  const b = new Builder(n);
  const blades = 9;
  const rows = 22;
  const segs = Math.floor(n / blades / rows);
  const outer = 3.5;
  for (let i = 0; i < blades; i += 1) {
    const a = (i / blades) * Math.PI * 2;
    for (let r = 0; r < rows; r += 1) {
      const dist = 1.05 + r * ((outer - 1.05) / rows);
      const reach = Math.sqrt(Math.max(0, outer * outer - dist * dist));
      const start = -dist * Math.tan(Math.PI / blades) * 0.9;
      const len = Math.max(0.1, Math.min(reach, start + 3.2) - start);
      for (let k = 0; k < segs; k += 1) {
        const lx = start + ((k + 0.5) / segs) * len;
        b.add(
          [
            lx * Math.cos(a) - dist * Math.sin(a),
            lx * Math.sin(a) + dist * Math.cos(a),
            -r * 0.055 + (k / segs) * 0.5,
          ],
          [(len / segs) * 0.97, 0.094, 0.12 + (r % 2) * 0.08],
          r === 0 ? STEEL : WARM,
          i / blades + r / rows,
          a,
        );
      }
    }
  }
  return b.done();
}

/** A field that ripples outward, the way a voice does. */
function voice(n: number): Form {
  const b = new Builder(n);
  const side = Math.floor(Math.sqrt(n * 1.27));
  const step = 8.4 / side;
  for (let j = 0; j < side; j += 1)
    for (let i = 0; i < side; i += 1) {
      const x = (i - side / 2 + 0.5) * step;
      const z = (j - side / 2 + 0.5) * step;
      const r = Math.hypot(x, z);
      if (r > 4.2) continue;
      const c = r < 0.5 ? RED : r > 3.7 ? ASH : WARM;
      b.add([x, 0, z], [step * 0.62, 0.2 + 1.1 * Math.exp(-r * 0.75), step * 0.62], c, r / 2.1);
    }
  return b.done();
}

/** A conveyor with no end. */
function loop(n: number): Form {
  const b = new Builder(n);
  const lanes = 5;
  const per = Math.floor(n / lanes);
  for (let k = 0; k < per; k += 1) {
    const u = (k / per) * Math.PI * 2;
    const x = 3.9 * Math.cos(u);
    const y = 1.75 * Math.sin(2 * u);
    const z = 1.15 * Math.sin(u);
    const a = Math.atan2(3.5 * Math.cos(2 * u), -3.9 * Math.sin(u));
    for (let l = 0; l < lanes; l += 1) {
      const off = (l - (lanes - 1) / 2) * 0.24;
      const parcel = k % 26 < 5 && l > 0 && l < lanes - 1;
      b.add(
        [x - Math.sin(a) * off, y + Math.cos(a) * off, z + (parcel ? 0.22 : 0)],
        [0.085, 0.2, parcel ? 0.62 : 0.16],
        parcel ? RED : l === 0 || l === lanes - 1 ? WARM : ASH,
        (k / per) * 3,
        a,
      );
    }
  }
  return b.done();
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
    iris: iris(n),
    voice: voice(n),
    loop: loop(n),
    skyline: skyline(n),
    braid: braid(n),
    survey: survey(n),
    plan: plan(n),
    frame: building(n, false),
    tower: building(n, true),
  };
}
