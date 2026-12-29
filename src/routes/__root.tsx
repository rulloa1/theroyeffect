import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import archivoLatin from "@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2?url";
import { captureClientError, initSentryClient } from "../lib/sentry/client";
import { AuthProvider } from "@/hooks/useAuth";
import { FirebaseProvider } from "@/integrations/firebase/provider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MEDIA } from "@/assets/media";
import { SITE_URL } from "@/lib/site";
import { LenisProvider } from "@/components/cinematic/LenisProvider";
import { RouteCurtain } from "@/components/cinematic/RouteCurtain";

const SQUARE_BUTTON =
  "inline-flex items-center justify-center rounded-none px-6 min-h-12 font-mono text-xs font-bold tracking-widest";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center bg-[var(--ground)] px-[var(--gutter)] py-[var(--section-y)]">
      <div className="mx-auto w-full max-w-7xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)]">404</span>
        <h1 className="mt-4 font-portfolio text-[length:var(--type-h2)] font-bold leading-none text-[var(--ink)]">
          This page isn't here.
        </h1>
        <p className="mt-4 max-w-[60ch] font-portfolio-body text-base leading-relaxed text-[var(--ink-muted)]">
          The link may be old, or the page moved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            hash="work"
            className={`${SQUARE_BUTTON} border border-[var(--line)] text-[var(--ink)]`}
          >
            BACK TO THE WORK
          </Link>
          <Link to="/audit" className={`${SQUARE_BUTTON} bg-[var(--furnace)] text-[var(--ground)]`}>
            GET YOUR FREE AUDIT
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    captureClientError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center bg-[var(--ground)] px-[var(--gutter)] py-[var(--section-y)]">
      <div className="mx-auto w-full max-w-7xl">
        <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)]">
          ERROR
        </span>
        <h1 className="mt-4 font-portfolio text-[length:var(--type-h2)] font-bold leading-none text-[var(--ink)]">
          This page didn't load.
        </h1>
        <p className="mt-4 max-w-[60ch] font-portfolio-body text-base leading-relaxed text-[var(--ink-muted)]">
          Something went wrong on my end. You can try again, or head back to the work.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={`${SQUARE_BUTTON} border border-[var(--line)] text-[var(--ink)]`}
          >
            TRY AGAIN
          </button>
          <a href="/audit" className={`${SQUARE_BUTTON} bg-[var(--furnace)] text-[var(--ground)]`}>
            GET YOUR FREE AUDIT
          </a>
        </div>
      </div>
    </div>
  );
}

