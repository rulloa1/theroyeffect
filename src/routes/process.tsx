import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { KineticHeading } from "@/components/cinematic/KineticHeading";
import { PROCESS_STEPS } from "@/lib/site-content";

const TITLE = "Design Process — The Roy Effect";
const DESCRIPTION =
  "Rory Ulloa's five-step brand, UI/UX and website process: brief, direction, design, build and post-launch support.";
export const Route = createFileRoute("/process")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://theroyeffect.com/process" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://theroyeffect.com/process" }],
  }),
  component: ProcessPage,
});
function ProcessPage() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="min-h-screen bg-[var(--ground)] px-5 pb-20 pt-28 md:px-10 md:pb-24 md:pt-36"
    >
      <div className="mx-auto max-w-5xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
          PROCESS
        </span>
        <KineticHeading
          text="From brief to launch"
          triggerOnMount
          className="mt-3 font-display text-5xl uppercase leading-[0.95] text-[var(--ink)] md:text-7xl"
        />
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
          A straightforward, milestone-driven build process with zero handoff surprises.
        </p>
        <ol className="mt-12 grid gap-4 md:grid-cols-2">
          {PROCESS_STEPS.map((item) => (
            <li
              key={item.step}
              className="border border-[var(--line)] bg-[var(--ground-raised)] p-6"
            >
              <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
                {item.step}
              </span>
              <h2 className="mt-2 font-display text-2xl uppercase text-[var(--ink)]">
                {item.title}
              </h2>
              <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.body}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            to="/book"
            className="inline-flex min-h-11 items-center gap-2 bg-[var(--furnace)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ground)] transition-colors hover:bg-[var(--ink)]"
          >
            BOOK A CALL <ArrowUpRight className="size-4" />
          </Link>
          <Link
            to="/audit"
            className="inline-flex min-h-11 items-center border border-[var(--gold)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--ground)]"
          >
            GET YOUR FREE AUDIT
          </Link>
        </div>
      </div>
    </main>
  );
}
