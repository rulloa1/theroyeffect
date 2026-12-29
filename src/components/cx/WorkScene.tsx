import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Lock } from "lucide-react";
import { REAL_PROJECTS, type RealProject } from "@/lib/real-work";
import { ensureGsap, gsap, useCxReducedMotion, useRevealOnView } from "./useCxMotion";

/** The three projects the homepage features, in this order. */
const FEATURED = ["power-genie", "roomsync-pro", "mc-design"] as const;

const featured: RealProject[] = FEATURED.map((slug) => {
  const project = REAL_PROJECTS.find((p) => p.slug === slug);
  if (!project) throw new Error(`Missing featured project: ${slug}`);
  return project;
});

/**
 * Scene 3 — Selected Work. Each project opens like a film frame: the image
 * unmasks and drifts as the visitor scrolls, the giant index slides past.
 */
export function WorkScene() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCxReducedMotion();
  useRevealOnView(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    ensureGsap();
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>(".cx-project").forEach((project) => {
        const frame = project.querySelector(".cx-project-frame");
        const img = project.querySelector(".cx-project-img");
        const index = project.querySelector(".cx-project-index");
        gsap.fromTo(
          frame,
          { clipPath: "inset(18% 14% 18% 14% round 18px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 6px)",
            ease: "none",
            scrollTrigger: { trigger: project, start: "top 92%", end: "top 30%", scrub: 0.6 },
          },
        );
        gsap.fromTo(
          img,
          { yPercent: -8, scale: 1.18 },
          {
            yPercent: 8,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: project,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.fromTo(
          index,
          { xPercent: 12 },
          {
            xPercent: -12,
            ease: "none",
            scrollTrigger: {
              trigger: project,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="work" className="cx-work" aria-labelledby="cx-work-title">
      <header className="cx-work-head">
        <p className="cx-kicker">
          <span className="cx-red">03</span> Selected work
        </p>
        <h2 id="cx-work-title" className="cx-display cx-work-title" data-cx-reveal>
          Real builds.
          <br />
          <span className="cx-outline">Running today.</span>
        </h2>
      </header>

      <div className="cx-work-list">
        {featured.map((project, i) => (
          <article
            key={project.slug}
            className={`cx-project ${i % 2 ? "cx-project--flip" : ""}`}
            aria-labelledby={`cx-project-${project.slug}`}
          >
            <span className="cx-project-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="cx-project-frame">
              {project.image ? (
                <img
                  className="cx-project-img"
                  src={project.image.src}
                  alt={project.image.alt}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={675}
                />
              ) : null}
              <span className="cx-project-sheen" aria-hidden="true" />
            </div>
            <div className="cx-project-copy" data-cx-reveal>
              <p className="cx-project-label">{project.label}</p>
              <h3 id={`cx-project-${project.slug}`} className="cx-project-name">
                {project.name}
              </h3>
              <p className="cx-project-story">{project.story}</p>
              <p className="cx-project-stack">{project.stack}</p>
              {project.link ? (
                <a
                  href={project.link.href}
                  target="_blank"
                  rel="noopener"
                  className="cx-project-link"
                >
                  {project.link.label}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <p className="cx-project-private">
                  <Lock aria-hidden="true" className="size-3.5" />
                  Private staff console, so there's no public link
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="cx-work-more">
        <Link to="/work" className="cx-btn cx-btn--ghost">
          See all the work
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
