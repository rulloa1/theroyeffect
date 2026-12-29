import { useEffect, useRef } from "react";
import {
  ensureGsap,
  gsap,
  useCxReducedMotion,
  useMediaQuery,
  useRevealOnView,
} from "./useCxMotion";

const HEADLINE = "Ideas deserve better execution.";

const DISCIPLINES = [
  { id: "design", label: "Design" },
  { id: "dev", label: "Development" },
  { id: "prod", label: "Production" },
  { id: "ai", label: "AI" },
] as const;

/**
 * Scene 4 — The Philosophy. The headline lights word by word, and four
 * discipline rings drift in from the corners until they overlap in one red core.
 */
export function PhilosophyScene() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCxReducedMotion();
  const isPhone = useMediaQuery("(max-width: 767px)");
  useRevealOnView(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    ensureGsap();
    const spread = isPhone ? 70 : 130;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cx-philo-word",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: ".cx-philo-title",
            start: "top 85%",
            end: "top 35%",
            scrub: 0.5,
          },
        },
      );
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".cx-philo-venn",
          start: "top 85%",
          end: "center 45%",
          scrub: 0.6,
        },
      });
      const from = [
        { x: -spread, y: -spread },
        { x: spread, y: -spread },
        { x: -spread, y: spread },
        { x: spread, y: spread },
      ];
      DISCIPLINES.forEach((d, i) => {
        tl.fromTo(
          `.cx-venn-ring--${d.id}`,
          { ...from[i], opacity: 0.35 },
          { x: 0, y: 0, opacity: 1, duration: 1 },
          0,
        );
      });
      tl.fromTo(
        ".cx-venn-core",
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4 },
        0.7,
      );
    }, root);
    return () => ctx.revert();
  }, [reduced, isPhone]);

  return (
    <section ref={rootRef} id="philosophy" className="cx-philo" aria-labelledby="cx-philo-title">
      <div className="cx-philo-grid">
        <div className="cx-philo-copy">
          <p className="cx-kicker">
            <span className="cx-red">04</span> The philosophy
          </p>
          <h2 id="cx-philo-title" className="cx-display cx-philo-title">
            {HEADLINE.split(" ").map((word, i) => (
              <span
                key={`${word}-${i}`}
                className={word.startsWith("execution") ? "cx-philo-word cx-red" : "cx-philo-word"}
              >
                {word}{" "}
              </span>
            ))}
          </h2>
          <div className="cx-philo-body" data-cx-reveal>
            <p>
              Most projects get split four ways. A designer hands off to a developer, the video is
              shot from a different brief, and the AI and automation get bolted on at the end. Every
              handoff loses something.
            </p>
            <p>
              Here, design, development, production and AI are planned together from the first call.
              The look, the build, the visuals and the systems behind them come from one brief, so
              what you approve is what ships, and it works as one thing.
            </p>
          </div>
        </div>

        <div className="cx-philo-venn" aria-hidden="true">
          {DISCIPLINES.map((d) => (
            <span key={d.id} className={`cx-venn-ring cx-venn-ring--${d.id}`}>
              <span className="cx-venn-label">{d.label}</span>
            </span>
          ))}
          <span className="cx-venn-core">
            <span>The</span>
            <b>Effect</b>
          </span>
        </div>
      </div>
    </section>
  );
}
