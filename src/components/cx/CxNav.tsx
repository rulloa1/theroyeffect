import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Process", href: "#process" },
  { label: "About", href: "/about" },
] as const;

const MORE = [
  { label: "All work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Free website audit", href: "/audit" },
] as const;

const LEGAL = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
] as const;

function Mark({ size }: { size: number }) {
  return (
    <img
      src="/brand/roy-effect-emblem-512.webp"
      alt=""
      width={size}
      height={size}
      decoding="async"
      className="cx-nav-mark"
    />
  );
}

type RoutePath = "/about" | "/work" | "/services" | "/pricing" | "/audit" | "/privacy" | "/terms";

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  return href.startsWith("#") ? (
    <a href={href} onClick={onClick}>
      {label}
    </a>
  ) : (
    <Link to={href as RoutePath} onClick={onClick}>
      {label}
    </Link>
  );
}

/** Floating nav: transparent over the opening scene, a dark glass bar after it. */
export function CxNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setSolid(window.scrollY > window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const returnTo = menuRef.current;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      returnTo?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="cx-nav" data-solid={solid ? "true" : "false"}>
        <div className="cx-nav-bar">
          <a href="#main" className="cx-nav-brand" aria-label="The Roy Effect — back to top">
            <Mark size={44} />
            <span className="cx-nav-name">The Roy Effect</span>
          </a>
          <nav aria-label="Primary" className="cx-nav-links">
            {LINKS.map((l) => (
              <NavLink key={l.label} href={l.href} label={l.label} />
            ))}
          </nav>
          <div className="cx-nav-actions">
            <a href="#start" className="cx-btn cx-btn--solid cx-nav-cta">
              Start a project
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
            <button
              ref={menuRef}
              type="button"
              className="cx-nav-menu"
              aria-expanded={open}
              aria-controls="cx-menu"
              onClick={() => setOpen(true)}
            >
              <span className="cx-nav-menu-lines" aria-hidden="true" />
              Menu
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div id="cx-menu" className="cx-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="cx-sheet-top">
            <Mark size={44} />
            <button
              ref={closeRef}
              type="button"
              className="cx-nav-menu"
              onClick={close}
              aria-label="Close menu"
            >
              <X className="size-4" aria-hidden="true" />
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="cx-sheet-nav">
            {LINKS.map((l, i) => (
              <span
                key={l.label}
                className="cx-sheet-item"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <NavLink href={l.href} label={l.label} onClick={close} />
              </span>
            ))}
            <span className="cx-sheet-item cx-sheet-item--red" style={{ animationDelay: "0.2s" }}>
              <NavLink href="#start" label="Start a project" onClick={close} />
            </span>
          </nav>
          <div className="cx-sheet-more">
            {MORE.map((l) => (
              <NavLink key={l.label} href={l.href} label={l.label} onClick={close} />
            ))}
          </div>
          <div className="cx-sheet-legal">
            {LEGAL.map((l) => (
              <NavLink key={l.label} href={l.href} label={l.label} onClick={close} />
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