const OG_IMAGE = `${SITE_URL}${MEDIA.ogPreview}`;

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://theroyeffect.com/#person",
      name: "Rory Ulloa",
      jobTitle: "Designer & Developer — Websites, AI & Automation",
      url: "https://theroyeffect.com/about",
      worksFor: { "@id": "https://theroyeffect.com/#business" },
      email: "rory@theroyeffect.com",
      telephone: "+1-832-305-6583",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Houston",
        addressRegion: "TX",
        addressCountry: "US",
      },
      knowsAbout: [
        "User Interface Design",
        "User Experience Design",
        "Brand Identity Systems",
        "AI agents",
        "Business automation",
        "React development",
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": "https://theroyeffect.com/#business",
      name: "The Roy Effect",
      url: "https://theroyeffect.com",
      logo: "https://theroyeffect.com/brand/roy-effect-emblem-512.webp",
      email: "rory@theroyeffect.com",
      telephone: "+1-832-305-6583",
      founder: { "@id": "https://theroyeffect.com/#person" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Houston",
        addressRegion: "TX",
        addressCountry: "US",
      },
      areaServed: { "@type": "City", name: "Houston" },
      openingHours: "Mo-Fr 09:00-17:00",
      sameAs: ["https://www.google.com/maps?cid=8301339460554210785"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Design & Build Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Brand Sprint",
              description: "Brand strategy, logo system, and visual guidelines.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Website / UI-UX",
              description: "Full visual design and clickable prototype for digital products.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Design + Build",
              description:
                "End-to-end design paired with a production build on a modern React stack.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Design Retainer",
              description: "Ongoing monthly creative direction and UI/UX partnership.",
            },
          },
        ],
      },
    },
  ],
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "The Roy Effect — Websites, AI & Automation" },
      {
        name: "description",
        content:
          "I design and build websites, AI agents and automations for businesses that want to look premium and run smarter. Based in Houston, working across the US.",
      },
      { name: "author", content: "Rory Ulloa" },
      { property: "og:title", content: "The Roy Effect — Websites, AI & Automation" },
      {
        property: "og:description",
        content: "Websites, AI agents and automations designed and built by Rory Ulloa in Houston.",
      },
      { property: "og:site_name", content: "The Roy Effect" },
      { property: "og:type", content: "website" },
      // Every page shares this card unless it sets its own.
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "The Roy Effect. Stand Out Online." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: OG_IMAGE },
      { name: "google-site-verification", content: "77GixI64Yh4THH1-qNE6EXBc87IRpeA76Jo1KHyaTCA" },
      { name: "google-site-verification", content: "abyZ_limkEmpSFo8qAaXN9SRvACJ8wTWriZNi-XPtAI" },
    ],
    links: [
      // Fonts are self-hosted; one variable file covers every width and weight.
      {
        rel: "preload",
        href: archivoLatin,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(STRUCTURED_DATA),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[var(--gold)] focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:tracking-widest focus:text-[var(--ground)]"
        >
          SKIP TO CONTENT
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Boot error tracking after hydration; no-ops when no DSN is configured.
  useEffect(() => {
    void initSentryClient();
  }, []);

  useEffect(() => {
    const WIDGET_ID = "6aa0be0d4d65227e4e8be214";
    let done = false;

    const inject = () => {
      if (done) return;
      done = true;
      cleanup();
      if (document.querySelector(`script[data-widget-id="${WIDGET_ID}"]`)) return;
      const script = document.createElement("script");
      script.src = "https://widgets.leadconnectorhq.com/loader.js";
      script.dataset["resourcesUrl"] = "https://widgets.leadconnectorhq.com/chat-widget/loader.js";
      script.dataset["widgetId"] = WIDGET_ID;
      script.dataset["source"] = "WEB_USER";
      document.body.appendChild(script);
    };

    // Inject on the first sign of a real visitor, or after a short fallback —
    // whichever lands first. The fallback is what lets a non-interacting
    // headless compliance checker still see the widget in the DOM.
    const EVENTS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;
    const id = window.setTimeout(inject, 2_000);

    function cleanup() {
      window.clearTimeout(id);
      EVENTS.forEach((e) => window.removeEventListener(e, inject));
    }

    EVENTS.forEach((e) => window.addEventListener(e, inject, { once: true, passive: true }));
    return cleanup;
  }, []);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isSignedInTool =
    pathname.startsWith("/admin") ||
    pathname === "/portal" ||
    (pathname.startsWith("/portal/") && pathname !== "/portal/login") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/briefs") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/proposals");
  const isBespokeChrome =
    pathname === "/" ||
    pathname.startsWith("/redesign") ||
    pathname.startsWith("/proposal/") ||
    pathname.startsWith("/site-report/");
  const showSiteHeader = !isSignedInTool && !isBespokeChrome;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <FirebaseProvider>
          <LenisProvider enabled={!isSignedInTool} pathname={pathname}>
            {!isSignedInTool ? <RouteCurtain pathname={pathname} /> : null}
            {showSiteHeader ? <SiteHeader /> : null}
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
            {/* The studio hub and client portal are signed-in tools, not marketing
                surfaces: the public footer stays off them. */}
            {/* The homepage closes with its own end card. */}
            {!isSignedInTool && pathname !== "/" && <SiteFooter />}
          </LenisProvider>
        </FirebaseProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
