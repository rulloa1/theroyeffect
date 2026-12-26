import { lazy, Suspense, useEffect, useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WHY } from "../content";

const Ecosystem3DScene = lazy(() => import("@/components/three/Ecosystem3DScene"));

export function WhyEcosystem() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="home-section" aria-labelledby="why-title">
      <div className="home-wrap home-why">
        <ScrollReveal>
          <p className="home-eyebrow">
            04 <b>/ Why The Roy Effect</b>
          </p>
          <h2 id="why-title" className="home-display home-section-title mt-5">
            {WHY.heading[0]}{" "}
            <br />
            <span className="xp-accent">{WHY.heading[1]}</span>
          </h2>
          <p className="home-section-lede mt-8">{WHY.body}</p>
        </ScrollReveal>

        <ScrollReveal className="mt-10 lg:mt-0">
          {mounted ? (
            <Suspense
              fallback={
                <div className="flex h-[440px] items-center justify-center border border-[var(--line)] bg-[var(--ground-raised)] font-mono text-xs text-[var(--ink-muted)]">
                  Loading 3D ecosystem…
                </div>
              }
            >
              <Ecosystem3DScene />
            </Suspense>
          ) : (
            <div className="flex h-[440px] items-center justify-center border border-[var(--line)] bg-[var(--ground-raised)] font-mono text-xs text-[var(--ink-muted)]">
              Website → AI Agent → CRM → Calendar → Revenue
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
