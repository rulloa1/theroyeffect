import type { FormName } from "./shapes";

export type Tone = "dark" | "light" | "red";

export interface Capability {
  id: string;
  form: FormName;
  tone: Tone;
  /** One line each, so the type can widen without re-wrapping. */
  title: string[];
  body: string;
  makes: string[];
  link: { to: "/services" | "/work" | "/audit" | "/book"; label: string };
}

export const CAPABILITIES: Capability[] = [
  {
    id: "web-development",
    form: "page",
    tone: "light",
    title: ["Web", "development"],
    body: "Sites and platforms written in code, from the first screen a customer sees to the system your staff runs behind it.",
    makes: ["Marketing sites", "Booking and payments", "Client portals"],
    link: { to: "/services", label: "See services" },
  },
  {
    id: "immersive-3d",
    form: "tunnel",
    tone: "dark",
    title: ["Immersive 3D", "experiences"],
    body: "Places instead of pages. Visitors move through your product, your building or your story, and the scroll is the camera.",
    makes: ["Real-time 3D", "Scroll-driven film", "Product walkthroughs"],
    link: { to: "/work", label: "See the work" },
  },
  {
    id: "creative-production",
    form: "camera",
    tone: "red",
    title: ["Creative", "production"],
    body: "The pictures, film and motion a site needs before it deserves attention, made for the scene they appear in.",
    makes: ["Image and video", "Motion design", "Brand identity"],
    link: { to: "/work", label: "See the work" },
  },
  {
    id: "ai-solutions",
    form: "chat",
    tone: "dark",
    title: ["AI-powered", "solutions"],
    body: "Voice and chat agents that pick up, answer from your own information and pass a real person the details.",
    makes: ["Voice agents", "Chat assistants", "Staff copilots"],
    link: { to: "/services", label: "See services" },
  },
  {
    id: "business-automation",
    form: "workflow",
    tone: "dark",
    title: ["Business", "automation"],
    body: "The follow-up, the reminder, the copy and paste between two tools. Built once, then it keeps moving without you.",
    makes: ["Lead follow-up", "CRM and calendar sync", "Reporting"],
    link: { to: "/audit", label: "Get a free audit" },
  },
];

export interface View {
  src: string;
  small?: string;
  label: string;
  /** Framing for a view that is a close-up of the same image. */
  zoom?: number;
  origin?: string;
}

export interface Project {
  id: string;
  title: string[];
  kind: string;
  body: string;
  link?: { href: string; label: string };
  /** Shown in place of a link when the product is not public. */
  privacy?: string;
  views: View[];
}

const shot = (name: string, label: string): View => ({
  src: `/media/cine/work/${name}.webp`,
  small: `/media/cine/work/${name}-m.webp`,
  label,
});
const console_ = "/media/roomsync-pro-console.webp";

export const PROJECTS: Project[] = [
  {
    id: "power-genie",
    title: ["The Power", "Genie"],
    kind: "Solar sales site",
    body: "A scroll from the sun to the roof to the battery, built to book consultations for a Sunrun solar advisor. Referral links and lead follow-up run behind it.",
    link: { href: "https://thepowergenie.com", label: "Visit thepowergenie.com" },
    views: [
      shot("power-genie-1", "Opening scene: the sun over Earth"),
      shot("power-genie-2", "The home and its solar roof"),
      shot("power-genie-3", "The neighborhood at dusk"),
      shot("power-genie-4", "Where the power comes from, by day"),
    ],
  },
  {
    id: "roomsync-pro",
    title: ["RoomSync", "Pro"],
    kind: "Hotel operations platform",
    body: "The front desk of a Houston hotel on one screen: housekeeping, reservations, night audit, guest messaging and an AI desk copilot.",
    privacy: "Staff-only console, so there is no public link.",
    views: [
      { src: console_, label: "The front desk console" },
      { src: console_, label: "Check-in readiness", zoom: 2, origin: "36% 42%" },
      { src: console_, label: "Tools for every shift", zoom: 2.2, origin: "0% 78%" },
    ],
  },
  {
    id: "mcdesign",
    title: ["MCDesign"],
    kind: "Luxury construction brand",
    body: "A portfolio for a builder of private homes and resorts, where the photography does the selling and the site stays out of its way.",
    link: { href: "https://mcdesign.theroyeffect.com", label: "Visit MCDesign" },
    views: [
      shot("mc-design-1", "The homepage"),
      shot("mc-design-2", "Alpine ranch project"),
      shot("mc-design-3", "South Florida project"),
      shot("mc-design-4", "Private club pool project"),
    ],
  },
];

export const DISCIPLINES = [
  { name: "Design", body: "decides what you notice first, and what you do next." },
  { name: "Development", body: "makes it real, and fast enough that nobody waits for it." },
  { name: "Creative production", body: "gives it something worth stopping for." },
  { name: "AI", body: "keeps it answering after everyone has gone home." },
];

export interface Stage {
  id: string;
  form: FormName;
  tone: Tone;
  number: string;
  name: string;
  body: string;
}

export const STAGES: Stage[] = [
  {
    id: "discover",
    form: "research",
    tone: "dark",
    number: "01",
    name: "Discover",
    body: "I walk the ground first: who your customers are, what they ask, and where the current site loses them.",
  },
  {
    id: "design",
    form: "storyboard",
    tone: "dark",
    number: "02",
    name: "Design",
    body: "The plan at full size. You see the scenes, the words and the path through them before anything is built.",
  },
  {
    id: "develop",
    form: "construction",
    tone: "dark",
    number: "03",
    name: "Develop",
    body: "It goes up in the open. You get a private link early and watch it change, on your own phone.",
  },
  {
    id: "launch",
    form: "launch",
    tone: "red",
    number: "04",
    name: "Launch",
    body: "Checked on real screens, connected to your tools, then switched on. After that, I watch how people use it.",
  },
];

export const PROJECT_TYPES = [
  "Web development",
  "Immersive 3D experience",
  "Creative production",
  "AI-powered solution",
  "Business automation",
  "Not sure yet",
] as const;
