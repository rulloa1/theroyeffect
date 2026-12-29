import { useEffect, useRef } from "react";
import { ensureGsap, gsap, useCxReducedMotion } from "./useCxMotion";

const STEPS = [
  {
    n: "01",
    title: "Discover",
    body: "A short brief and a call: who it's for, what it has to do, and what's in the way today. You get a fixed scope, a price and a start date in writing before work begins.",
  },
  {
    n: "02",
    title: "Design",
    body: "One locked visual direction, then full screens from phone to desktop with real content, not placeholder text. Revision rounds are set up front.",
  },
  {
    n: "03",
    title: "Develop",
    body: "The approved design is built as a fast, responsive site, with forms, payments, booking, analytics and any AI or automation wired in and tested.",
  },
  {
    n: "04",
    title: "Launch",
    body: "Go live, hand over access with a short walkthrough, and two weeks of support after launch. Teams that keep shipping move onto a monthly retainer.",
  },
] as const;

/**
 * Scene 5 — The Build Process. A single red line draws down the page as the
 * visitor scrolls; each station ignites when the line reaches it, and the
 * giant counter on the left follows along.
 */
export function ProcessScene() {
  const rootRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const reduced = useCxReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const steps = Array.from(root.querySelectorAll<HTMLElement>(".cx-step"));
    if (reduced) {
      steps.forEach((s) => s.classList.add("is-lit"));
      root.style.setProperty("--cx-line", "1");
      return;
    }
    ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        root,
        { "--cx-line": 0 },
        {
          "--cx-line": 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".cx-steps",
            start: "top 70%",
            end: "bottom 60%",
            scrub: 0.4,
          },
        },
      );
      const show = (step: HTMLElement) => {
        if (counterRef.current) counterRef.current.textContent = step.dataset["n"] ?? "";
      };
      steps.forEach((step, i) => {
        gsap.timeline({
          scrollTrigger: {
            trigger: step,
            start: "top 62%",
            onEnter: () => {
              step.classList.add("is-lit");
              show(step);
            },
            onLeaveBack: () => {
              step.classList.remove("is-lit");
              const prev = steps[i - 1];
              if (prev) show(prev);
            },
          },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      steps.forEach((s) => s.classList.remove("is-lit"));
    };
  }, [reduced]);

  return (
    <section ref={rootRef} id="process" className="cx-process" aria-labelledby="cx-process-title">
      <div className="cx-process-grid">
        <div className="cx-process-aside">
          <p className="cx-kicker">
            <span className="cx-red">05</span> The build process
          </p>
          <h2 id="cx-process-title" className="cx-display cx-process-title">
            From first call
            <br />
            to <span className="cx-red">live.</span>
          </h2>
          <span ref={counterRef} className="cx-process-counter" aria-hidden="true">
            01
          </span>
        </div>

        <div className="cx-steps">
          <span className="cx-steps-rail" aria-hidden="true">
            <span className="cx-steps-fill" />
          </span>
          <ol className="cx-steps-list">
            {STEPS.map((step) => (
              <li key={step.n} className="cx-step" data-n={step.n}>
                <span className="cx-step-node" aria-hidden="true" />
                <span className="cx-step-n">{step.n}</span>
                <h3 className="cx-step-title">{step.title}</h3>
                <p className="cx-step-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
