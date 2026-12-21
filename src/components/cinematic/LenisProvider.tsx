import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { useMotionPaused } from "@/lib/motion-preference";

type ScrollTarget = string | number | HTMLElement;

interface LenisContextValue {
  scrollTo: (target: ScrollTarget, options?: { offset?: number; immediate?: boolean }) => void;
}

const LenisContext = createContext<LenisContextValue>({
  scrollTo: () => {},
});

let globalActiveLenisController: Lenis | null = null;

function resolveNativeElement(target: string): HTMLElement | null {
  try {
    const el = document.querySelector<HTMLElement>(target);
    if (el) return el;
  } catch {
    // Fall back to ID lookup when selector syntax is invalid (e.g. "#123").
  }
  const id = target.startsWith("#") ? target.slice(1) : target;
  return id ? document.getElementById(id) : null;
}

function InnerLenisProvider({
  enabled,
  pathname,
  children,
}: {
  enabled: boolean;
  pathname: string;
  children: ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const reduced = useClientReducedMotion();
  const paused = useMotionPaused();
  const active = enabled && !reduced && !paused;

  useEffect(() => {
    if (!active) {
      if (globalActiveLenisController) {
        globalActiveLenisController.destroy();
        globalActiveLenisController = null;
      }
      lenisRef.current = null;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    if (globalActiveLenisController) {
      globalActiveLenisController.destroy();
      globalActiveLenisController = null;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    globalActiveLenisController = lenis;
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      if (globalActiveLenisController === lenis) {
        globalActiveLenisController = null;
      }
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
    };
  }, [active]);

  // Keep ScrollTrigger measurements in sync after route changes.
  useEffect(() => {
    if (!active) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [active, pathname]);

  const scrollTo = useCallback(
    (target: ScrollTarget, options?: { offset?: number; immediate?: boolean }) => {
      const lenis = lenisRef.current;
      if (lenis && active && !options?.immediate) {
        lenis.scrollTo(target, { offset: options?.offset ?? 0 });
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "auto" });
        return;
      }
      const el = typeof target === "string" ? resolveNativeElement(target) : target;
      el?.scrollIntoView({ behavior: "auto", block: "start" });
    },
    [active],
  );

  return <LenisContext.Provider value={{ scrollTo }}>{children}</LenisContext.Provider>;
}

export function LenisProvider({
  enabled,
  pathname,
  children,
}: {
  enabled: boolean;
  pathname: string;
  children: ReactNode;
}) {
  return (
    <InnerLenisProvider enabled={enabled} pathname={pathname}>
      {children}
    </InnerLenisProvider>
  );
}

export function useLenisScroll() {
  return useContext(LenisContext);
}
