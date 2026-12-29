import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useClientReducedMotion } from "@/components/cinematic/useClientReducedMotion";
import { shouldRunHeavyEffects } from "@/lib/effects-guard";
import { CineFooter } from "./CineFooter";
import { CineNav } from "./CineNav";
import { CAPABILITIES, DISCIPLINES, PROJECTS, STAGES } from "./copy";
import { cueAt, measure } from "./director";
import { InquiryForm } from "./InquiryForm";
import { ProjectScreen } from "./ProjectScreen";
import type { FormName } from "./shapes";
import type { World } from "./world";

/** The still that stands in for the 3D scene when it cannot or should not run. */
function Still({ form, eager = false }: { form: FormName; eager?: boolean }) {
  return (
    <img
      className="cine-still"
      src={`/media/cine/${form}.webp`}
      alt=""
      width={1200}
      height={1000}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/**
 * The homepage. One 3D sculpture sits behind every scene and rebuilds itself as
 * the visitor scrolls. Without WebGL, with reduced motion or with motion paused,
 * the same scenes are laid out as an ordinary page with stills.
 */
export function CinematicHome() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useClientReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const page = root.current;
    const surface = canvas.current;
    if (!page || !surface || reduced || !shouldRunHeavyEffects()) return;

    let world: World | null = null;
    let frame = 0;
    let stopped = false;
    let cleanup = () => {};

    const start = async () => {
      const { createWorld } = await import("./world");
      if (stopped) return;
      const small = window.innerWidth < 768;
      try {
        world = createWorld(surface, small);
      } catch (error) {
        console.warn("3D scene unavailable, using stills.", error);
        return;
      }
      setLive(true);

      let marks = measure(page);
      let position = window.scrollY;
      let last = performance.now();
      let key = "";
      let tone = "";
      const opened = performance.now();

      const remeasure = () => {
        world?.resize();
        marks = measure(page);
      };
      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        const delta = Math.min(0.25, (now - last) / 1000);
        last = now;
        // The camera has weight: it settles a moment after the scroll does.
        position += (window.scrollY - position) * (1 - Math.exp(-9 * delta));
        const cue = cueAt(marks, position + window.innerHeight / 2);
        if (!cue || !world) return;
        // Opening titles: the blocks gather into the R.
        const gather = 1 - Math.pow(1 - Math.min(1, (now - opened) / 2400), 3);
        if (gather < 1 && cue.from === "monogram" && cue.mix === 0 && cue.key === "arrival")
          Object.assign(cue, { from: "voice", to: "monogram", mix: gather });
        world.render(cue, now / 1000, delta);
        if (cue.tone !== tone) {
          tone = cue.tone;
          page.dataset["tone"] = tone;
        }
        if (cue.key !== key) {
          key = cue.key;
          for (const el of page.querySelectorAll<HTMLElement>("[data-panel]"))
            el.dataset["active"] = String(el.dataset["panel"] === key);
        }
        page.style.setProperty("--local", cue.local.toFixed(4));
      };
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        world?.point(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
        );
      };
      const onVisibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      };
      const onLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(frame);
        setLive(false);
      };
      const watcher = new ResizeObserver(remeasure);
      watcher.observe(page);
      window.addEventListener("resize", remeasure);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      surface.addEventListener("webglcontextlost", onLost);
      frame = requestAnimationFrame(draw);

      cleanup = () => {
        watcher.disconnect();
        window.removeEventListener("resize", remeasure);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        surface.removeEventListener("webglcontextlost", onLost);
      };
    };
    void start();

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      cleanup();
      world?.dispose();
      delete page.dataset["tone"];
      setLive(false);
    };
  }, [reduced]);

  /** Tabbing to a link in a scene that is not on stage scrolls to that scene. */
  const bringOnStage = (id: string) => () => {
    if (!live) return;
    const step = root.current?.querySelector<HTMLElement>(`[data-key="${id}"][data-form]`);
    const panel = root.current?.querySelector<HTMLElement>(`article[data-panel="${id}"]`);
    if (!step || panel?.dataset["active"] === "true") return;
    const box = step.getBoundingClientRect();
    window.scrollTo({ top: box.top + window.scrollY + (box.height - window.innerHeight) / 2 });
  };

  return (
    <div className="cine-shell">
      <main id="main" ref={root} tabIndex={-1} className="cine" data-live={live ? "true" : "false"}>
        {/* A new canvas per mode: a disposed WebGL canvas cannot be reused. */}
        <div className="cine-world" aria-hidden="true">
          <canvas key={String(reduced)} ref={canvas} />
        </div>
        <CineNav />

        <section
          className="cine-arrival tone-dark"
          data-form="monogram"
          data-tone="dark"
          data-key="arrival"
        >
          <Still form="monogram" eager />
          <h1 className="cine-headline">
            <span className="cine-headline-quiet">
              <span>We don&apos;t just</span> <span>build websites.</span>
            </span>{" "}
            <span className="cine-headline-loud">
              <span>We create</span> <span>experiences.</span>
            </span>
          </h1>
          <div className="cine-arrival-foot">
            <p>
              Digital development, immersive design, and intelligent technology that move businesses
              forward.
            </p>
            <div className="cine-actions">
              <a href="#work" className="cine-button cine-button-solid">
                Explore our work
              </a>
              <Link to="/brief" className="cine-button">
                Start a project
              </Link>
            </div>
          </div>
          <a href="#capabilities" className="cine-scroll-cue">
            <span>Scroll</span>
          </a>
        </section>

        <section id="capabilities" className="cine-world-section" aria-label="What we do">
          <div className="cine-stage">
            {CAPABILITIES.map((item) => (
              <article
                key={item.id}
                className={`cine-panel tone-${item.tone}`}
                data-panel={item.id}
                data-active="false"
                onFocus={bringOnStage(item.id)}
              >
                <Still form={item.form} />
                <div className="cine-panel-text">
                  <h2 className="cine-title">
                    {item.title.map((line) => (
                      <span key={line}>{line} </span>
                    ))}
                  </h2>
                  <p>{item.body}</p>
                  <ul>
                    {item.makes.map((thing) => (
                      <li key={thing}>{thing}</li>
                    ))}
                  </ul>
                  <Link to={item.link.to} className="cine-text-link">
                    {item.link.label}
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="cine-steps" aria-hidden="true">
            {CAPABILITIES.map((item) => (
              <div key={item.id} data-form={item.form} data-tone={item.tone} data-key={item.id} />
            ))}
          </div>
        </section>

        <section
          id="work"
          className="cine-work tone-dark"
          data-form="skyline"
          data-tone="dark"
          data-key="work"
          aria-labelledby="work-title"
        >
          <div className="cine-work-intro">
            <h2 id="work-title" className="cine-title cine-title-open">
              <span>Selected </span>
              <span>work</span>
            </h2>
            <p>Three real products, shown as they are.</p>
          </div>
          {PROJECTS.map((project) => (
            <ProjectScreen key={project.id} project={project} live={live} />
          ))}
          <p className="cine-work-more">
            <Link to="/work" className="cine-text-link">
              See all work
            </Link>
          </p>
        </section>

        <section
          className="cine-philosophy tone-light"
          data-form="braid"
          data-tone="light"
          data-key="philosophy"
          aria-labelledby="philosophy-title"
        >
          <div className="cine-philosophy-hold">
            <Still form="braid" />
            <h2 id="philosophy-title" className="cine-headline cine-headline-wide">
              <span className="cine-headline-quiet">
                <span>Ideas deserve</span>
              </span>{" "}
              <span className="cine-headline-loud">
                <span>better</span> <span>execution.</span>
              </span>
            </h2>
            <div className="cine-philosophy-text">
              <p>
                Most ideas are not beaten by a better idea. They get thinner every time they change
                hands, from the pitch to the mockup to the build. So we don&apos;t hand them over.
                The same studio draws the scene, shoots it, codes it and wires what happens next.
              </p>
              <dl>
                {DISCIPLINES.map((d) => (
                  <div key={d.name}>
                    <dt>{d.name}</dt> <dd>{d.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="process" className="cine-world-section" aria-label="How a project is built">
          <div className="cine-stage">
            <div className="cine-progress" aria-hidden="true">
              {STAGES.map((stage) => (
                <span key={stage.id} data-panel={stage.id} data-active="false" />
              ))}
            </div>
            {STAGES.map((stage) => (
              <article
                key={stage.id}
                className={`cine-panel cine-panel-stage tone-${stage.tone}`}
                data-panel={stage.id}
                data-active="false"
              >
                <Still form={stage.form} />
                <div className="cine-panel-text">
                  <h2 className="cine-title">
                    <span className="cine-number">{stage.number} </span>
                    <span>{stage.name}</span>
                  </h2>
                  <p>{stage.body}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="cine-steps" aria-hidden="true">
            {STAGES.map((stage) => (
              <div
                key={stage.id}
                data-form={stage.form}
                data-tone={stage.tone}
                data-key={stage.id}
              />
            ))}
          </div>
        </section>

        <section
          id="contact"
          className="cine-impact tone-dark"
          data-form="monogram"
          data-tone="dark"
          data-key="impact"
          aria-labelledby="impact-title"
        >
          <h2 id="impact-title" className="cine-headline cine-headline-wide">
            <span className="cine-headline-quiet">
              <span>Let&apos;s build something</span>
            </span>{" "}
            <span className="cine-headline-loud">
              <span>that gets</span> <span>noticed.</span>
            </span>
          </h2>
          <InquiryForm />
        </section>
      </main>
      <CineFooter />
    </div>
  );
}
