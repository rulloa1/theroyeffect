import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Tilt3D } from "@/components/Tilt3D";
import { REAL_PROJECTS, type RealProject } from "@/lib/real-work";

/** The project's screenshot in a thin browser frame, or a typographic card when none is public. */
function ProjectShot({ project }: { project: RealProject }) {
  return (
    <div className="overflow-hidden border border-white/10 bg-[#0a0a0a]">
      <div
        className="flex h-6 items-center gap-1.5 border-b border-white/10 px-3"
        aria-hidden="true"
      >
        <span className="size-1.5 rounded-full bg-white/25" />
        <span className="size-1.5 rounded-full bg-white/25" />
        <span className="size-1.5 rounded-full bg-white/25" />
      </div>
      <div className="relative aspect-[16/10] overflow-hidden">
        {project.image ? (
          <img
            src={project.image.src}
            alt={project.image.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col justify-end gap-2 bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,51,51,0.18),transparent_60%),linear-gradient(145deg,#141414,#060606)] p-6"
          >
            <span className="font-display text-3xl uppercase leading-[0.95] text-white md:text-4xl">
              {project.name}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFBA73]">
              {project.label}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Homepage: Rory's real, shipped projects. Each card opens its panel on /work. */
export function SelectedWork() {
  return (
    <section id="work" className="home-section" aria-labelledby="work-title">
      <div className="home-wrap">
        <ScrollReveal className="home-section-head">
          <div>
            <p className="home-eyebrow">
              03 <b>/ Selected work</b>
            </p>
            <h2 id="work-title" className="home-display home-section-title mt-5">
              Real builds.{" "}
              <br />
              Real businesses.
            </h2>
          </div>
          <div>
            <p className="home-section-lede">
              Sites, platforms and AI systems I&apos;ve designed and shipped, from the first
              sketch to the live product.
            </p>
            <Link
              to="/work"
              className="home-link mt-6 inline-flex font-mono text-xs uppercase tracking-[0.2em] text-white/80"
            >
              <span className="inline-flex items-center gap-2">
                See all work <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </ScrollReveal>
        <ScrollReveal>
          <div className="grid gap-4 md:grid-cols-2">
            {REAL_PROJECTS.map((project) => (
              <Tilt3D key={project.slug} className="h-full">
                <Link
                  to="/work"
                  hash={project.slug}
                  className="group flex h-full flex-col border border-white/10 bg-white/[0.02] p-3 transition-colors duration-300 hover:border-[#DFBA73]/60"
                >
                  <div data-tilt-layer="">
                    <ProjectShot project={project} />
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#DFBA73]">
                      {project.index} · {project.label}
                    </p>
                    <h3 className="mt-2 font-display text-2xl uppercase leading-tight text-white">
                      {project.name}
                    </h3>
                    <p className="mt-2 font-sans text-[15px] leading-relaxed text-white/75">
                      {project.story}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors group-hover:text-[#DFBA73]">
                      See the project <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Tilt3D>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
