import { useEffect, useRef, type ReactNode } from "react";
import {
  AiVisual,
  AutomationVisual,
  ImmersiveVisual,
  ProductionVisual,
  WebVisual,
} from "./visuals/CapabilityVisuals";
import { ensureGsap, gsap, useCxReducedMotion, useMediaQuery } from "./useCxMotion";

interface Capability {
  id: string;
  title: string;
  line: string;
  points: string[];
  visual: ReactNode;
}

const CAPABILITIES: Capability[] = [
  {
    id: "web",
    title: "Web Development",
    line: "Fast, custom websites and web apps on a modern React stack, built to turn visitors into booked calls.",
    points: ["Marketing sites", "Web apps and portals", "Booking, forms and payments"],
    visual: <WebVisual />,
  },
  {
    id: "immersive",
    title: "Immersive 3D Experiences",
    line: "Scroll-driven stories, 3D scenes and motion that make people stop and look, tuned to stay smooth on a phone.",
    points: ["Three.js and WebGL", "Scroll storytelling", "Interactive product views"],
    visual: <ImmersiveVisual />,
  },
  {
    id: "production",
    title: "Creative Production",
    line: "Brand visuals, promo video and motion graphics made for the site they live on, not bolted on afterwards.",
    points: ["Promo and launch video", "Motion graphics", "Brand and campaign visuals"],
    visual: <ProductionVisual />,
  },
  {
    id: "ai",
    title: "AI-Powered Solutions",
    line: "Assistants, voice agents and copilots that answer questions and do real work with your own business information.",
    points: ["Website and voice agents", "Staff copilots", "Content and lead research"],
    visual: <AiVisual />,
  },
  {
    id: "automation",
    title: "Business Automation",
    line: "The follow-up, routing and admin that happen on their own, so no lead or task waits on someone remembering.",
    points: ["Lead follow-up", "CRM and calendar sync", "n8n and custom workflows"],
    visual: <AutomationVisual />,
  },
];

/**
 * Scene 2 — The Digital World. On desktop the scene pins and each capability
 * wipes in over the last as the visitor scrolls; on smaller screens the five
 * chapters stack and animate as they enter view.
 */
export function CapabilitiesScene() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCxReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLElement>(".cx-cap"));
    const ticks = Array.from(root.querySelectorAll<HTMLElement>(".cx-world-tick"));
    const setActive = (index: number) => {
      panels.forEach((p, i) => p.classList.toggle("is-active", i === index));
      ticks.forEach((t, i) => t.classList.toggle("is-active", i <= index));
      root.style.setProperty("--cx-world-hue", String(index));
    };

    if (!isDesktop || reduced) {
      // Stacked layout: each chapter animates while it is on screen.
      root.dataset["mode"] = "stack";
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) e.target.classList.toggle("is-active", e.isIntersecting);
        },
        { threshold: 0.35 },
      );
      panels.forEach((p) => io.observe(p));
      return () => {
        io.disconnect();
        delete root.dataset["mode"];
      };
    }

    root.dataset["mode"] = "pin";
    ensureGsap();
    setActive(0);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".cx-world-stage",
          start: "top top",
          end: () => `+=${window.innerHeight * (panels.length - 0.2)}`,
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => {
            const idx = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
            setActive(idx);
            root.style.setProperty("--cx-world-progress", self.progress.toFixed(3));
          },
        },
      });
      panels.forEach((panel, i) => {
        if (i === 0) return;
        const prev = panels[i - 1];
        tl.fromTo(
          panel,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1 },
          i - 1 + 0.35,
        )
          .fromTo(
            panel.querySelector(".cx-cap-copy"),
            { yPercent: 18, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.6 },
            i - 1 + 0.6,
          )
          .to(
            prev?.querySelector(".cx-cap-inner") ?? [],
            { scale: 0.92, opacity: 0.25, duration: 1 },
            i - 1 + 0.35,
          );
      });
      tl.to({}, { duration: 0.4 });
    }, root);
    return () => {
      ctx.revert();
      panels.forEach((p) => p.classList.remove("is-active"));
      delete root.dataset["mode"];
    };
  }, [isDesktop, reduced]);

  return (
    <section ref={rootRef} id="capabilities" className="cx-world" aria-labelledby="cx-world-title">
      <div className="cx-world-intro">
        <p className="cx-kicker">
          <span className="cx-red">02</span> The digital world
        </p>
        <h2 id="cx-world-title" className="cx-display cx-world-title">
          One studio.
          <br />
          <span className="cx-outline">Five ways</span> to move a business.
        </h2>
      </div>

      <div className="cx-world-stage">
        <ol className="cx-world-rail" aria-hidden="true">
          {CAPABILITIES.map((c, i) => (
            <li key={c.id} className="cx-world-tick">
              <span>{String(i + 1).padStart(2, "0")}</span>
              {c.title}
            </li>
          ))}
        </ol>
        <div className="cx-world-panels">
          {CAPABILITIES.map((c, i) => (
            <article
              key={c.id}
              className={`cx-cap cx-cap--${c.id}`}
              aria-labelledby={`cx-cap-${c.id}`}
            >
              <div className="cx-cap-inner">
                <div className="cx-cap-copy">
                  <span className="cx-cap-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 id={`cx-cap-${c.id}`} className="cx-cap-title">
                    {c.title}
                  </h3>
                  <p className="cx-cap-line">{c.line}</p>
                  <ul className="cx-cap-points">
                    {c.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="cx-cap-visual">{c.visual}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
