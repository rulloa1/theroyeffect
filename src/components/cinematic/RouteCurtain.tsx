import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { useMotionPaused } from "@/lib/motion-preference";

/**
 * Non-blocking editorial entrance curtain on public route changes.
 * Animates clip-path + opacity only, never blocks pointer events or focus,
 * and is skipped when reduced motion or Pause motion is active.
 */
export function RouteCurtain({ pathname }: { pathname: string }) {
  const curtainRef = useRef<HTMLDivElement>(null);
  const lastPathRef = useRef<string>(pathname);
  const reduced = useClientReducedMotion();
  const paused = useMotionPaused();

  useEffect(() => {
    const el = curtainRef.current;
    if (!el) return;
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;

    if (reduced || paused) {
      gsap.set(el, { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.9, clipPath: "inset(0% 0% 0% 0%)" },
        {
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.48,
          ease: "power3.out",
          clearProps: "clipPath",
        },
      );
    }, curtainRef);

    return () => ctx.revert();
  }, [pathname, paused, reduced]);

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 bg-[var(--ground)] opacity-0"
    />
  );
}
