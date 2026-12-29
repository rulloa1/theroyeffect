// Shared, client-safe editorial content used by both the drawer panels and the
// standalone indexable /services and /pricing routes.

export interface ServiceEntry {
  slug: string;
  category: "WEB & BRAND" | "AI & AUTOMATION" | "GROWTH & RETAINER";
  name: string;
  summary: string;
  idealFor: string;
  deliverables: string[];
}

export const SERVICES: ServiceEntry[] = [
  {
    slug: "websites",
    category: "WEB & BRAND",
    name: "Conversion Websites (Design + Build)",
    summary:
      "Fast, conversion-led websites engineered to explain your offer in seconds, earn trust, and turn visitors into booked calls or paid projects.",
    idealFor: "Service businesses, founders, and firms outgrowing a generic template.",
    deliverables: [
      "UX audit & conversion architecture",
      "High-fidelity UI design (mobile through desktop)",
      "Production build with CMS, forms & payments",
      "Speed optimization, analytics & technical SEO",
      "14 days of post-launch support",
    ],
  },
  {
    slug: "ai-agents",
    category: "AI & AUTOMATION",
    name: "AI Voice & Chat Agents",
    summary:
      "24/7 AI assistants trained on your business that answer enquiries, qualify leads, and book appointments directly onto your calendar.",
    idealFor: "Teams losing leads after hours or spending hours screening unqualified calls.",
    deliverables: [
      "Custom AI voice or web chat agent",
      "Lead qualification & routing logic",
      "Live calendar & CRM booking integration",
      "Brand-matched tone & safety guardrails",
      "Transcript logging & instant owner alerts",
    ],
  },
  {
    slug: "business-automation",
    category: "AI & AUTOMATION",
    name: "Business & Workflow Automation",
    summary:
      "Connect your website, CRM, inbox, calendar, and invoicing so repetitive handoffs run automatically without manual reminders.",
    idealFor: "Operators drowning in copy-paste admin between disconnected tools.",
    deliverables: [
      "End-to-end workflow & bottleneck mapping",
      "API & webhook integrations across your stack",
      "Automated client intake & onboarding flows",
      "Proposal, contract & invoice triggers",
      "Error handling, retries & monitoring",
    ],
  },
  {
    slug: "lead-generation",
    category: "GROWTH & RETAINER",
    name: "Lead Generation & Capture Funnels",
    summary:
      "High-converting landing pages, interactive scope calculators, and audit flows built to turn attention into qualified enquiries.",
    idealFor: "Businesses running ads or outbound that need a sharper conversion destination.",
    deliverables: [
      "Offer positioning & conversion copy",
      "Dedicated campaign landing page",
      "Multi-step intake or scope estimator",
      "Conversion tracking & event attribution",
      "Two revision rounds",
    ],
  },
  {
    slug: "crm-follow-up",
    category: "AI & AUTOMATION",
    name: "CRM & Automated Follow-Up",
    summary:
      "Every lead tracked, every follow-up sent on time—automated SMS and email sequences so no warm enquiry disappears in an inbox.",
    idealFor: "Sales teams and solo founders who need instant speed-to-lead.",
    deliverables: [
      "Pipeline stages & lead status architecture",
      "Instant SMS & email speed-to-lead sequences",
      "Missed-call text-back & appointment reminders",
      "Reactivation & Google review request flows",
      "Clean pipeline reporting view",
    ],
  },
  {
    slug: "brand-identity",
    category: "WEB & BRAND",
    name: "Brand Identity & Digital Strategy",
    summary:
      "Positioning, visual identity, and a clear technical blueprint for how your website, AI, and automation work together before anything is built.",
    idealFor: "Early-stage brands and established teams preparing for a full relaunch.",
    deliverables: [
      "Brand & digital strategy workshop",
      "Logo system + variations",
      "Color palette, typography & design tokens",
      "Written brand & UX guidelines",
      "Prioritized implementation roadmap",
    ],
  },
  {
    slug: "growth-retainer",
    category: "GROWTH & RETAINER",
    name: "Design, Web & Automation Retainer",
    summary:
      "Ongoing creative direction, web development, AI tuning, and workflow automation for teams that ship continuously—pause or cancel anytime.",
    idealFor: "Growing businesses that want dedicated senior execution without a full-time hire.",
    deliverables: [
      "Monthly design, web & automation capacity",
      "Priority turnaround & weekly async sync",
      "AI prompt & workflow optimization",
      "Ongoing conversion & landing page updates",
      "Pause or cancel anytime",
    ],
  },
];

