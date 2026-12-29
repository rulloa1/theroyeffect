/**
 * The 3D world behind the homepage: one sculpture, a few lights and some dust.
 * It knows nothing about the DOM beyond its canvas; the page tells it which two
 * forms it is between and how far along.
 */
import * as THREE from "three";
import { blockCount, buildForms, type FormName } from "./shapes";

interface Pose {
  /** Sculpture position for wide and tall screens. */
  wide: [number, number, number];
  tall: [number, number, number];
  scaleWide: number;
  scaleTall: number;
  turn: [number, number, number];
  ground: string;
  /** Strength of the travelling light. */
  pulse: number;
  sway: number;
  /** How far it moves up on short phones, where the words need the room. */
  rise: number;
}

const CHARCOAL = "#1b1c1f";
const base: Pose = {
  wide: [2.9, 0, 0],
  tall: [0, 1.9, 0],
  scaleWide: 0.8,
  scaleTall: 0.56,
  turn: [0, -0.42, 0],
  ground: CHARCOAL,
  pulse: 0,
  sway: 0.1,
  rise: 1.7,
};

export const POSES: Record<FormName, Pose> = {
  monogram: { ...base, scaleWide: 0.84, wide: [3.5, 0, 0], tall: [0.3, 2.05, 0], scaleTall: 0.52 },
  page: {
    ...base,
    scaleWide: 0.7,
    wide: [3.45, 0.1, 0],
    turn: [0.1, -0.52, 0.03],
    ground: "#efe9df",
    pulse: 0.25,
    scaleTall: 0.44,
  },
  tunnel: {
    ...base,
    scaleWide: 1,
    wide: [1.6, 0.1, 0],
    tall: [0, 0.6, 0],
    turn: [0, 0, 0],
    ground: "#141416",
    scaleTall: 0.72,
    sway: 0.03,
    pulse: 0.7,
  },
  camera: {
    ...base,
    scaleWide: 0.76,
    wide: [3.3, 0.2, 0],
    tall: [0, 1.95, 0],
    rise: 0,
    turn: [0.08, 0.38, 0],
    ground: "#b80f0a",
    scaleTall: 0.43,
  },
  chat: {
    ...base,
    scaleWide: 0.66,
    wide: [2.8, 0.1, 0],
    tall: [0, 1.95, 0],
    rise: 0.4,
    turn: [0.06, -0.38, 0],
    scaleTall: 0.46,
  },
  workflow: {
    ...base,
    scaleWide: 0.6,
    wide: [2.8, 0, 0],
    rise: 0.4,
    turn: [0.08, -0.3, 0],
    ground: "#26272b",
    pulse: 1,
    scaleTall: 0.42,
  },
  skyline: {
    ...base,
    pulse: 0.28,
    scaleWide: 1,
    wide: [0, -1.3, -2],
    tall: [0, -2.1, -2],
    turn: [0.06, 0, 0],
    scaleTall: 1,
    ground: "#161719",
    sway: 0.02,
  },
  braid: {
    ...base,
    turn: [0.05, -0.1, 0],
    scaleWide: 1,
    wide: [0, -2.35, 0],
    tall: [0, 1.6, -1],
    ground: "#efe9df",
    scaleTall: 0.6,
    sway: 0.03,
  },
  survey: {
    ...base,
    scaleWide: 0.52,
    wide: [4.7, 0.1, -1.5],
    tall: [0, 1.7, -1],
    turn: [0.5, 0.62, 0],
    pulse: 0.8,
    scaleTall: 0.5,
  },
  plan: {
    ...base,
    scaleWide: 0.72,
    wide: [3.5, 0.5, -1.5],
    tall: [0, 2.2, -1],
    turn: [0.72, 0.62, 0],
    pulse: 0.5,
    scaleTall: 0.5,
  },
  frame: {
    ...base,
    scaleWide: 0.82,
    wide: [3.4, -0.1, -1],
    tall: [0, 1.4, -1],
    turn: [0.24, 0.72, 0],
    scaleTall: 0.52,
  },
  tower: {
    ...base,
    scaleWide: 0.82,
    wide: [3.4, -0.5, -1],
    tall: [0, 1.3, -1],
    turn: [0.16, 0.9, 0],
    ground: "#b80f0a",
    scaleTall: 0.52,
    pulse: 0.4,
  },
};

