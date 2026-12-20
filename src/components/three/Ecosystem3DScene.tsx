import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { useMotionPaused } from "@/lib/motion-preference";

export interface EcosystemNode {
  id: string;
  label: string;
  role: string;
  detail: string;
  /** 3D position when connected. */
  pos: [number, number, number];
  /** Scattered 3D position when disconnected. */
  scatter: [number, number, number];
  color: string;
}

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: "website",
    label: "Website",
    role: "01 · Capture",
    detail: "High-contrast landing pages and intake flows turn visitors into named enquiries.",
    pos: [-2.4, 0.85, 0.5],
    scatter: [-2.9, 1.5, -0.8],
    color: "#f2eee6",
  },
  {
    id: "ai-agent",
    label: "AI Agent",
    role: "02 · Qualify",
    detail:
      "Voice and chat assistants answer in seconds, ask qualifying questions, and route leads.",
    pos: [-1.1, -1.05, 1.35],
    scatter: [-1.9, -1.6, 1.6],
    color: "#ff3333",
  },
  {
    id: "crm",
    label: "CRM",
    role: "03 · Track",
    detail:
      "Every lead, call transcript, and follow-up sequence logs automatically—nothing gets lost.",
    pos: [0.0, 1.35, -0.9],
    scatter: [0.3, 1.9, -1.7],
    color: "#dfba73",
  },
  {
    id: "calendar",
    label: "Calendar",
    role: "04 · Book",
    detail: "Qualified prospects pick a live slot with automated SMS and email reminders.",
    pos: [1.35, -0.95, 1.1],
    scatter: [2.1, -1.5, 1.4],
    color: "#f2eee6",
  },
  {
    id: "revenue",
    label: "Revenue",
    role: "05 · Convert & Grow",
    detail: "Proposals, deposits, onboarding, and review requests fire without manual chasing.",
    pos: [2.45, 0.75, -0.35],
    scatter: [2.95, 1.35, -1.2],
    color: "#dfba73",
  },
];

interface Ecosystem3DSceneProps {
  className?: string;
}

/**
 * Interactive Three.js 3D ecosystem visualizer.
 * Shows how Website -> AI Agent -> CRM -> Calendar -> Revenue connect into
 * one automated system, with a live Connected / Disconnected toggle and
 * node selector. Degrades cleanly when WebGL is unavailable or motion is paused.
 */
