import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

interface GuideCta {
  kicker: string;
  heading: string;
  body: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string };
}

interface RelatedGuide {
  title: string;
  blurb: string;
  to: string;
}

interface GuideArticleProps {
  kicker: string;
  title: string;
  lede: string;
  dateLabel: string;
  readTime: string;
  children: ReactNode;
  cta: GuideCta;
  related: RelatedGuide[];
}

/** Shared chrome for /guides/* articles — matches the case-study page's look. */
export function GuideArticle({
  kicker,
  title,
  lede,
  dateLabel,
  readTime,
  children,
  cta,
  related,
}: GuideArticleProps) {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-[var(--ground)]">
      <div className="mx-auto max-w-4xl px-5 pt-28 md:px-10 md:pt-36">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
          {kicker}
        </span>
        <h1 className="mt-3 font-display text-4xl uppercase leading-[0.95] text-[var(--ink)] md:text-6xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
          {lede}
        </p>
        <p className="mt-4 font-mono text-xs tracking-widest text-[var(--ink-faint)]">
          BY RORY ULLOA — {dateLabel} — {readTime}
        </p>
      </div>

      {children}

      {/* Closing CTA */}
      <section className="mx-auto mt-20 max-w-4xl px-5 pb-20 md:mt-24 md:px-10 md:pb-16">
        <div className="border border-[var(--gold)]/30 bg-[var(--ground-raised)] p-8 md:p-12">
          <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
            {cta.kicker}
          </span>
          <h2 className="mt-3 font-display text-3xl uppercase leading-[0.95] text-[var(--ink)] md:text-5xl">
            {cta.heading}
          </h2>
          <p className="mt-4 max-w-xl font-sans text-base leading-relaxed text-[var(--ink-muted)]">
            {cta.body}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={cta.primary.to}
              className="inline-flex min-h-11 items-center gap-2 bg-[var(--furnace)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ground)] transition-colors hover:bg-[var(--ink)]"
            >
              {cta.primary.label}
              <ArrowUpRight className="size-4" />
            </Link>
            {cta.secondary ? (
              <Link
                to={cta.secondary.to}
                className="inline-flex min-h-11 items-center gap-2 border border-[var(--gold)] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--ground)]"
              >
                {cta.secondary.label}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Related guides */}
      <section className="mx-auto max-w-4xl px-5 pb-24 md:px-10 md:pb-32">
        <h2 className="font-display text-2xl uppercase leading-[0.95] text-[var(--ink)] md:text-3xl">
          Keep reading
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {related.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="group border border-[var(--line)] bg-[var(--ground-raised)] p-6 transition-colors hover:border-[var(--gold)]/60"
            >
              <h3 className="font-display text-lg uppercase leading-tight text-[var(--ink)] group-hover:text-[var(--gold)]">
                {r.title}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-muted)]">
                {r.blurb}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
                READ
                <ArrowUpRight className="size-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

/** Standard section wrapper used inside guide articles. */
export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto mt-16 max-w-4xl px-5 md:mt-24 md:px-10">
      <h2 className="font-display text-3xl uppercase leading-[0.95] text-[var(--ink)] md:text-4xl">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function GuideParagraph({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)]">
      {children}
    </p>
  );
}
