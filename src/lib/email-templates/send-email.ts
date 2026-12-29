import * as React from "react";
import { render } from "@react-email/render";
import { TEMPLATES } from "./registry";

// Server-only: reads RESEND_API_KEY and the Worker's email binding. Never import
// from client components.

const RESEND_ENDPOINT = "https://api.resend.com/emails";
// theroyeffect.com must be a verified sending domain in Resend.
const FROM_NAME = "The Roy Effect";
const FROM_EMAIL = "noreply@theroyeffect.com";
const FROM = `${FROM_NAME} <${FROM_EMAIL}>`;
/** Rory's inbox: a verified destination address in Cloudflare Email Routing. */
export const OWNER_EMAIL = "rory@theroyeffect.com";

/** The `EMAIL` binding in wrangler.toml. It only delivers to OWNER_EMAIL. */
interface OwnerMailbox {
  send(message: {
    from: { name: string; email: string };
    to: string;
    replyTo?: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<unknown>;
}

const ownerMailbox = () =>
  (globalThis as { __env__?: { EMAIL?: OwnerMailbox } }).__env__?.EMAIL ?? null;

/** Whether mail to this address can leave this deployment at all. */
export const canEmail = (recipient: string) =>
  Boolean(process.env["RESEND_API_KEY"] || (recipient === OWNER_EMAIL && ownerMailbox()));

export type SendTemplateEmailResult =
  { sent: true } | { sent: false; reason: "recipient_suppressed" };

export interface SendTemplateEmailOptions {
  templateData?: Record<string, unknown>;
  /** Dedupes retries of the same logical send; defaults to a random UUID (no dedupe). */
  idempotencyKey?: string;
  replyTo?: string;
}

export class EmailSendError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "EmailSendError";
  }
}

/**
 * Renders a registered template and sends it through Resend. Throws
 * EmailSendError when Resend rejects the request.
 *
 * Without a Resend key, mail to Rory still goes out through Cloudflare, so an
 * inquiry reaches him either way. Mail to anyone else needs Resend.
 *
 * Resend applies its suppression list after accepting a message, so a
 * suppressed address shows up in the Resend dashboard, not as `sent: false`.
 */
export async function sendTemplateEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions = {},
): Promise<SendTemplateEmailResult> {
  const apiKey = process.env["RESEND_API_KEY"];

  const template = TEMPLATES[templateName];
  if (!template) {
    throw new Error(
      `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(", ")}`,
    );
  }

  // Template-level `to` takes precedence — notification templates always
  // send to their fixed address.
  const recipient = template.to || to;
  if (!recipient) {
    throw new Error("Recipient is required (the template defines no fixed recipient)");
  }

  const mailbox = !apiKey && recipient === OWNER_EMAIL ? ownerMailbox() : null;
  if (!apiKey && !mailbox) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const templateData = options.templateData ?? {};
  const element = React.createElement(template.component, templateData);
  const html = await render(element);
  const text = await render(element, { plainText: true });
  const subject =
    typeof template.subject === "function" ? template.subject(templateData) : template.subject;

  if (mailbox) {
    await mailbox.send({
      from: { name: FROM_NAME, email: FROM_EMAIL },
      to: recipient,
      subject,
      html,
      text,
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    });
    return { sent: true };
  }

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": options.idempotencyKey || crypto.randomUUID(),
    },
    body: JSON.stringify({
      from: FROM,
      to: [recipient],
      subject,
      html,
      text,
      ...(options.replyTo ? { reply_to: [options.replyTo] } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new EmailSendError(
      response.status,
      `Resend rejected "${templateName}" [${response.status}]: ${detail.slice(0, 300)}`,
    );
  }

  return { sent: true };
}
