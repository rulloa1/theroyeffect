import { useEffect, useRef, useState } from "react";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { shouldRunHeavyEffects } from "@/lib/effects-guard";

/**
 * The emblem on the closing card. The flat image is always there; where 3D can
 * run, it is swapped for a 3D one whose layers rise off the disc.
 */
export function EndcardEmblem() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useClientReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current;
    const surface = canvas.current;
    if (!el || !surface || reduced || !shouldRunHeavyEffects()) return;

    let stop = () => {};
    let left = false;
    const start = async () => {
      try {
        const { mountEmblem } = await import("./emblem3d");
        if (left) return;
        stop = mountEmblem(surface, () => setLive(false));
        setLive(true);
      } catch (error) {
        console.warn("3D emblem unavailable, using the image.", error);
      }
    };
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watcher.disconnect();
        void start();
      },
      { rootMargin: "600px" },
    );
    watcher.observe(el);

    return () => {
      left = true;
      watcher.disconnect();
      stop();
      setLive(false);
    };
  }, [reduced]);

  return (
    <div ref={box} className="cine-emblem3d" data-live={live ? "true" : "false"}>
      <img
        src="/brand/roy-effect-emblem.webp"
        alt="The Roy Effect emblem: a white and red R inside a red ring"
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
      />
      {/* A new canvas per mode: a disposed WebGL canvas cannot be reused. */}
      <canvas key={String(reduced)} ref={canvas} aria-hidden="true" />
    </div>
  );
}
