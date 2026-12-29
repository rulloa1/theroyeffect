import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "./copy";

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * One project on a cinema screen. The screen rises and flattens as it arrives,
 * scroll steps through the views, and moving the cursor across it scrubs them.
 */
export function ProjectScreen({ project, live }: { project: Project; live: boolean }) {
  const track = useRef<HTMLElement>(null);
  const [view, setView] = useState(0);
  const pointing = useRef(false);
  const total = project.views.length;

  useEffect(() => {
    const el = track.current;
    if (!el || !live) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const h = window.innerHeight;
      if (box.bottom < -h || box.top > h * 1.5) return;
      const arrive = clamp(1 - box.top / h);
      const held = clamp(-box.top / Math.max(1, box.height - h));
      el.style.setProperty("--arrive", (1 - Math.pow(1 - arrive, 2)).toFixed(4));
      if (!pointing.current) setView(Math.min(total - 1, Math.floor(held * total * 0.999)));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [live, total]);

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    pointing.current = true;
    const box = e.currentTarget.getBoundingClientRect();
    const x = clamp((e.clientX - box.left) / box.width);
    setView(Math.min(total - 1, Math.floor(x * total)));
  };

  const screen = (
    <div
      className="cine-screen"
      onPointerMove={scrub}
      onPointerLeave={() => {
        pointing.current = false;
      }}
    >
      {project.views.map((v, i) => (
        <img
          key={v.label}
          src={v.src}
          srcSet={v.small ? `${v.small} 800w, ${v.src} 1600w` : undefined}
          sizes="(max-width: 900px) 100vw, 66vw"
          width={1600}
          height={1000}
          alt={i === view ? `${project.title.join(" ")}: ${v.label}` : ""}
          aria-hidden={i !== view}
          loading="lazy"
          decoding="async"
          data-on={i === view}
          style={{ "--zoom": v.zoom ?? 1, transformOrigin: v.origin } as React.CSSProperties}
        />
      ))}
    </div>
  );

  return (
    <article ref={track} id={project.id} className="cine-project">
      <div className="cine-project-stage">
        <div className="cine-project-text">
          <p className="cine-kind">{project.kind}</p>
          <h3 className="cine-title">
            {project.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h3>
          <p>{project.body}</p>
          {project.link ? (
            <a
              href={project.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="cine-button cine-button-solid"
            >
              {project.link.label}
              <ArrowUpRight aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <p className="cine-privacy">{project.privacy}</p>
          )}
        </div>
        <div className="cine-project-visual">
          {screen}
          <div className="cine-views" role="group" aria-label={`${project.title.join(" ")} views`}>
            {project.views.map((v, i) => (
              <button
                key={v.label}
                type="button"
                aria-label={v.label}
                aria-pressed={i === view}
                onClick={() => setView(i)}
                onFocus={() => {
                  pointing.current = true;
                }}
                onBlur={() => {
                  pointing.current = false;
                }}
              />
            ))}
            <span aria-hidden="true">{project.views[view]?.label}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
