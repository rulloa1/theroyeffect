import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

const LINKS = [
  { label: "Work", to: "/work" },
  { label: "Services", to: "/services" },
  { label: "Pricing", to: "/pricing" },
  { label: "About", to: "/about" },
  { label: "Process", to: "/process" },
] as const;

const MORE = [
  { label: "Free website audit", to: "/audit" },
  { label: "Book a discovery call", to: "/book" },
  { label: "Client sign in", to: "/portal/login" },
] as const;

export function CineNav() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  // A native modal dialog: focus trapping, Escape and inert background for free.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <header className="cine-nav">
      <Link to="/" aria-label="The Roy Effect, home" className="cine-emblem">
        <img src="/brand/roy-effect-emblem-512.webp" alt="" width={512} height={512} />
      </Link>
      <nav aria-label="Primary" className="cine-nav-links">
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="cine-nav-end">
        <a href="#contact" className="cine-nav-cta">
          Start a project
        </a>
        <button type="button" className="cine-menu-button" onClick={() => setOpen(true)}>
          Menu
        </button>
      </div>

      <dialog
        ref={dialog}
        className="cine-menu"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        data-lenis-prevent
      >
        <div className="cine-menu-top">
          <img src="/brand/roy-effect-emblem-512.webp" alt="" width={56} height={56} />
          <button type="button" className="cine-menu-button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Menu">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <a href="#contact" onClick={() => setOpen(false)}>
            Start a project
          </a>
        </nav>
        <ul>
          {MORE.map((l) => (
            <li key={l.to}>
              <Link to={l.to} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </dialog>
    </header>
  );
}
