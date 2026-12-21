import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { useMotionPaused } from "@/lib/motion-preference";

interface KineticHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  locale?: string;
  /** True for above-the-fold hero headings; false uses ScrollTrigger. */
  triggerOnMount?: boolean;
}

function segmentWords(text: string, locale: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return text.split(/(\s+)/);
}

/**
 * Masked word-by-word kinetic heading using Intl.Segmenter for natural wrapping
 * and compositor-friendly transform/opacity motion. Renders at rest when
 * reduced motion or Pause motion is active.
 */
export function KineticHeading({
  text,
  as: Tag = "h1",
  className = "",
  locale = "en",
  triggerOnMount = false,
}: KineticHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const reduced = useClientReducedMotion();
  const paused = useMotionPaused();
  const segments = useMemo(() => segmentWords(text, locale), [text, locale]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const words = root.querySelectorAll<HTMLElement>("[data-kinetic-word]");
    if (!words.length) return;

    if (reduced || paused) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const anim: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration: 0.72,
        ease: "power3.out",
        stagger: 0.04,
      };

      if (!triggerOnMount) {
        anim.scrollTrigger = {
          trigger: root,
          start: "top 88%",
          once: true,
        };
      }

      gsap.fromTo(words, { yPercent: 105, opacity: 0 }, anim);
    }, rootRef);

    return () => ctx.revert();
  }, [text, locale, paused, reduced, triggerOnMount]);

  return (
    <Tag ref={rootRef} aria-label={text} className={className}>
      {segments.map((segment, index) => {
        if (/^\s+$/.test(segment)) {
          return (
            <span key={index} aria-hidden="true">
              {segment}
            </span>
          );
        }
        return (
          <span
            key={index}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom"
          >
            <span data-kinetic-word className="inline-block will-change-transform">
              {segment}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
