import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

/** Gold-on-black hero: headline left, the Roy Effect seal right, price strip below. */
const OFFERS = [
  { name: "Brand sprints", price: "From $2,500" },
  { name: "Website / UI-UX design", price: "From $5,000" },
  { name: "Design + build", price: "From $8,000" },
  { name: "Retainers", price: "$3,000 / mo" },
] as const;

export function HomeHero() {
  return (
    <section className="hh" aria-labelledby="hh-title">
      <div className="hh-veil" aria-hidden="true" />
      <div className="hh-grain" aria-hidden="true" />
      <div className="hh-grid">
        <div className="hh-inner">
          <p className="hh-eyebrow">The Roy Effect · Web design &amp; development</p>
          <h1 id="hh-title" className="hh-title">
            Dirt,
            <br />
            refined
            <br />
            <em>into gold.</em>
          </h1>
          <p className="hh-sub">
            Brand clarity for businesses ready to be seen. Strategy, design and a modern React
            build, under one roof.
          </p>
          <div className="hh-ctas">
            <Link to="/audit" className="hh-btn hh-btn--primary">
              Free website audit
              <ArrowRight aria-hidden="true" size={16} className="hh-arrow" />
            </Link>
            <Link to="/work" className="hh-btn hh-btn--ghost">
              See the work
            </Link>
          </div>
        </div>
        <div className="hh-seal" aria-hidden="true">
          <img
            src="/brand/roy-seal-gold.webp"
            alt=""
            width={268}
            height={268}
            fetchPriority="high"
          />
        </div>
      </div>
      <ul className="hh-offers" aria-label="Starting prices">
        {OFFERS.map((o) => (
          <li key={o.name}>
            <span className="hh-offer-name">{o.name}</span>
            <span className="hh-offer-price">{o.price}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