/** The four engagements, without prices: those are only ever sent in reply to an inquiry. */
export const ENGAGEMENTS = [
  {
    name: "BRAND SPRINT",
    description: "A focused brand identity package for early-stage teams and personal brands.",
    features: [
      "Brand strategy workshop",
      "Logo system + variations",
      "Color palette & typography",
      "Basic brand guidelines",
      "2 revision rounds",
    ],
  },
  {
    name: "WEBSITE / UI-UX",
    description: "Full visual design and prototype for websites, apps, or digital products.",
    features: [
      "UX audit & wireframes",
      "High-fidelity UI designs",
      "Responsive screens",
      "Clickable prototype",
      "3 revision rounds",
    ],
  },
  {
    name: "DESIGN + BUILD",
    description: "I design it and I ship it on a modern React stack.",
    features: [
      "Everything in Website/UI-UX",
      "Production build on a modern React stack",
      "CMS & dynamic content setup",
      "Performance & SEO basics",
      "Post-launch support (14 days)",
    ],
  },
  {
    name: "RETAINER",
    description: "Monthly design capacity with weekly async sync; pause or cancel anytime.",
    features: [
      "Monthly design capacity",
      "Priority turnaround",
      "Brand stewardship",
      "Weekly async sync",
      "Pause or cancel anytime",
    ],
  },
];

export interface ShowcaseWorkEntry {
  slug: string;
  title: string;
  eyebrow: string;
  result: string;
  image: string | null;
  alt: string;
}

export const SHOWCASE_WORK: ShowcaseWorkEntry[] = [
  {
    slug: "responsive-site",
    title: "Responsive service site",
    eyebrow: "STUDIO WORK · DESIGN + BUILD",
    result:
      "One brand, three screens. A homepage that reads clearly on a phone and asks for the enquiry.",
    image: "/work/responsive-site.svg",
    alt: "Website shown across laptop, tablet and phone",
  },
  {
    slug: "brand-identity",
    title: "Brand identity system",
    eyebrow: "STUDIO WORK · BRAND SYSTEM",
    result:
      "Logo, palette and stationery that stay consistent from the website to the business card.",
    image: "/work/brand-identity.svg",
    alt: "Brand identity stationery and colour system",
  },
  {
    slug: "studio-presence",
    title: "Studio presence",
    eyebrow: "STUDIO WORK · CREATIVE DIRECTION",
    result:
      "Art direction that makes an owner-run business look established before the first call.",
    image: "/work/studio-presence.svg",
    alt: "Branded studio scene",
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Brief & scope",
    body: "You send a short brief — goals, audience, timeline, budget. I come back with a fixed scope, a price, and a start date. Nothing begins until both are agreed in writing.",
  },
  {
    step: "02",
    title: "Direction",
    body: "One focused round of visual direction: type, colour, layout language and the tone of the interface. I lock a single direction with you before any production work starts.",
  },
  {
    step: "03",
    title: "Design",
    body: "Full screens designed responsively, mobile through desktop, with real content instead of placeholder text. Revision rounds are set by your tier — two on a Brand Sprint, three on web design and design + build.",
  },
  {
    step: "04",
    title: "Build & launch",
    body: "I build the approved design as a live, responsive site — forms, payments, analytics and SEO basics wired up — then hand over access and a short walkthrough.",
  },
  {
    step: "05",
    title: "After launch",
    body: "Post-launch support is included for the first two weeks. Teams that keep shipping move onto a monthly retainer for continuous design and build work.",
  },
];