export interface WorldState {
  from: FormName;
  to: FormName;
  /** 0 = fully `from`, 1 = fully `to`. */
  mix: number;
  /** Progress through the current scene, 0..1. */
  local: number;
}

export interface World {
  render(state: WorldState, time: number, delta: number): void;
  point(x: number, y: number): void;
  resize(): void;
  dispose(): void;
}

const VERTEX_HEAD = /* glsl */ `
attribute vec4 placeA; attribute vec4 placeB;
attribute vec4 sizeA; attribute vec4 sizeB;
attribute vec3 tintA; attribute vec3 tintB;
attribute vec4 moveA; attribute vec4 moveB;
attribute vec4 seed;
uniform float uMix; uniform float uTime; uniform vec2 uPulse; uniform vec3 uTouch;
varying vec3 vTint; varying float vGlow;
mat3 turnZ(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0.,-s,c,0.,0.,0.,1.); }
mat3 turnAxis(vec3 k,float a){ float c=cos(a), s=sin(a), t=1.-c;
  return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y, t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x, t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }
mat3 blockTurn; float blockMix; float flight;
// A block's own motion: turning about a centre, stretching to a beat, or hopping.
void live(inout vec4 p, inout vec4 s, vec4 m){
  float a = m.z*uTime;
  vec2 q = p.xy - m.xy;
  if (m.z != 0.) p.xy = m.xy + vec2(q.x*cos(a) - q.y*sin(a), q.x*sin(a) + q.y*cos(a));
  s.w += a;
  float k = 1. + max(m.w, 0.)*sin(uTime*4.6 + p.w*9.);
  if (m.w > 0.) p.y = m.y + (p.y - m.y)*k;
  s.y *= k;
  float hop = max(0., sin(uTime*4.2 - p.w*6.2832));
  p.y += max(-m.w, 0.)*hop*hop;
}
vec4 pA; vec4 pB; vec4 sA; vec4 sB;
void readBlock(){
  pA = placeA; pB = placeB; sA = sizeA; sB = sizeB;
  live(pA, sA, moveA); live(pB, sB, moveB);
  float wait = seed.x*.42;
  float m = clamp((uMix*1.42 - wait), 0., 1.);
  blockMix = m*m*(3.-2.*m);
  flight = sin(3.14159*m);
  vec3 axis = normalize(seed.yzw - .5 + vec3(.001));
  blockTurn = turnAxis(axis, flight*(1.2+seed.w*2.6)) * turnZ(mix(sA.w, sB.w, blockMix));
}
`;

const VERTEX_PLACE = /* glsl */ `
vec4 pl = mix(pA, pB, blockMix);
vec3 sz = mix(sA.xyz, sB.xyz, blockMix);
vec3 transformed = blockTurn * (position * sz);
vec3 away = normalize(seed.yzw - .5 + vec3(.001));
pl.xyz += away * flight * (.7 + seed.x*1.5);
vec3 fromTouch = pl.xyz - uTouch;
float near = 1. - smoothstep(0., 1.5, length(fromTouch.xy));
pl.z += near * (.35 + seed.y*.75) * (1.-flight);
transformed += pl.xyz;
float travel = fract(pl.w*.5 - uTime*.16);
float strength = mix(uPulse.x, uPulse.y, blockMix);
vGlow = strength * smoothstep(.86, 1., travel) * step(0., pl.w) + near*.12;
vTint = mix(tintA, tintB, blockMix);
`;

