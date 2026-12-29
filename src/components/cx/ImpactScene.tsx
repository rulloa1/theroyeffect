import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { ensureGsap, gsap, useCxReducedMotion, useRevealOnView } from "./useCxMotion";

const PROJECT_TYPES = [
  "Website",
  "Web app or portal",
  "Immersive 3D experience",
  "Creative production",
  "AI solution",
  "Business automation",
  "Not sure yet",
] as const;

/**
 * Preview builds set VITE_INQUIRY_DEMO=true: the form then says plainly that it
 * is a demo and sends nothing. Everywhere else it posts to the same
 * /api/public/contact endpoint the audit and brief forms already use.
 */
const DEMO = import.meta.env["VITE_INQUIRY_DEMO"] === "true";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; demo: boolean }
  | { kind: "error"; message: string };

function InquiryForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const business = String(data.get("business") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const projectType = String(data.get("projectType") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email) {
      setStatus({ kind: "error", message: "Please add your name and email." });
      return;
    }
    if (message.length < 10) {
      setStatus({
        kind: "error",
        message: "Tell me a little more about the project (a sentence or two).",
      });
      return;
    }
    if (DEMO) {
      setStatus({ kind: "sent", demo: true });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          projectType,
          message,
          notes: business ? `Business: ${business}` : "",
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "Could not send right now.");
      }
      form.reset();
      setStatus({ kind: "sent", demo: false });
    } catch (error) {
      setStatus({
        kind: "error",
        message: `${error instanceof Error ? error.message : "Could not send right now."} You can also email rory@theroyeffect.com.`,
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="cx-form-done" role="status">
        <span className="cx-form-done-icon" aria-hidden="true">
          <Check className="size-6" />
        </span>
        {status.demo ? (
          <>
            <h3>Demo only: nothing was sent.</h3>
            <p>
              This preview doesn't send messages. On the live site this form reaches
              rory@theroyeffect.com.
            </p>
          </>
        ) : (
          <>
            <h3>Got it. Your project is on its way.</h3>
            <p>A confirmation is in your inbox, and you'll hear back within one business day.</p>
          </>
        )}
      </div>
    );
  }

  const field = (name: string) => `${id}-${name}`;
  return (
    <form
      className="cx-form"
      onSubmit={onSubmit}
      noValidate
      aria-describedby={DEMO ? `${id}-demo` : undefined}
    >
      {DEMO ? (
        <p id={`${id}-demo`} className="cx-form-demo">
          Demo form: this preview doesn't send anything.
        </p>
      ) : null}
      <div className="cx-form-row">
        <label className="cx-field" htmlFor={field("name")}>
          <span>Name</span>
          <input id={field("name")} name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label className="cx-field" htmlFor={field("business")}>
          <span>Business</span>
          <input
            id={field("business")}
            name="business"
            autoComplete="organization"
            maxLength={120}
          />
        </label>
      </div>
      <div className="cx-form-row">
        <label className="cx-field" htmlFor={field("email")}>
          <span>Email</span>
          <input
            id={field("email")}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
          />
        </label>
        <label className="cx-field" htmlFor={field("type")}>
          <span>Project type</span>
          <select id={field("type")} name="projectType" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="cx-field" htmlFor={field("message")}>
        <span>Message</span>
        <textarea id={field("message")} name="message" rows={4} required maxLength={2000} />
      </label>
      {status.kind === "error" ? (
        <p className="cx-form-error" role="alert">
          {status.message}
        </p>
      ) : null}
      <button
        type="submit"
        className="cx-btn cx-btn--solid cx-form-submit"
        disabled={status.kind === "sending"}
      >
        {status.kind === "sending" ? (
          <>
            Sending
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          </>
        ) : (
          <>
            Send it
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

/**
 * Final scene — Make an Impact. The inquiry form, then the emblem spins up
 * out of the dark as the closing title card.
 */
export function ImpactScene() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCxReducedMotion();
  useRevealOnView(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    ensureGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".cx-finale", start: "top 85%", end: "center 55%", scrub: 0.6 },
      });
      tl.fromTo(
        ".cx-finale-logo",
        { rotate: -120, scale: 0.4, opacity: 0, filter: "blur(12px)" },
        { rotate: 0, scale: 1, opacity: 1, filter: "blur(0px)", duration: 1 },
      )
        .fromTo(
          ".cx-finale-ring",
          { scale: 0.6, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1 },
          0,
        )
        .fromTo(
          ".cx-finale-name",
          { letterSpacing: "0.32em", opacity: 0 },
          { letterSpacing: "0.08em", opacity: 1, duration: 0.8 },
          0.3,
        )
        .fromTo(".cx-finale-url", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7);
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="start" className="cx-impact" aria-labelledby="cx-impact-title">
      <div className="cx-impact-grid">
        <div className="cx-impact-copy">
          <p className="cx-kicker">
            <span className="cx-red">06</span> Make an impact
          </p>
          <h2 id="cx-impact-title" className="cx-display cx-impact-title" data-cx-reveal>
            Let's build something that <span className="cx-red">gets noticed.</span>
          </h2>
          <p className="cx-impact-lead">
            Tell me what you're building. I read every message myself and reply within one business
            day with next steps.
          </p>
          <ul className="cx-impact-alt">
            <li>
              <a href="mailto:rory@theroyeffect.com">rory@theroyeffect.com</a>
            </li>
            <li>
              <a href="tel:+12813230450">(281) 323-0450</a>
            </li>
            <li>
              <a href="/book">Book a discovery call</a>
            </li>
          </ul>
        </div>
        <div className="cx-impact-form" data-cx-reveal>
          <InquiryForm />
        </div>
      </div>

      <div className="cx-finale">
        <span className="cx-finale-ring" aria-hidden="true" />
        <img
          className="cx-finale-logo"
          src="/brand/roy-effect-emblem-512.webp"
          alt=""
          width={512}
          height={512}
          loading="lazy"
          decoding="async"
        />
        <p className="cx-finale-name">The Roy Effect</p>
        <a className="cx-finale-url" href="https://theroyeffect.com">
          theroyeffect.com
        </a>
      </div>
    </section>
  );
}
