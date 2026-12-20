import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { KineticHeading } from "@/components/cinematic/KineticHeading";
import { SERVICES, PROCESS_STEPS } from "@/lib/site-content";

const TITLE = "Design Services — Brand, UI/UX & No-Code Build | The Roy Effect";
const DESCRIPTION =
  "Brand identity, web design and UI/UX, no-code builds and monthly design retainers from Rory Ulloa, a Houston-based independent creative director.";

const SERVICE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Design services",
  itemListElement: SERVICES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: s.name,
      description: s.summary,
      serviceType: s.name,
      url: `https://theroyeffect.com/services#${s.slug}`,
      provider: { "@id": "https://theroyeffect.com/#business" },
      areaServed: { "@type": "Country", name: "United States" },
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: s.from.replace(/[^0-9]/g, ""),
        url: "https://theroyeffect.com/pricing",
      },
    },
  })),
};

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://theroyeffect.com/services" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(SERVICE_SCHEMA) }],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-[var(--ground)] px-5 pb-20 pt-28 md:px-10 md:pb-24 md:pt-36">
      <div className="mx-auto max-w-5xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">SERVICES</span>
        <KineticHeading
          text="Design & build services"
          triggerOnMount
          className="mt-3 font-display text-4xl uppercase leading-[0.95] text-[var(--ink)] md:text-6xl"
        />
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
          I&apos;m Rory Ulloa — a freelance UI/UX designer and no-code developer based near Houston,
          Texas, working remotely with founders and small teams across the US. My work sits between
          brand and build: identity systems, high-contrast interface design, and shipped,
          production-ready websites. The thing you approve is the thing that goes live.
        </p>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {SERVICES.map((s) => (
            <article
              key={s.slug}
              id={s.slug}
              className="border border-[var(--line)] bg-[var(--ground-raised)] p-6 transition-colors hover:border-[var(--gold)]/60"
            >
              <h2 className="font-display text-2xl uppercase tracking-wide text-[var(--ink)]">{s.name}</h2>
              <p className="mt-2 font-mono text-xs font-bold tracking-widest text-[var(--gold)]">
                FROM {s.from}
              </p>
              <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--ink-muted)]">{s.summary}</p>
              <ul className="mt-5 space-y-2.5">
                {s.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5 font-sans text-sm text-[var(--ink)]">
                    <Check className="mt-1 size-3.5 shrink-0 text-[var(--furnace)]" />
                    {d}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <section className="mt-20 border-t border-[var(--line)] pt-14">
          <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)]">PROCESS</span>
          <h2 className="mt-3 font-display text-3xl uppercase leading-none text-[var(--ink)] md:text-4xl">
            How I work
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-2">
            {PROCESS_STEPS.map((item) => (
              <li key={item.step} className="border-l border-[var(--gold)]/40 pl-4">
                <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
                  {item.step}
                </span>
                <h3 className="mt-1 font-display text-xl uppercase tracking-wide text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-[var(--ink-muted)]">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-16 flex flex-wrap gap-3">
          <Link
            to="/pricing"
            className="inline-flex min-h-11 items-center gap-2 bg-[var(--furnace)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ground)] transition-colors hover:bg-[var(--ink)]"
          >
            SEE PRICING <ArrowUpRight className="size-4" />
          </Link>
          <Link
            to="/brief"
            className="inline-flex min-h-11 items-center border border-[var(--gold)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--ground)]"
          >
            START A PROJECT
          </Link>
        </div>
      </div>
    </main>
  );
}