export default function Ecosystem3DScene({ className = "" }: Ecosystem3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [connected, setConnected] = useState(true);
  const [activeId, setActiveId] = useState<string>("ai-agent");
  const [webglOk, setWebglOk] = useState(true);

  const reduced = useClientReducedMotion();
  const paused = useMotionPaused();
  const still = reduced || paused;

  const connectedRef = useRef(connected);
  connectedRef.current = connected;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const stillRef = useRef(still);
  stillRef.current = still;

  const activeNode = ECOSYSTEM_NODES.find((n) => n.id === activeId) ?? ECOSYSTEM_NODES[1]!;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglOk(false);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    const rig = new THREE.Group();
    scene.add(rig);

    // Subtle lighting for metallic/gloss accents
    const ambient = new THREE.AmbientLight(0xf2eee6, 0.85);
    const goldLight = new THREE.PointLight(0xdfba73, 18, 18);
    goldLight.position.set(3, 3, 4);
    const redLight = new THREE.PointLight(0xff3333, 14, 18);
    redLight.position.set(-3, -2, 3);
    scene.add(ambient, goldLight, redLight);

    // Central Hub ("The Roy Effect" core)
    const hubGeo = new THREE.IcosahedronGeometry(0.55, 1);
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x121212,
      emissive: 0xdfba73,
      emissiveIntensity: 0.25,
      metalness: 0.6,
      roughness: 0.25,
      wireframe: true,
    });
    const hubMesh = new THREE.Mesh(hubGeo, hubMat);
    rig.add(hubMesh);

    const ringGeo = new THREE.TorusGeometry(0.82, 0.018, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xdfba73,
      transparent: true,
      opacity: 0.55,
    });
    const hubRing = new THREE.Mesh(ringGeo, ringMat);
    hubRing.rotation.x = Math.PI * 0.38;
    rig.add(hubRing);

    // Orbiting System Nodes
    const nodeGeo = new THREE.OctahedronGeometry(0.24, 1);
    const haloGeo = new THREE.RingGeometry(0.32, 0.37, 32);

    const nodeMeshes = ECOSYSTEM_NODES.map((node) => {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(node.color),
        emissive: new THREE.Color(node.color),
        emissiveIntensity: 0.35,
        metalness: 0.4,
        roughness: 0.3,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.set(...node.pos);

      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      mesh.add(halo);
      rig.add(mesh);

      return { id: node.id, mesh, mat, halo, haloMat, pos: node.pos, scatter: node.scatter };
    });

    // Connection lines (hub <-> nodes + sequential pipeline)
    const lineMatHub = new THREE.LineBasicMaterial({
      color: 0xdfba73,
      transparent: true,
      opacity: 0.35,
    });
    const lineMatFlow = new THREE.LineBasicMaterial({
      color: 0xff3333,
      transparent: true,
      opacity: 0.65,
    });

    const hubLines = nodeMeshes.map((n) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        n.mesh.position.clone(),
      ]);
      const line = new THREE.Line(geo, lineMatHub);
      rig.add(line);
      return { geo, line, node: n };
    });

    const flowLines = nodeMeshes.slice(0, -1).map((n, idx) => {
      const next = nodeMeshes[idx + 1]!;
      const geo = new THREE.BufferGeometry().setFromPoints([
        n.mesh.position.clone(),
        next.mesh.position.clone(),
      ]);
      const line = new THREE.Line(geo, lineMatFlow);
      rig.add(line);
      return { geo, line, from: n, to: next };
    });

    // Data pulses traveling along the pipeline
    const pulseGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });
    const pulses = Array.from({ length: 4 }, (_, idx) => {
      const mesh = new THREE.Mesh(pulseGeo, pulseMat);
      rig.add(mesh);
      return { mesh, phase: idx * 0.25 };
    });

    // Resize handling (capped DPR for mobile performance)
    const resize = () => {
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      const mobile = w < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = mobile ? 7.4 : 6.0;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Pointer tilt on fine pointers
    let pointerX = 0;
    let pointerY = 0;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || stillRef.current) return;
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.3;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    // Only run RAF when visible in viewport
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let raf = 0;
    let t = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const isConnected = connectedRef.current;
      const isStill = stillRef.current;
      const activeKey = activeIdRef.current;

      if (!isStill) {
        t += dt;
        hubMesh.rotation.y += dt * 0.45;
        hubMesh.rotation.x += dt * 0.2;
        hubRing.rotation.z -= dt * 0.35;
      }

      // Smoothly interpolate node positions between connected and scattered
      const lerpFactor = isStill ? 1 : Math.min(1, dt * 5.5);
      nodeMeshes.forEach((n, idx) => {
        const target = isConnected ? n.pos : n.scatter;
        const bob = !isStill ? Math.sin(t * 1.4 + idx * 1.1) * 0.08 : 0;
        n.mesh.position.x += (target[0] - n.mesh.position.x) * lerpFactor;
        n.mesh.position.y += (target[1] + bob - n.mesh.position.y) * lerpFactor;
        n.mesh.position.z += (target[2] - n.mesh.position.z) * lerpFactor;

        const isActive = n.id === activeKey;
        const targetScale = isActive ? 1.38 : 1.0;
        n.mesh.scale.setScalar(n.mesh.scale.x + (targetScale - n.mesh.scale.x) * lerpFactor);
        n.mat.emissiveIntensity = isActive ? 0.9 : 0.3;
        n.haloMat.opacity = isActive ? 0.9 : 0.25;
        n.halo.lookAt(camera.position);
        if (!isStill) n.mesh.rotation.y += dt * 0.6;
      });

      // Update connection lines
      hubMesh.visible = isConnected;
      hubRing.visible = isConnected;
      lineMatHub.opacity = isConnected ? 0.35 : 0;
      lineMatFlow.opacity = isConnected ? 0.65 : 0;

      if (isConnected) {
        for (const hl of hubLines) {
          const posAttr = hl.geo.getAttribute("position") as THREE.BufferAttribute;
          posAttr.setXYZ(
            1,
            hl.node.mesh.position.x,
            hl.node.mesh.position.y,
            hl.node.mesh.position.z,
          );
          posAttr.needsUpdate = true;
        }
        for (const fl of flowLines) {
          const posAttr = fl.geo.getAttribute("position") as THREE.BufferAttribute;
          posAttr.setXYZ(
            0,
            fl.from.mesh.position.x,
            fl.from.mesh.position.y,
            fl.from.mesh.position.z,
          );
          posAttr.setXYZ(1, fl.to.mesh.position.x, fl.to.mesh.position.y, fl.to.mesh.position.z);
          posAttr.needsUpdate = true;
        }
      }

      // Animate data pulses along the 4 pipeline segments
      pulses.forEach((p, idx) => {
        p.mesh.visible = isConnected && !isStill;
        if (!p.mesh.visible) return;
        const progress = (t * 0.38 + p.phase) % 1;
        const segFloat = progress * flowLines.length;
        const segIdx = Math.min(flowLines.length - 1, Math.floor(segFloat));
        const localT = segFloat - segIdx;
        const seg = flowLines[segIdx]!;
        p.mesh.position.lerpVectors(seg.from.mesh.position, seg.to.mesh.position, localT);
        p.mesh.scale.setScalar(0.85 + Math.sin(t * 6 + idx) * 0.2);
      });

      // Gentle rig drift + pointer parallax
      if (!isStill) {
        rig.rotation.y += (pointerX + Math.sin(t * 0.25) * 0.14 - rig.rotation.y) * 0.06;
        rig.rotation.x += (-pointerY - rig.rotation.x) * 0.06;
      } else {
        rig.rotation.set(0, 0, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);

      hubGeo.dispose();
      hubMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      nodeGeo.dispose();
      haloGeo.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      lineMatHub.dispose();
      lineMatFlow.dispose();
      nodeMeshes.forEach((n) => {
        n.mat.dispose();
        n.haloMat.dispose();
      });
      hubLines.forEach((l) => l.geo.dispose());
      flowLines.forEach((l) => l.geo.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={`relative overflow-hidden border border-[var(--line)] bg-[var(--ground-raised)] ${className}`}
    >
      {/* Top interactive bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block size-2 rounded-full ${
              connected ? "bg-[var(--furnace)]" : "bg-[var(--ink-faint)]"
            }`}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            {connected ? "Connected 3D Ecosystem" : "Disconnected Tools"}
          </span>
        </div>

        <div role="group" aria-label="Ecosystem state" className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={!connected}
            onClick={() => setConnected(false)}
            className={`min-h-9 border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
              !connected
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--ground)]"
                : "border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--gold)]"
            }`}
          >
            Disconnected
          </button>
          <button
            type="button"
            aria-pressed={connected}
            onClick={() => setConnected(true)}
            className={`min-h-9 border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
              connected
                ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--ground)]"
                : "border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--gold)]"
            }`}
          >
            Connected
          </button>
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div ref={containerRef} className="relative h-[300px] w-full sm:h-[360px]">
        {webglOk ? (
          <canvas
            ref={canvasRef}
            className="block size-full"
            role="img"
            aria-label="Interactive 3D diagram of Website, AI Agent, CRM, Calendar, and Revenue connected together"
          />
        ) : (
          <div className="flex size-full items-center justify-center p-6 text-center font-mono text-xs text-[var(--ink-muted)]">
            Website → AI Agent → CRM → Calendar → Revenue
          </div>
        )}
      </div>

      {/* Bottom Node Selector & Live Detail Readout */}
      <div className="border-t border-[var(--line)] bg-[var(--ground)]/80 px-4 py-4 sm:px-5">
        <div role="tablist" aria-label="Ecosystem stages" className="flex flex-wrap gap-1.5">
          {ECOSYSTEM_NODES.map((node) => {
            const isSelected = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(node.id)}
                className={`min-h-9 border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                  isSelected
                    ? "border-[var(--furnace)] bg-[var(--furnace)] text-[var(--ground)]"
                    : "border-[var(--line)] bg-[var(--ground-raised)] text-[var(--ink-muted)] hover:border-[var(--gold)] hover:text-[var(--ink)]"
                }`}
              >
                {node.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--gold)]">
            {activeNode.role} · {activeNode.label}
          </p>
          <p className="font-sans text-sm leading-relaxed text-[var(--ink-muted)] sm:max-w-lg sm:text-right">
            {connected
              ? activeNode.detail
              : `${activeNode.label} sits isolated — leads and context have to be moved by hand.`}
          </p>
        </div>
      </div>
    </div>
  );
}
