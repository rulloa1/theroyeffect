import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { SculptureHandle } from "./sculpture";
import { ensureGsap, gsap, ScrollTrigger, useCxReducedMotion, useMediaQuery } from "./useCxMotion";

const HEADLINE = [
  { text: "We don't just", accent: false },
  { text: "build websites.", accent: false },
  { text: "We create", accent: false },
  { text: "experiences.", accent: true },
] as const;

/**
 * Scene 1 — The Arrival. Full-screen charcoal stage, the original Roy Effect
 * emblem, a 3D architectural sculpture and the headline. Scrolling flies the
 * camera through the sculpture's red ring into the next scene.
 */
export function ArrivalScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sculptureRef = useRef<SculptureHandle | null>(null);
  const reduced = useCxReducedMotion();
  const isPhone = useMediaQuery("(max-width: 767px)");
  // `?debug3d` in the address shows the 3D object's status to screen readers and snapshots.
  const [glState, setGlState] = useState("pending");
  const [debug, setDebug] = useState(false);
  useEffect(() => setDebug(window.location.search.includes("debug3d")), []);

  // 3D sculpture: loaded after first paint, paused when off screen.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let io: IntersectionObserver | null = null;
    let onPointer: ((e: PointerEvent) => void) | null = null;
    let onVisibility: (() => void) | null = null;

    const start = async () => {
      const probe = document.createElement("canvas");
      const hasWebGL = Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
      if (!hasWebGL) {
        setGlState("no-webgl");
        return;
      }
      let handle: SculptureHandle;
      try {
        const { createSculpture } = await import("./sculpture");
        if (disposed) return;
        handle = createSculpture(canvas, { lite: isPhone, still: reduced });
      } catch (error) {
        // The CSS glow stays as the backdrop when 3D can't start.
        setGlState(`error: ${error instanceof Error ? error.message : String(error)}`);
        return;
      }
      setGlState("ready");
      sculptureRef.current = handle;
      canvas.dataset["ready"] = "true";

      let onScreen = true;
      const sync = () => handle.setRunning(onScreen && document.visibilityState === "visible");
      io = new IntersectionObserver(([entry]) => {
        onScreen = Boolean(entry?.isIntersecting);
        sync();
      });
      io.observe(canvas);
      onVisibility = sync;
      document.addEventListener("visibilitychange", onVisibility);
      sync();

      if (!isPhone && !reduced) {
        onPointer = (e: PointerEvent) => {
          handle.setPointer(
            (e.clientX / window.innerWidth) * 2 - 1,
            (e.clientY / window.innerHeight) * 2 - 1,
          );
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
      }
    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start(), { timeout: 600 })
      : window.setTimeout(() => void start(), 120);

    return () => {
      disposed = true;
      if (window.cancelIdleCallback && typeof idle === "number") window.cancelIdleCallback(idle);
      window.clearTimeout(idle as number);
      io?.disconnect();
      if (onPointer) window.removeEventListener("pointermove", onPointer);
      if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
      sculptureRef.current?.dispose();
      sculptureRef.current = null;
      delete canvas.dataset["ready"];
    };
  }, [isPhone, reduced]);

  // Scroll: pin the stage on larger screens and fly through the sculpture.
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!section || !stage || !content || reduced) return;
    ensureGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: isPhone ? "bottom top" : "+=110%",
          pin: isPhone ? false : stage,
          scrub: 0.6,
          onUpdate: (self) => sculptureRef.current?.setProgress(self.progress),
        },
      });
      tl.to(content, { yPercent: isPhone ? -12 : -18, scale: 1.06, opacity: 0, duration: 0.7 }, 0)
        .to(".cx-arrival-glow", { scale: 2.4, opacity: 0.9, duration: 1 }, 0)
        .to(".cx-arrival-cue", { opacity: 0, duration: 0.2 }, 0)
        .to(".cx-arrival-flash", { opacity: 1, duration: 0.25 }, 0.75);
    }, section);
    return () => ctx.revert();
  }, [isPhone, reduced]);

  useEffect(() => {
    // Pins change the page height; re-measure once fonts settle.
    if (typeof document === "undefined" || !document.fonts) return;
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <section ref={sectionRef} className="cx-arrival" aria-labelledby="cx-title">
      <div ref={stageRef} className="cx-arrival-stage">
        <div className="cx-arrival-glow" aria-hidden="true" />
        <canvas ref={canvasRef} className="cx-arrival-canvas" aria-hidden="true" />
        <div className="cx-arrival-flash" aria-hidden="true" />
        <div className="cx-arrival-vignette" aria-hidden="true" />
        <div className="cx-grain" aria-hidden="true" />

        <div ref={contentRef} className="cx-arrival-content">
          <div className="cx-arrival-logo">
            <span className="cx-arrival-logo-ring" aria-hidden="true" />
            <img
              src="/brand/roy-effect-emblem-512.webp"
              alt="The Roy Effect"
              width={512}
              height={512}
              fetchPriority="high"
            />
          </div>
          <p className="cx-kicker cx-arrival-kicker">
            <span>The Roy Effect</span>
            <span aria-hidden="true" className="cx-kicker-dot" />
            <span>Digital experiences without limits</span>
          </p>
          <h1 id="cx-title" className="cx-arrival-title">
            {HEADLINE.map((line, idx) => (
              <span key={line.text} className="cx-line">
                <span
                  className={line.accent ? "cx-line-inner cx-red" : "cx-line-inner"}
                  style={{ animationDelay: `${0.55 + idx * 0.11}s` }}
                >
                  {line.text}
                </span>
              </span>
            ))}
          </h1>
          <p className="cx-arrival-sub">
            Digital development, immersive design, and intelligent technology that move businesses
            forward.
          </p>
          <div className="cx-arrival-ctas">
            <a href="#work" className="cx-btn cx-btn--solid">
              Explore our work
              <ArrowDown aria-hidden="true" className="size-4" />
            </a>
            <a href="#start" className="cx-btn cx-btn--ghost">
              Start a project
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        {debug ? <p className="sr-only">3D status: {glState}</p> : null}
        <a href="#capabilities" className="cx-arrival-cue">
          <span className="cx-arrival-cue-line" aria-hidden="true" />
          Scroll to enter
        </a>
      </div>
    </section>
  );
}
