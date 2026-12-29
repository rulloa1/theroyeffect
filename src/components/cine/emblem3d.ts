/**
 * The emblem in 3D, built from the master SVG so it always matches the logo.
 * It opens as the flat logo, then its layers stand out from the disc.
 *
 * The canvas must be 1.3 times the size of the flat image and share its centre
 * (see .cine-emblem3d in cine.css), so the two line up when one replaces the other.
 */
import {
  AmbientLight,
  DirectionalLight,
  type BufferGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Path,
  Scene,
  type ShapePath,
  Shape,
  Vector2,
  WebGLRenderer,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import emblemSvg from "@/assets/roy-effect-emblem.svg?raw";
import { coast } from "./emblem-motion";

const SPREAD = 1.3;
const UNIT = 1 / 512; // the SVG is 1024 wide, so the emblem is 2 units wide
const HALF = 30 * UNIT; // half the thickness of the disc
const RED = "#d1130c";
const WARM = "#f3ede0";
const DISC = "#141517";
type Ink = typeof RED | typeof WARM | typeof DISC;

const place = (p: Vector2) => new Vector2((p.x - 512) * UNIT, (512 - p.y) * UNIT);

/** SVG y runs down and three's runs up, so outlines are redrawn, not mirrored. */
function upright(shape: Shape, detail: number) {
  const { shape: outline, holes } = shape.extractPoints(detail);
  const out = new Shape(outline.map(place));
  out.holes = holes.map((h) => new Path(h.map(place)));
  return out;
}

function raise(shapes: Shape[], height: number, bevel: number): BufferGeometry {
  return mergeGeometries(
    shapes.map(
      (s) =>
        new ExtrudeGeometry(s, {
          depth: (height - bevel) * UNIT,
          curveSegments: 48,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelThickness: bevel * UNIT,
          bevelSize: bevel * UNIT,
          bevelOffset: -bevel * UNIT, // keeps the drawn outline
        }),
    ),
  );
}

/** A curved bar: the strokes in the SVG, given real edges. */
function arc(radius: number, width: number, from: number, to: number) {
  const s = new Shape();
  s.absarc(0, 0, (radius + width / 2) * UNIT, from, to, false);
  s.absarc(0, 0, (radius - width / 2) * UNIT, to, from, true);
  s.closePath();
  return s;
}

interface Layer {
  color: Ink;
  geometry: BufferGeometry;
  /** Seconds this layer waits before it rises. */
  delay: number;
}

function layers(): Layer[] {
  const fillOf = (p: ShapePath) =>
    (p.userData as unknown as { style: { fill: string } }).style.fill.toLowerCase();
  const filled = new SVGLoader()
    .parse(emblemSvg)
    .paths.filter((p) => fillOf(p) !== "none")
    .map((p) => ({ fill: fillOf(p), shapes: p.toShapes() }))
    .slice(1); // the first is the disc
  const outlines = (fill: Ink, isR: boolean, detail: number) =>
    filled
      .filter((p) => p.fill === fill)
      .flatMap((p) => p.shapes)
      .map((s) => upright(s, detail))
      .filter((s) => s.getPoints().some((v) => v.length() < 200 * UNIT) === isR);
  const rad = Math.PI / 180;
  const gapSide = 9.8 * rad;
  const gapTop = 5.3 * rad;
  const bars = [0, 1, 2, 3].map((q) => {
    const start = (q * Math.PI) / 2;
    const side = q % 2 === 0;
    return arc(
      290,
      7,
      start + (side ? gapSide : gapTop),
      start + Math.PI / 2 - (side ? gapTop : gapSide),
    );
  });
  return [
    { color: RED, geometry: raise([...outlines(RED, false, 1), ...bars], 12, 1.2), delay: 0 },
    { color: WARM, geometry: raise(outlines(WARM, false, 5), 20, 1.4), delay: 0.16 },
    { color: RED, geometry: raise(outlines(RED, true, 24), 44, 0.8), delay: 0.35 },
    { color: WARM, geometry: raise(outlines(WARM, true, 24), 72, 0.8), delay: 0.5 },
  ];
}

/** A turned disc with a rounded, red-enamelled edge. */
function turned(points: [radius: number, z: number][]) {
  const g = new LatheGeometry(
    points.map(([r, z]) => new Vector2(r * UNIT, z)),
    160,
  );
  return g.rotateX(Math.PI / 2);
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);

/** Starts the emblem and returns a function that stops it. `onLost` runs if the graphics context dies. */
export function mountEmblem(canvas: HTMLCanvasElement, onLost: () => void): () => void {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = NeutralToneMapping; // keeps the brand red red
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.3;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(26, 1, 0.5, 20);
  camera.position.z = HALF + SPREAD / Math.tan((26 / 2) * (Math.PI / 180));

  scene.add(new AmbientLight("#ffffff", 0.9));
  const key = new DirectionalLight("#ffffff", 1.75);
  key.position.set(-1.7, 2.3, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -1.15,
    right: 1.15,
    top: 1.15,
    bottom: -1.15,
    near: 1,
    far: 8,
  });
  key.shadow.radius = 3;
  key.shadow.normalBias = 0.006;
  scene.add(key);
  const rim = new DirectionalLight("#ff5647", 1.6); // coral light catches the far edges
  rim.position.set(1.2, -1, -3);
  scene.add(rim);

  const materials: Record<Ink, MeshStandardMaterial> = {
    // Slightly deeper than the brand red, because light on the face lifts it back to #d1130c.
    [RED]: new MeshStandardMaterial({ color: "#bf0d08", roughness: 0.85, metalness: 0 }),
    [WARM]: new MeshStandardMaterial({ color: WARM, roughness: 0.6, metalness: 0 }),
    [DISC]: new MeshStandardMaterial({ color: DISC, roughness: 0.85, metalness: 0 }),
  };
  const mesh = (geometry: BufferGeometry, color: Ink) => {
    const m = new Mesh(geometry, materials[color]);
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  const emblem = new Group();
  scene.add(emblem);
  emblem.add(
    mesh(
      turned([
        [0, -HALF],
        [446, -HALF],
        [446, HALF],
        [0, HALF],
      ]),
      DISC,
    ),
  );
  const lip = HALF + 5 * UNIT;
  const b = 3 * UNIT;
  emblem.add(
    mesh(
      turned([
        [445, -HALF],
        [445, -lip],
        [452, -lip],
        [455, -lip + b],
        [455, lip - b],
        [452, lip],
        [445, lip],
        [445, HALF],
      ]),
      RED,
    ),
  );

  // Both faces carry the emblem, so there is no wrong side to land on.
  const raised: { mesh: Mesh; delay: number }[] = [];
  const parts = layers();
  for (const turn of [0, Math.PI]) {
    const face = new Group();
    face.rotation.y = turn;
    for (const part of parts) {
      const m = mesh(part.geometry, part.color);
      m.position.z = HALF;
      face.add(m);
      raised.push({ mesh: m, delay: part.delay });
    }
    emblem.add(face);
  }

  const aim = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  const spin = { yaw: 0, speed: 0 };
  let grab: { id: number; x: number; at: number } | null = null;
  let lift = 0;
  let frame = 0;
  let clock = 0;
  let last = 0;
  let inView = false;
  let begun = false;
  let stopped = false;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    const settle = 1 - Math.exp(-6 * dt);
    tilt.x += (aim.x - tilt.x) * settle;
    tilt.y += (aim.y - tilt.y) * settle;
    if (!grab) coast(spin, dt);
    lift += ((grab ? 1.25 : 1) - lift) * settle;
    const awake = ease((clock - 0.7) / 1.6);
    emblem.rotation.y = spin.yaw + awake * (Math.sin(clock * 0.55) * 0.34 + tilt.x * 0.45);
    emblem.rotation.x = awake * (Math.sin(clock * 0.41 + 0.8) * 0.1 + tilt.y * 0.3);
    for (const { mesh: m, delay } of raised)
      m.scale.z = 0.02 + ease((clock - 0.5 - delay) / 1.3) * lift;
    renderer.render(scene, camera);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (stopped || !begun || !inView || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    const size = canvas.clientWidth;
    if (!size) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, size < 480 ? 2 : 1.75));
    renderer.setSize(size, size, false);
    renderer.render(scene, camera);
  };
  const look = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    aim.x = (e.clientX / innerWidth) * 2 - 1;
    aim.y = (e.clientY / innerHeight) * 2 - 1;
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    grab = { id: e.pointerId, x: e.clientX, at: e.timeStamp };
    spin.speed = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.dataset["grabbed"] = "true";
  };
  const move = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return;
    const turn = ((e.clientX - grab.x) / canvas.clientWidth) * Math.PI * 1.3;
    const dt = Math.max(1, e.timeStamp - grab.at) / 1000;
    spin.yaw += turn;
    spin.speed = Math.max(-14, Math.min(14, spin.speed * 0.6 + (turn / dt) * 0.4));
    grab.x = e.clientX;
    grab.at = e.timeStamp;
  };
  const up = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return;
    if (e.timeStamp - grab.at > 80) spin.speed = 0; // held still before letting go
    grab = null;
    delete canvas.dataset["grabbed"];
  };
  const lost = (e: Event) => {
    e.preventDefault();
    stop();
    onLost();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  // Stays flat until enough of it is on screen to watch it rise.
  const views = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      inView = entry.isIntersecting;
      begun ||= entry.intersectionRatio >= 0.35;
      run();
    },
    { threshold: [0, 0.35] },
  );
  views.observe(canvas);
  const listening = new AbortController();
  const { signal } = listening;
  window.addEventListener("pointermove", look, { passive: true, signal });
  document.addEventListener("visibilitychange", run, { signal });
  canvas.addEventListener("pointerdown", down, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("pointerup", up, { signal });
  canvas.addEventListener("pointercancel", up, { signal });
  canvas.addEventListener("webglcontextlost", lost, { signal });

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    views.disconnect();
    listening.abort();
    scene.traverse((o) => {
      if (o instanceof Mesh) (o.geometry as BufferGeometry).dispose();
    });
    key.shadow.dispose();
    Object.values(materials).forEach((m) => m.dispose());
    environment.dispose();
    renderer.dispose();
  }

  resize();
  return stop;
}
