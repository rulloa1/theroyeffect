/**
 * Rory's real, shipped projects. The homepage "Selected work" cards and the
 * /work page both read from this list, so the two never drift apart.
 * Projects without a screenshot show a typographic card until one exists
 * (never a "coming soon" placeholder).
 */
import { MEDIA } from "@/assets/media";

export interface RealProject {
  slug: string;
  index: string;
  name: string;
  label: string;
  story: string;
  problem: string;
  built: string;
  stack: string;
  status: string;
  link?: { href: string; label: string };
  image?: { src: string; alt: string };
}

export const REAL_PROJECTS: RealProject[] = [
  {
    slug: "power-genie",
    index: "01",
    name: "The Power Genie",
    label: "Solar sales site · Live",
    story:
      "A cinematic scroll from the sun to the roof, built to book consultations for a Sunrun solar advisor. Referral links tag every referrer for payout, and n8n handles lead follow-up.",
    problem: "Book consultations for a Sunrun solar advisor.",
    built:
      "Scroll-driven storytelling site, consultation booking flow, referral links from a back office so every referrer is tagged for payout, and lead automations in n8n.",
    stack: "React, TypeScript, GSAP, Supabase, n8n, ElevenLabs.",
    status:
      "Live. In progress: a Smart Meter Texas usage lookup (the homeowner approves sharing) and an AI voice agent that calls new leads.",
    link: { href: "https://thepowergenie.com", label: "Visit The Power Genie" },
    image: {
      src: MEDIA.powerGenieSite,
      alt: "The Power Genie homepage: the sun over the earth beside the question Could solar fit your home?",
    },
  },
  {
    slug: "roomsync-pro",
    index: "02",
    name: "RoomSync Pro",
    label: "Hotel operations platform · In use",
    story:
      "A front-desk and operations console for an OYO hotel in Houston's Galleria area, replacing paper across about 80 rooms: housekeeping, reservations, night audit, guest messaging and an AI desk copilot.",
    problem:
      "Paper and guesswork across about 80 rooms at an OYO hotel in Houston's Galleria area.",
    built:
      "Suite readiness, housekeeping QC, reservations, guest ID verification, cash and folios, night audit, maintenance and do-not-disturb tracking, two-way QR guest messaging, keycard slips, mobile self check-in, an AI desk copilot and WhatsApp messaging.",
    stack: "React, TypeScript, Supabase, WhatsApp Cloud API, AI.",
    status: "In daily use. A private staff console, so it has no public link.",
    image: {
      src: MEDIA.roomSyncPro,
      alt: "RoomSync Pro front desk console showing check-in readiness and suites by status",
    },
  },
  {
    slug: "mc-design",
    index: "03",
    name: "MC Design & Construction",
    label: "Construction brand · Website + marketing",
    story:
      "Executive positioning and a construction portfolio that lets the work sell the firm, with a website and marketing materials to match.",
    problem: "Executive positioning and a construction portfolio that lets the work sell the firm.",
    built: "Website, portfolio presentation and professional marketing materials.",
    stack: "Next.js, Vercel.",
    status: "Website and marketing delivered.",
    link: { href: "https://mcdesign.theroyeffect.com", label: "Visit MC Design" },
    image: {
      src: MEDIA.mcDesign,
      alt: "MC Design & Construction homepage: Built to impress. Delivered without compromise.",
    },
  },
  {
    slug: "a-killer-born",
    index: "04",
    name: "A Killer Born",
    label: "Band website · Redesign",
    story:
      "A band site that feels like walking the stage: a guitar-string visual system and a stage-level walkthrough built from the band's own photos.",
    problem: "A band site that feels like walking the stage.",
    built:
      "Guitar-string visual system, a continuous stage-level walkthrough using the band's own photos, a photo-based mobile layout and a lineup section.",
    stack: "React, GSAP, Three.js.",
    status: "Band website redesign.",
    image: {
      src: MEDIA.aKillerBorn,
      alt: "A Killer Born homepage: a gold crown over the band's gothic logo on a stage set",
    },
  },
];
