import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canEmail, OWNER_EMAIL, sendTemplateEmail } from "@/lib/email-templates/send-email";

const templateData = { name: "Ada", email: "ada@example.com", projectType: "", message: "Hello" };

beforeEach(() => vi.stubEnv("RESEND_API_KEY", "re_test"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("sendTemplateEmail", () => {
  it("sends the rendered template through Resend", async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ id: "email_1" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      sendTemplateEmail("brief-confirmation", "ada@example.com", {
        templateData,
        idempotencyKey: "brief-1",
        replyTo: "rory@theroyeffect.com",
      }),
    ).resolves.toEqual({ sent: true });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    const headers = new Headers(init.headers);
    expect(headers.get("authorization")).toBe("Bearer re_test");
    expect(headers.get("idempotency-key")).toBe("brief-1");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      from: "The Roy Effect <noreply@theroyeffect.com>",
      to: ["ada@example.com"],
      reply_to: ["rory@theroyeffect.com"],
    });
    expect(body.subject).toBeTruthy();
    expect(body.html).toContain("<html");
    expect(body.text).toBeTruthy();
  });

  it("throws with the status when Resend rejects the email", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({ message: "domain is not verified" }, { status: 403 }),
    );
    await expect(
      sendTemplateEmail("brief-confirmation", "ada@example.com", { templateData }),
    ).rejects.toMatchObject({ name: "EmailSendError", status: 403 });
  });

  it("throws when no API key is configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(sendTemplateEmail("brief-confirmation", "ada@example.com")).rejects.toThrow(
      "RESEND_API_KEY is not configured",
    );
  });

  it("reaches Rory through Cloudflare when there is no API key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const send = vi.fn(async (_message: Record<string, unknown>) => ({ messageId: "1" }));
    vi.stubGlobal("__env__", { EMAIL: { send } });

    expect(canEmail(OWNER_EMAIL)).toBe(true);
    expect(canEmail("ada@example.com")).toBe(false);
    await sendTemplateEmail("brief-notification", OWNER_EMAIL, {
      templateData,
      replyTo: "ada@example.com",
    });
    expect(send.mock.calls[0]![0]).toMatchObject({
      to: OWNER_EMAIL,
      replyTo: "ada@example.com",
      from: { email: "noreply@theroyeffect.com" },
    });
    await expect(sendTemplateEmail("brief-confirmation", "ada@example.com")).rejects.toThrow(
      "RESEND_API_KEY is not configured",
    );
  });
});
