import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { MotionToggle } from "@/components/MotionToggle";
import { CONTACT_EMAIL, LINKEDIN_URL, X_URL } from "@/lib/site";

const COLUMNS = [
  [
    { label: "Work", to: "/work" },
    { label: "Services", to: "/services" },
    { label: "Pricing", to: "/pricing" },
    { label: "About", to: "/about" },
    { label: "Process", to: "/process" },
  ],
  [
    { label: "Project brief", to: "/brief" },
    { label: "Free website audit", to: "/audit" },
    { label: "Book a discovery call", to: "/book" },
    { label: "Client sign in", to: "/portal/login" },
    { label: "Studio tool", to: "/studio" },
  ],
  [
    { label: "Website audit checklist", to: "/guides/website-audit-checklist" },
    { label: "Houston website cost", to: "/guides/houston-website-cost" },
    { label: "Squarespace vs custom", to: "/guides/squarespace-vs-custom-website" },
    { label: "Connect an AI assistant", to: "/connect" },
  ],
] as const;

/** On small screens: only what the menu does not already list. */
const MORE = [COLUMNS[1][0], ...COLUMNS[2], COLUMNS[1][4]] as const;

/** The closing title card: the emblem turns to face you, then the name. */
export function CineFooter() {
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.dataset["seen"] = "true";
          watcher.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    el.dataset["seen"] = "false";
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <footer className="cine-footer">
      <div ref={card} className="cine-endcard">
        <img
          src="/brand/roy-effect-emblem.webp"
          alt="The Roy Effect emblem: a white and red R inside a red ring"
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
        />
        <p className="cine-endcard-name">The Roy Effect</p>
        <a href="https://theroyeffect.com">theroyeffect.com</a>
      </div>
      <div className="cine-footer-links">
        {COLUMNS.map((column, i) => (
          <ul key={i} className="cine-footer-wide">
            {column.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        ))}
        <ul className="cine-footer-contact">
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            <a href="tel:+18323056583">(832) 305-6583</a>
          </li>
          <li className="cine-footer-wide">Houston, Texas</li>
          {LINKEDIN_URL ? (
            <li>
              <a href={LINKEDIN_URL}>LinkedIn</a>
            </li>
          ) : null}
          {X_URL ? (
            <li>
              <a href={X_URL}>X</a>
            </li>
          ) : null}
        </ul>
        <details className="cine-footer-more">
          <summary>More links</summary>
          <ul>
            {MORE.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <div className="cine-footer-end">
        <span>© {new Date().getFullYear()} The Roy Effect</span>
        <Link to="/privacy">
          Privacy<span className="cine-footer-wide">&nbsp;policy</span>
        </Link>
        <Link to="/terms">
          Terms<span className="cine-footer-wide">&nbsp;of service</span>
        </Link>
        <MotionToggle />
      </div>
    </footer>
  );
}
