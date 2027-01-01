import { createFileRoute } from "@tanstack/react-router";
import cineCss from "@/components/cine/cine.css?url";
import { PageHeroArt } from "@/components/PageHero";
import { InquiryForm } from "@/components/cine/InquiryForm";

const TITLE = "Pricing: Ask for Your Price | The Roy Effect";
const DESCRIPTION =
  "Every business, every person and every story is different, so every price is too. Send an inquiry and I'll reply with a price for your project, in writing.";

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
    links: [
      { rel: "canonical", href: "https://theroyeffect.com/pricing" },
      { rel: "stylesheet", href: cineCss },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <main id="main" tabIndex={-1} className="cine-shell tone-dark cine-quote">
      <div className="cine-quote-text">
        <h1 className="cine-title">
          <span>Every story</span> <span>is different.</span> <span>So is the price.</span>
        </h1>
        <p>
          Each business, each person and each story is different, so I don&apos;t list prices. Tell
          me about yours and I&apos;ll send you a price in writing before any work starts.
        </p>
        <PageHeroArt art="storyboard" />
      </div>
      <InquiryForm />
    </main>
  );
}
