import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { MotionToggle } from "@/components/MotionToggle";
import { trackAnalyticsEvent } from "@/integrations/firebase/analytics";

export type NavTarget =
  | "PROJECTS"
  | "PROCESS"
  | "ABOUT"
  | "RESUME"
  | "PRICING"
  | "LET'S WORK"
  | "MENU";

const NAV_LINKS = [
  { label: "WORK", to: "/work" },
  { label: "SERVICES", to: "/services" },
  { label: "PRICING", to: "/pricing" },
  { label: "PROCESS", to: "/process" },
  { label: "ABOUT", to: "/about" },
] as const;

export function SiteHeader({ onNavigate }: { onNavigate?: (target: NavTarget) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] bg-[var(--ground)]/88 px-[var(--gutter)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 py-3">
        <Link
          to="/"
          aria-label="The Roy Effect — home"
          className="flex min-w-0 shrink items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--ground)]"
        >
          <Logo variant="responsive" size="sm" href={null} className="inline-flex shrink-0" />
          <span className="hidden min-w-0 font-portfolio text-sm font-bold tracking-[0.06em] text-[var(--ink)] sm:block">
            THE ROY EFFECT
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden shrink-0 items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center font-mono text-[11px] font-bold tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
                  active
                    ? "text-[var(--gold)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <Link
            to="/book"
            className="hidden min-h-11 items-center border border-[var(--gold)]/70 px-4 font-mono text-[11px] font-bold tracking-[0.14em] text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[var(--ground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] md:inline-flex"
          >
            BOOK A CALL
          </Link>
          <Link
            to="/audit"
            onClick={() => trackAnalyticsEvent("audit_cta_click", { placement: "header" })}
            className="inline-flex min-h-11 items-center gap-1.5 bg-[var(--furnace)] px-3.5 font-mono text-[11px] font-bold tracking-[0.14em] text-[var(--ground)] transition-colors hover:bg-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] sm:px-4"
          >
            FREE AUDIT <ArrowUpRight className="size-3.5" />
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => {
              onNavigate?.("MENU");
              setMenuOpen((open) => !open);
            }}
            className="inline-flex size-11 items-center justify-center border border-[var(--line)] bg-transparent text-[var(--ink)] transition-colors hover:border-[var(--gold)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] lg:hidden"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile primary"
          className="border-t border-[var(--line)] bg-[var(--ground)] px-2 pb-5 pt-2 lg:hidden"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-12 items-center justify-between border-b border-[var(--line)] px-2 font-portfolio text-lg font-semibold ${
                  active ? "text-[var(--gold)]" : "text-[var(--ink)]"
                }`}
              >
                {link.label}
                <ArrowUpRight className="size-4 text-[var(--gold)]" />
              </Link>
            );
          })}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link
              to="/book"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-11 items-center justify-center border border-[var(--gold)] px-4 font-mono text-xs font-bold tracking-[0.14em] text-[var(--gold)]"
            >
              BOOK A DISCOVERY CALL
            </Link>
            <Link
              to="/brief"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-11 items-center justify-center border border-[var(--line)] px-4 font-mono text-xs font-bold tracking-[0.14em] text-[var(--ink)]"
            >
              START A PROJECT
            </Link>
          </div>
          <MotionToggle className="mt-3 w-full justify-start border-t border-[var(--line)] pt-3" />
        </nav>
      ) : null}
    </header>
  );
}
