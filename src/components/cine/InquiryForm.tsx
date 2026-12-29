import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL } from "@/lib/site";
import { PROJECT_TYPES } from "./copy";

type Field = "name" | "business" | "email" | "projectType" | "message";
type Errors = Partial<Record<Field, string>>;
/** `demo` means this copy of the site has no way to deliver a message. */
type Delivery = "checking" | "ready" | "demo";
type Status = "idle" | "sending" | "sent" | "failed";

const EMPTY: Record<Field, string> = {
  name: "",
  business: "",
  email: "",
  projectType: "",
  message: "",
};

function check(form: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
    errors.email = "Enter an email like name@business.com.";
  if (!form.projectType) errors.projectType = "Choose a project type.";
  if (form.message.trim().length < 10) errors.message = "Add a sentence or two about the project.";
  return errors;
}

function mailto(form: Record<Field, string>) {
  const subject = `Project inquiry${form.business ? ` from ${form.business}` : ""}`;
  const body = `${form.message}\n\nProject type: ${form.projectType}\nName: ${form.name}\nBusiness: ${form.business}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function InquiryForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [delivery, setDelivery] = useState<Delivery>("checking");
  const [status, setStatus] = useState<Status>("idle");
  const [copySent, setCopySent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Ask the server whether it can deliver mail before promising anything.
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/public/contact", { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : { ready: false }))
      .then((d: { ready?: boolean }) => setDelivery(d.ready === true ? "ready" : "demo"))
      .catch(() => {
        if (!abort.signal.aborted) setDelivery("demo");
      });
    return () => abort.abort();
  }, []);

  const set = (field: Field) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((x) => ({ ...x, [field]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = check(form);
    setErrors(found);
    const first = (Object.keys(EMPTY) as Field[]).find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (delivery !== "ready") {
      window.location.href = mailto(form);
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          projectType: form.projectType,
          message: form.message,
          notes: form.business ? `Business: ${form.business}` : "",
        }),
      });
      if (response.ok) {
        const result = (await response.json()) as { copySent?: boolean };
        setCopySent(result.copySent === true);
      }
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent")
    return (
      <div className="cine-form cine-form-sent" role="status">
        <p className="cine-title">
          <span>Message sent.</span>
        </p>
        <p>
          Thanks, {form.name.trim()}.{" "}
          {copySent
            ? `A copy is on its way to ${form.email.trim()}.`
            : `I'll reply to ${form.email.trim()}.`}
        </p>
      </div>
    );

  const error = (field: Field) =>
    errors[field] ? (
      <span id={`inquiry-${field}-error`} className="cine-error">
        {errors[field]}
      </span>
    ) : null;
  const props = (field: Field) => ({
    id: `inquiry-${field}`,
    name: field,
    value: form[field],
    onChange: set(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `inquiry-${field}-error` : undefined,
  });

  return (
    <form ref={formRef} className="cine-form" onSubmit={submit} noValidate>
      {delivery === "demo" ? (
        <p className="cine-demo" role="note">
          <strong>Demo form.</strong> This preview isn&apos;t connected to a mailbox. The button
          below opens your own email app with the message filled in.
        </p>
      ) : null}
      <div className="cine-field">
        <label htmlFor="inquiry-name">Name</label>
        <input {...props("name")} autoComplete="name" maxLength={100} />
        {error("name")}
      </div>
      <div className="cine-field">
        <label htmlFor="inquiry-business">Business</label>
        <input {...props("business")} autoComplete="organization" maxLength={120} />
      </div>
      <div className="cine-field">
        <label htmlFor="inquiry-email">Email</label>
        <input {...props("email")} type="email" autoComplete="email" maxLength={255} />
        {error("email")}
      </div>
      <div className="cine-field">
        <label htmlFor="inquiry-projectType">Project type</label>
        <select {...props("projectType")}>
          <option value="">Choose one</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {error("projectType")}
      </div>
      <div className="cine-field cine-field-wide">
        <label htmlFor="inquiry-message">Message</label>
        <textarea {...props("message")} rows={4} maxLength={2000} />
        {error("message")}
      </div>
      <div className="cine-form-end">
        <button
          type="submit"
          className="cine-button cine-button-solid"
          disabled={delivery === "checking" || status === "sending"}
        >
          {status === "sending"
            ? "Sending"
            : delivery === "demo"
              ? "Open in email"
              : "Send message"}
        </button>
        <p>
          Or write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. See my{" "}
          <Link to="/privacy">privacy policy</Link>.
        </p>
      </div>
      {status === "failed" ? (
        <p className="cine-error" role="alert">
          Your message didn&apos;t send. Nothing was lost:{" "}
          <a href={mailto(form)}>open it in your email app</a> or try again.
        </p>
      ) : null}
    </form>
  );
}