export function createWorld(canvas: HTMLCanvasElement, small: boolean): World {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  const scene = new THREE.Scene();
  const ground = new THREE.Color(CHARCOAL);
  scene.background = ground;
  scene.fog = new THREE.Fog(ground, 12, 34);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.z = 11.5;

  // Studio light: one big soft box, one red strip.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#0d0d0f");
  const panel = (
    color: string,
    power: number,
    w: number,
    h: number,
    at: [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  panel("#fff3e2", 7, 7, 4, [-5, 6, 4]);
  panel("#ffffff", 2.4, 3, 8, [8, 1, 3]);
  panel("#ff1a10", 5, 2, 9, [-8, -1, -3]);
  const environment = pmrem.fromScene(studio, 0.03).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight("#fff1de", 2.3);
  key.position.set(-6, 7, 5);
  const rim = new THREE.DirectionalLight("#ff2a1c", 3.2);
  rim.position.set(6, -2, -5);
  scene.add(key, rim);

  const count = blockCount(small);
  const forms = buildForms(small);
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = cube.index;
  geometry.setAttribute("position", cube.getAttribute("position"));
  geometry.setAttribute("normal", cube.getAttribute("normal"));
  geometry.instanceCount = count;

  const attribute = (name: string, width: number) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count * width), width);
    a.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute(name, a);
    return a;
  };
  const slots = {
    A: {
      place: attribute("placeA", 4),
      size: attribute("sizeA", 4),
      tint: attribute("tintA", 3),
      move: attribute("moveA", 4),
    },
    B: {
      place: attribute("placeB", 4),
      size: attribute("sizeB", 4),
      tint: attribute("tintB", 3),
      move: attribute("moveB", 4),
    },
  };
  const seeds = new Float32Array(count * 4);
  let s = 97;
  for (let i = 0; i < seeds.length; i += 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    seeds[i] = s / 4294967296;
  }
  geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 4));

  const held: { A: FormName | null; B: FormName | null } = { A: null, B: null };
  const load = (slot: "A" | "B", name: FormName) => {
    if (held[slot] === name) return;
    held[slot] = name;
    const form = forms[name];
    const target = slots[slot];
    (target.place.array as Float32Array).set(form.place);
    (target.size.array as Float32Array).set(form.size);
    (target.tint.array as Float32Array).set(form.color);
    (target.move.array as Float32Array).set(form.move);
    target.place.needsUpdate = true;
    target.move.needsUpdate = true;
    target.size.needsUpdate = true;
    target.tint.needsUpdate = true;
  };

  const uniforms = {
    uMix: { value: 0 },
    uTime: { value: 0 },
    uPulse: { value: new THREE.Vector2() },
    uTouch: { value: new THREE.Vector3(99, 99, 0) },
  };
  const material = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.12 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`)
      .replace(
        "#include <beginnormal_vertex>",
        "readBlock();\nvec3 objectNormal = blockTurn * normal;",
      )
      .replace("#include <begin_vertex>", VERTEX_PLACE);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vTint; varying float vGlow;")
      .replace("#include <color_fragment>", "diffuseColor.rgb = vTint;")
      .replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance += vec3(1.0,.09,.05) * vGlow * 1.7 + vTint*vTint*.05;",
      );
  };

  const sculpture = new THREE.Group();
  const blocks = new THREE.Mesh(geometry, material);
  blocks.frustumCulled = false;
  sculpture.add(blocks);
  scene.add(sculpture);

  const dustCount = small ? 90 : 260;
  const dustPlaces = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPlaces[i * 3] = (seeds[i * 4]! - 0.5) * 24;
    dustPlaces[i * 3 + 1] = (seeds[i * 4 + 1]! - 0.5) * 13;
    dustPlaces[i * 3 + 2] = (seeds[i * 4 + 2]! - 0.5) * 14;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPlaces, 3));
  const dustMaterial = new THREE.PointsMaterial({
    color: "#f2ddc4",
    size: 0.035,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  let tall = false;
  /** Below 1 on short phones, where the words need more of the screen. */
  let room = 1;
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  let slow = 0;
  const pointer = new THREE.Vector2(0, 0);
  const eased = new THREE.Vector2(0, 0);
  let touched = false;

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    tall = w / h < 0.95;
    room = tall ? Math.min(1, Math.max(0.72, h / 812)) : 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = tall ? 42 : 36;
    camera.updateProjectionMatrix();
  };
  resize();

  const colorA = new THREE.Color();
  const colorB = new THREE.Color();
  const lerp = THREE.MathUtils.lerp;
  const damp = THREE.MathUtils.damp;
  const ray = new THREE.Vector3();
  const plane = new THREE.Vector3();

  return {
    render({ from, to, mix, local }, time, delta) {
      load("A", from);
      load("B", to);
      const a = POSES[from];
      const b = POSES[to];
      const m = mix * mix * (3 - 2 * mix);

      uniforms.uMix.value = mix;
      uniforms.uTime.value = time;
      uniforms.uPulse.value.set(a.pulse, b.pulse);

      // On narrow landscape screens the sculpture moves in with the edge.
      const reach = Math.min(1.25, camera.aspect / 1.6);
      const pa = tall ? a.tall : a.wide;
      const pb = tall ? b.tall : b.wide;
      eased.x = damp(eased.x, pointer.x, 3, delta);
      eased.y = damp(eased.y, pointer.y, 3, delta);
      const inSkyline = (from === "skyline" ? 1 - m : 0) + (to === "skyline" ? m : 0);
      sculpture.position.set(
        lerp(pa[0], pb[0], m) * (tall ? 1 : reach),
        lerp(pa[1], pb[1], m) +
          Math.sin(time * 0.5) * 0.06 +
          (1 - room) * lerp(a.rise, b.rise, m) * (1 - inSkyline),
        lerp(pa[2], pb[2], m),
      );
      const size = tall
        ? lerp(a.scaleTall, b.scaleTall, m) * room
        : lerp(a.scaleWide, b.scaleWide, m) * Math.min(1, 0.45 + reach * 0.55);
      sculpture.scale.setScalar(size);
      const sway = lerp(a.sway, b.sway, m);
      const drift = (local - 0.5) * lerp(from === "tunnel" ? 0 : 0.5, to === "tunnel" ? 0 : 0.5, m);
      sculpture.rotation.set(
        lerp(a.turn[0], b.turn[0], m) + eased.y * sway * -0.8,
        lerp(a.turn[1], b.turn[1], m) +
          drift +
          eased.x * sway * 1.6 +
          Math.sin(time * 0.24) * sway * 0.5,
        lerp(a.turn[2], b.turn[2], m),
      );

      // Fly down the tunnel, then pull back out.
      const inTunnel = (from === "tunnel" ? 1 - m : 0) + (to === "tunnel" ? m : 0);
      camera.position.z = 11.5 - inTunnel * local * 13;
      camera.rotation.z = inTunnel * (local - 0.5) * 0.5;
      camera.position.x = eased.x * 0.25;
      camera.position.y = eased.y * -0.18;

      colorA.set(a.ground);
      colorB.set(b.ground);
      ground.copy(colorA).lerp(colorB, m);
      const light = ground.r + ground.g + ground.b;
      dustMaterial.opacity = light > 1.2 ? 0 : 0.5;
      dust.rotation.y = time * 0.012;
      dust.position.y = (local - 0.5) * 0.8;

      if (touched && inTunnel < 0.05) {
        // The point under the cursor, on the sculpture's own plane.
        ray.set(eased.x, -eased.y, 0.5).unproject(camera).sub(camera.position).normalize();
        const d = (sculpture.position.z - camera.position.z) / ray.z;
        plane.copy(camera.position).addScaledVector(ray, d);
        sculpture.updateMatrixWorld();
        sculpture.worldToLocal(plane);
        uniforms.uTouch.value.copy(plane);
      } else uniforms.uTouch.value.set(99, 99, 0);

      renderer.render(scene, camera);

      // Trade sharpness for smoothness on machines that fall behind.
      if (delta > 1 / 36 && delta < 0.25) slow += 1;
      else slow = Math.max(0, slow - 0.5);
      if (slow > 45 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.78);
        slow = 0;
        resize();
      }
    },
    point(x, y) {
      pointer.set(x, y);
      touched = true;
    },
    resize,
    dispose() {
      cube.dispose();
      geometry.dispose();
      material.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      environment.dispose();
      pmrem.dispose();
      studio.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          (o.geometry as THREE.BufferGeometry).dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
