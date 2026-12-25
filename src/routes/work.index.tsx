import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ArrowUpRight } from "lucide-react";
import { MEDIA } from "@/assets/media";
import { SITE_URL } from "@/lib/site";
import { REAL_PROJECTS } from "@/lib/real-work";
import { STUDIES_NOTE } from "@/lib/showcase-work";
import { WorkGrid } from "@/components/WorkGrid";
import "@/components/work-page.css";

const TITLE = "Selected Work — The Roy Effect";
const DESCRIPTION =
  "Sites, platforms and AI systems I've designed and shipped for businesses in Houston and beyond, from the first sketch to the live product.";
const OG_IMAGE = `${SITE_URL}${MEDIA.ogPreview}`;

const LAB = [
  {
    title: "Live voice agents",
    body: "Real-time talking AI agents for client conference rooms, including custom cloned voices.",
  },
  {
    title: "Referral Hub & partner dashboard",
    body: "A shared hub and tailored dashboard for a sales team tracking customers and appointments.",
  },
  {
    title: "Self-improving agent workflows",
    body: "Agents built with Claude Code, Codex and n8n that refine their own processes.",
  },
  {
    title: "YouTube automation",
    body: "A faceless channel pipeline that writes, produces and posts Shorts on autopilot.",
  },
];

export const Route = createFileRoute("/work/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/work` },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/work` }],
  }),
  component: WorkPage,
});

function WorkPage() {
  // Homepage cards link to /work#<slug>: open that project's panel on arrival.
  useEffect(() => {
    const slug = window.location.hash.slice(1);
    if (!slug) return;
    const target = document.getElementById(slug);
    if (target instanceof HTMLDetailsElement) {
      target.open = true;
      target.scrollIntoView({ block: "start" });
    }
  }, []);

  return (
    <main
      id="main"
      tabIndex={-1}
      className="real-work-page min-h-screen bg-[var(--ground)] px-5 pb-20 pt-28 text-[var(--ink)] md:px-10 md:pb-24 md:pt-36"
    >
      <div className="mx-auto max-w-7xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
          WORK
        </span>
        <h1 className="mt-3 max-w-5xl font-display text-[clamp(2.5rem,6vw,5.25rem)] uppercase leading-[0.95]">
          REAL BUILDS.{" "}
          <br />
          REAL BUSINESSES.
        </h1>
        <p className="mt-5 max-w-2xl font-mono text-base leading-[1.6] text-[var(--ink-muted)]">
          {DESCRIPTION}
        </p>
        <section className="mt-12" aria-label="Real case studies">
          {REAL_PROJECTS.map((project) => (
            <details key={project.slug} id={project.slug} className="real-work-project">
              <summary className="real-work-summary">
                <span className="real-work-name">
                  <span className="real-work-index">{project.index}</span>
                  <span className="font-display uppercase">{project.name}</span>
                </span>
                <span className="real-work-story">{project.story}</span>
                <span className="real-work-label">{project.label}</span>
                <Plus className="real-work-toggle size-5" aria-hidden="true" />
              </summary>
              <div className="real-work-panel">
                <div className="real-work-visual">
                  {project.image ? (
                    <img
                      src={project.image.src}
                      alt={project.image.alt}
                      width={1200}
                      height={675}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="real-work-placeholder" aria-hidden="true">
                      <span className="real-work-placeholder-name">{project.name}</span>
                      <span className="real-work-placeholder-label">{project.label}</span>
                    </div>
                  )}
                </div>
                <div className="real-work-facts">
                  <div>
                    <h3>The problem</h3>
                    <p>{project.problem}</p>
                  </div>
                  <div>
                    <h3>What I built</h3>
                    <p>{project.built}</p>
                  </div>
                  <div>
                    <h3>Stack</h3>
                    <p>{project.stack}</p>
                  </div>
                  <div>
                    <h3>Status</h3>
                    <p>{project.status}</p>
                  </div>
                  {project.link ? (
                    <a
                      href={project.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="real-work-public-link"
                    >
                      {project.link.label} <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </details>
          ))}
        </section>
        <section className="real-work-lab" aria-labelledby="lab-heading">
          <h2 id="lab-heading" className="font-display text-3xl leading-tight md:text-4xl">
            AI &amp; AUTOMATION LAB
          </h2>
          <div className="real-work-lab-grid">
            {LAB.map((item) => (
              <article key={item.title}>
                <h3 className="font-display text-xl">{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="real-work-concepts" aria-labelledby="concepts-heading">
          <h2 id="concepts-heading" className="font-display text-3xl leading-tight md:text-4xl">
            CONCEPT STUDIES
          </h2>
          <p className="mt-3 max-w-2xl font-mono text-sm leading-[1.6] text-[var(--ink-muted)]">
            {STUDIES_NOTE}
          </p>
          <div className="mt-8">
            <WorkGrid />
          </div>
        </section>
        <section className="real-work-stack" aria-label="Stack">
          <h2>STACK</h2>
          <p>
            React · Next.js · TypeScript · Tailwind · GSAP · Three.js · Supabase · Postgres · n8n ·
            Docker · Stripe · Twilio · Vercel · Cloudflare
          </p>
        </section>
        <div className="mt-10 flex flex-wrap gap-3" aria-label="Start a project">
          <Link
            to="/audit"
            className="inline-flex min-h-11 items-center bg-[var(--furnace)] px-5 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ground)] transition-colors hover:bg-[var(--ink)] motion-reduce:transition-none"
          >
            GET YOUR FREE AUDIT
          </Link>
          <Link
            to="/book"
            className="inline-flex min-h-11 items-center border border-[var(--ink-faint)] px-5 py-3 font-mono text-xs tracking-widest text-[var(--ink)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)] motion-reduce:transition-none"
          >
            BOOK A DISCOVERY CALL
          </Link>
        </div>
      </div>
    </main>
  );
}
