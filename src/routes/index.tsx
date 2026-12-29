import { createFileRoute } from "@tanstack/react-router";
import cineCss from "@/components/cine/cine.css?url";
import { CinematicHome } from "@/components/cine/CinematicHome";
import { SITE_URL } from "@/lib/site";
import { MEDIA } from "@/assets/media";

const OG_IMAGE = `${SITE_URL}${MEDIA.ogPreview}`;
const TITLE = "The Roy Effect | Web development, 3D and AI studio in Houston";
const DESCRIPTION =
  "Digital development, immersive design, and intelligent technology that move businesses forward. A creative technology studio in Houston, working nationwide.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "theme-color", content: "#1b1c1f" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_URL}/` },
      { rel: "stylesheet", href: cineCss },
      {
        rel: "preload",
        as: "image",
        href: "/brand/roy-effect-emblem-512.webp",
        type: "image/webp",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "@id": `${SITE_URL}/#business`,
          name: "The Roy Effect",
          slogan: "Stand Out Online",
          description: DESCRIPTION,
          url: SITE_URL,
          logo: `${SITE_URL}/brand/roy-effect-emblem-512.webp`,
          email: "rory@theroyeffect.com",
          telephone: "+1-281-323-0450",
          founder: { "@type": "Person", name: "Rory Ulloa" },
          address: {
            "@type": "PostalAddress",
            addressLocality: "Houston",
            addressRegion: "TX",
            addressCountry: "US",
          },
          areaServed: { "@type": "City", name: "Houston" },
          knowsAbout: [
            "Website design and development",
            "Conversion rate optimization",
            "AI agents",
            "Business process automation",
            "CRM and follow-up automation",
            "Lead generation",
            "Digital strategy",
          ],
        }),
      },
    ],
  }),
  component: CinematicHome,
});
