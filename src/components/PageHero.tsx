import type { ReactNode } from "react";

/** Homepage scene renders on charcoal, which blend into inner pages. `chat-cutout` is transparent, for the black booking page. */
type HeroArt = "workflow" | "construction" | "research" | "chat-cutout" | "storyboard";

/** A scene render with its edges faded out. Decorative: the heading carries the meaning. */
export function PageHeroArt({ art, className = "" }: { art: HeroArt; className?: string }) {
  return (
    <img
      src={`/media/cine/${art}.webp`}
      alt=""
      width={1200}
      height={1000}
      decoding="async"
      className={`page-hero-art ${className}`}
    />
  );
}

/** Inner page opening: copy on the left, one scene object on the right (below it on phones). */
export function PageHero({ art, children }: { art: HeroArt; children: ReactNode }) {
  return (
    <header className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div>{children}</div>
      <PageHeroArt art={art} />
    </header>
  );
}
