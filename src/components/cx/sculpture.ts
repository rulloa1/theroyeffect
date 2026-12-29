/**
 * The opening scene's 3D object: a slowly turning architectural tower of
 * charcoal fins around a red core ring, in a field of drifting particles.
 * Loaded with a dynamic import so Three.js never blocks the first paint.
 */
import * as THREE from "three";

export interface SculptureOptions {
  /** Fewer fins, particles and pixels on phones. */
  lite: boolean;
  /** Render one still frame and never start the animation loop. */
  still: boolean;
}

export interface SculptureHandle {
  /** 0 at the top of the page, 1 when the visitor has scrolled through the opening. */
  setProgress: (p: number) => void;
  /** Pointer position in -1..1, for a slight camera drift. */
  setPointer: (x: number, y: number) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

const RED = new THREE.Color("#e0121a");
const WARM = new THREE.Color("#f4efe6");

export function createSculpture(
  canvas: HTMLCanvasElement,
  opts: SculptureOptions,
): SculptureHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !opts.lite,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lite ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0d0d0f, 0.075);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.6, 11);

  // --- Lights ------------------------------------------------------------
  scene.add(new THREE.AmbientLight(0xffffff, 0.22));
  const key = new THREE.PointLight(RED, 60, 30, 1.6);
  key.position.set(0, 0.2, 0);
  scene.add(key);
  const rim = new THREE.DirectionalLight(WARM, 1.8);
  rim.position.set(-6, 8, 5);
  scene.add(rim);
  const back = new THREE.DirectionalLight(RED, 0.9);
  back.position.set(5, -2, -6);
  scene.add(back);

  // --- Fin tower (one instanced mesh) -----------------------------------------
  const tower = new THREE.Group();
  scene.add(tower);

  const ringCount = opts.lite ? 5 : 7;
  const finsPerRing = opts.lite ? 22 : 34;
  const finGeo = new THREE.BoxGeometry(0.06, 1, 0.42);
  const finMat = new THREE.MeshStandardMaterial({
    color: 0x2a2a31,
    metalness: 0.7,
    roughness: 0.34,
    emissive: 0x1a0203,
  });
  const fins = new THREE.InstancedMesh(finGeo, finMat, ringCount * finsPerRing);
  const base: { angle: number; y: number; h: number; r: number }[] = [];
  const dummy = new THREE.Object3D();
  for (let ring = 0; ring < ringCount; ring++) {
    const y = (ring - (ringCount - 1) / 2) * 0.95;
    const r = 2.1 + Math.sin(ring * 0.9) * 0.35;
    for (let f = 0; f < finsPerRing; f++) {
      const angle = (f / finsPerRing) * Math.PI * 2 + ring * 0.21;
      const h = 0.55 + 0.4 * Math.abs(Math.sin(f * 0.7 + ring));
      base.push({ angle, y, h, r });
    }
  }
  tower.add(fins);

  // Red core: a thin glowing torus and a slimmer inner one.
  const coreMat = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.95 });
  const core = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.022, 12, 160), coreMat);
  core.rotation.x = Math.PI / 2;
  tower.add(core);
  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.012, 8, 120),
    new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0.55 }),
  );
  inner.rotation.x = Math.PI / 2.3;
  tower.add(inner);

  // Vertical spine of light through the middle.
  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, ringCount * 1.1, 6),
    new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.6 }),
  );
  tower.add(spine);

  // --- Particles ---------------------------------------------------------------
  const particleCount = opts.lite ? 260 : 700;
  const positions = new Float32Array(particleCount * 3);
  for (let p = 0; p < particleCount; p++) {
    const radius = 2 + Math.random() * 9;
    const theta = Math.random() * Math.PI * 2;
    positions[p * 3] = Math.cos(theta) * radius;
    positions[p * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[p * 3 + 2] = Math.sin(theta) * radius - 1;
  }
  // Soft round sprite so particles read as specks of light, not squares.
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const dctx = dot.getContext("2d");
  if (dctx) {
    const g = dctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    dctx.fillStyle = g;
    dctx.fillRect(0, 0, 32, 32);
  }
  const dotTexture = new THREE.CanvasTexture(dot);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: WARM,
    size: opts.lite ? 0.07 : 0.06,
    map: dotTexture,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // --- State -----------------------------------------------------------------
  let progress = 0;
  let smoothProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let camX = 0;
  let camY = 0;
  let running = false;
  let raf = 0;
  const startTime = performance.now();
  const elapsed = () => (performance.now() - startTime) / 1000;

  function layoutFins(time: number, spread: number) {
    let n = 0;
    for (const fin of base) {
      const angle = fin.angle + time * 0.06 * (fin.y > 0 ? 1 : -1);
      const r = fin.r * (1 + spread * 0.9);
      dummy.position.set(Math.cos(angle) * r, fin.y * (1 + spread * 0.6), Math.sin(angle) * r);
      dummy.rotation.set(0, -angle + Math.PI / 2, 0);
      dummy.scale.set(1, fin.h * (1 - spread * 0.25), 1);
      dummy.updateMatrix();
      fins.setMatrixAt(n++, dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on tall, narrow screens so the tower still fits.
    camera.fov = w / h < 0.8 ? 52 : 38;
    camera.updateProjectionMatrix();
  }

  function frame() {
    const t = elapsed();
    smoothProgress += (progress - smoothProgress) * 0.08;
    camX += (pointerX * 0.6 - camX) * 0.04;
    camY += (pointerY * 0.35 - camY) * 0.04;

    const sp = smoothProgress;
    layoutFins(opts.still ? 0 : t, sp);
    tower.rotation.y = (opts.still ? 0.4 : t * 0.08) + sp * 1.4;
    tower.rotation.z = Math.sin(t * 0.2) * 0.03;
    core.scale.setScalar(1 + sp * 1.6);
    coreMat.opacity = 0.95 - sp * 0.5;
    particles.rotation.y = t * 0.015;
    particles.position.y = Math.sin(t * 0.1) * 0.2;
    key.intensity = 60 + Math.sin(t * 1.3) * 8 + sp * 80;

    // Fly in: the camera pushes through the ring as the visitor scrolls.
    camera.position.set(camX, 0.6 + camY - sp * 0.6, 11 - sp * 8.5);
    camera.lookAt(0, -sp * 0.4, 0);
    renderer.render(scene, camera);
  }

  function loop() {
    frame();
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  frame();

  return {
    setProgress(p) {
      progress = Math.max(0, Math.min(1, p));
      if (opts.still) {
        smoothProgress = progress;
        frame();
      }
    },
    setPointer(x, y) {
      pointerX = x;
      pointerY = y;
    },
    setRunning(next) {
      if (opts.still || next === running) return;
      running = next;
      if (running) {
        loop();
      } else {
        cancelAnimationFrame(raf);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      finGeo.dispose();
      finMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      dotTexture.dispose();
      coreMat.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
