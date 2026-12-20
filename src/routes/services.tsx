import { lazy, Suspense, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { KineticHeading } from "@/components/cinematic/KineticHeading";
import { SERVICES, PROCESS_STEPS, type ServiceEntry } from "@/lib/site-content";

const Ecosystem3DScene = lazy(() => import("@/components/three/Ecosystem3DScene"));

const TITLE = "Services — Websites, AI Agents & Business Automation | The Roy Effect";
const DESCRIPTION =
  "Conversion websites, AI voice & chat agents, business automation, CRM follow-up, and brand systems built as one connected growth engine by The Roy Effect.";

const CATEGORIES = ["ALL", "WEB & BRAND", "AI & AUTOMATION", "GROWTH & RETAINER"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

const SERVICE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "The Roy Effect services",
  itemListElement: SERVICES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: s.name,
      description: s.summary,
      serviceType: s.category,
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
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visibleServices: ServiceEntry[] =
    category === "ALL" ? SERVICES : SERVICES.filter((s) => s.category === category);

  return (
    <main
      id="main"
      tabIndex={-1}
      className="min-h-screen bg-[var(--ground)] px-5 pb-20 pt-28 md:px-10 md:pb-24 md:pt-36"
    >
      <div className="mx-auto max-w-6xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
          SERVICES · THE ROY EFFECT
        </span>
        <KineticHeading
          text="Websites, AI & automation built as one system"
          triggerOnMount
          className="mt-3 max-w-4xl font-display text-4xl uppercase leading-[0.95] text-[var(--ink)] md:text-6xl"
        />
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
          Most businesses run on disconnected tools — a website here, an inbox there, follow-up in
          someone&apos;s head. We design, build, and wire together conversion websites, AI voice and
          chat agents, CRM pipelines, and workflow automation so every lead moves forward on its
          own.
        </p>

        <div
          role="group"
          aria-label="Filter services by category"
          className="mt-10 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`min-h-11 border px-4 font-mono text-xs font-bold tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
                  active
                    ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--ground)]"
                    : "border-[var(--line)] bg-[var(--ground-raised)] text-[var(--ink-muted)] hover:border-[var(--gold)]/60 hover:text-[var(--ink)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {visibleServices.map((s) => (
            <article
              key={s.slug}
              id={s.slug}
              className="flex flex-col justify-between border border-[var(--line)] bg-[var(--ground-raised)] p-6 transition-colors hover:border-[var(--gold)]/60 md:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-[var(--furnace)]">
                    {s.category}
                  </span>
                  <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)]">
                    FROM {s.from}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                  {s.name}
                </h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-[var(--ink-muted)]">
                  {s.summary}
                </p>

                <p className="mt-4 border-l-2 border-[var(--gold)]/50 pl-3 font-sans text-xs leading-relaxed text-[var(--ink-faint)]">
                  <strong className="font-mono uppercase tracking-wider text-[var(--ink)]">
                    Best for:
                  </strong>{" "}
                  {s.idealFor}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[var(--line)] pt-5">
                  {s.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2.5 font-sans text-sm text-[var(--ink)]"
                    >
                      <Check className="mt-1 size-3.5 shrink-0 text-[var(--furnace)]" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-5">
                <Link
                  to="/brief"
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-bold tracking-[0.14em] text-[var(--gold)] transition-colors hover:text-[var(--ink)]"
                >
                  START THIS PROJECT <ArrowUpRight className="size-3.5" />
                </Link>
                <Link
                  to="/book"
                  className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.14em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
                >
                  BOOK A CALL
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-20 border-t border-[var(--line)] pt-14">
          <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
            INTERACTIVE 3D ARCHITECTURE
          </span>
          <h2 className="mt-3 font-display text-3xl uppercase leading-none text-[var(--ink)] md:text-4xl">
            How every piece connects
          </h2>
          <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-[var(--ink-muted)]">
            Toggle between disconnected tools and one connected system, or select any stage below to
            see how leads move automatically.
          </p>
          <div className="mt-8">
            {mounted ? (
              <Suspense
                fallback={
                  <div className="flex h-[420px] items-center justify-center border border-[var(--line)] bg-[var(--ground-raised)] font-mono text-xs text-[var(--ink-muted)]">
                    Loading 3D ecosystem…
                  </div>
                }
              >
                <Ecosystem3DScene />
              </Suspense>
            ) : null}
          </div>
        </section>

        <section className="mt-20 border-t border-[var(--line)] pt-14">
          <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)]">
            PROCESS
          </span>
          <h2 className="mt-3 font-display text-3xl uppercase leading-none text-[var(--ink)] md:text-4xl">
            How we build &amp; ship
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
            SEE PRICING &amp; PACKAGES <ArrowUpRight className="size-4" />
          </Link>
          <Link
            to="/audit"
            className="inline-flex min-h-11 items-center border border-[var(--gold)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--ground)]"
          >
            GET YOUR FREE AUDIT
          </Link>
          <Link
            to="/brief"
            className="inline-flex min-h-11 items-center border border-[var(--line)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ink)] transition-colors hover:border-[var(--gold)]"
          >
            START A PROJECT
          </Link>
        </div>
      </div>
    </main>
  );
}
