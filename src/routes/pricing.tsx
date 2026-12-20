import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { KineticHeading } from "@/components/cinematic/KineticHeading";
import { Pricing } from "@/components/Pricing";
import { PRICING_TIERS } from "@/lib/commerce-catalog";

const TITLE = "Pricing — Brand, Web Design & Retainer Rates | The Roy Effect";
const DESCRIPTION =
  "Transparent design pricing: brand sprints from $2,500, web design from $5,000, design + no-code build from $8,000, and retainers at $3,000 a month.";

const OFFER_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Design & build pricing",
  url: "https://theroyeffect.com/pricing",
  itemListElement: PRICING_TIERS.map((tier) => ({
    "@type": "Offer",
    priceCurrency: "USD",
    price: tier.price.replace(/[^0-9]/g, ""),
    url: "https://theroyeffect.com/pricing",
    itemOffered: {
      "@type": "Service",
      name: tier.name,
      description: tier.description,
      provider: { "@id": "https://theroyeffect.com/#business" },
    },
  })),
};

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://theroyeffect.com/pricing" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(OFFER_SCHEMA) }],
  }),
  component: PricingPage,
});

function PricingPage() {
  const navigate = useNavigate();
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-[var(--ground)]">
      <Toaster />
      <div className="mx-auto max-w-7xl px-5 pt-28 md:px-10 md:pt-36">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--furnace)]">
          PRICING
        </span>
        <KineticHeading
          text="What it costs to work together"
          triggerOnMount
          className="mt-3 font-display text-4xl uppercase leading-[0.95] text-[var(--ink)] md:text-6xl"
        />
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">
          Fixed starting points for brand, web design, full design-and-build and ongoing retainers.
          Every project is scoped and priced in writing before it starts — pay a 50% deposit to hold
          a slot, or use the scope calculator for a custom page count.
        </p>
        <div className="mt-6">
          <Link
            to="/services"
            className="inline-flex min-h-11 items-center font-mono text-xs font-bold tracking-widest text-[var(--gold)] underline underline-offset-4 hover:text-[var(--ink)]"
          >
            SEE WHAT EACH SERVICE INCLUDES →
          </Link>
        </div>
      </div>
      <Pricing mode="checkout" onCommission={() => navigate({ to: "/book" })} />
    </main>
  );
}
