import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";

let registered = false;

/** Registers ScrollTrigger once, on the client only. */
export function ensureGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export { gsap, ScrollTrigger };

/**
 * True when the visitor asked for less motion (OS setting or the site's
 * "Pause motion" control). Starts false so server and first client render match.
 */
export function useCxReducedMotion() {
  return useClientReducedMotion();
}

/** Matches a media query after mount (false during SSR and the first render). */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/**
 * Adds `is-in` to every `[data-cx-reveal]` inside `root` once it scrolls into
 * view. CSS owns the actual animation, so content is fully visible without JS
 * (the hidden state only applies under `.cx[data-js]`).
 */
export function useRevealOnView(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const targets = el.querySelectorAll<HTMLElement>("[data-cx-reveal]");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [root]);
}
