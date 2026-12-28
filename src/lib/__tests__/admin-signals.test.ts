import { describe, expect, it } from "vitest";
import {
  buildSignals,
  formatCallTime,
  hubNumbers,
  relativeUntil,
  upcomingCalls,
  type SignalInput,
} from "@/lib/admin/signals";
import type { AdminBrief, AdminInquiry, AdminOrder } from "@/utils/admin.functions";
import type { CrmLead } from "@/utils/crm.functions";

// Sun Dec 28 2026, 9:00 AM Central (15:00 UTC).
const NOW = Date.parse("2026-12-28T15:00:00Z");
const hoursFromNow = (h: number) => new Date(NOW + h * 3_600_000).toISOString();

const lead = (overrides: Partial<CrmLead> = {}): CrmLead => ({
  id: "lead-1",
  full_name: "Jordan Lee",
  company_name: "Lee Roofing",
  email: "jordan@example.com",
  phone: null,
  website_url: null,
  project_type: "website",
  primary_goal: null,
  timeline: null,
  budget_range: null,
  notes: null,
  consent_to_follow_up: true,
  stage: "new",
  source: "website",
  created_at: hoursFromNow(-24),
  updated_at: hoursFromNow(-24),
  bookings: [],
  audits: [],
  followups: [],
  ...overrides,
});

const booking = (
  id: string,
  slotStart: string,
  status = "scheduled",
  fullName = "Jordan Lee",
) => ({
  id,
  slot_start: slotStart,
  slot_end: slotStart,
  time_zone: "America/Chicago",
  status,
  full_name: fullName,
  email: "jordan@example.com",
  phone: null,
});

const empty: SignalInput = {
  orders: [],
  briefs: [],
  inquiries: [],
  leads: [],
  proposals: [],
  onboardingRuns: [],
  drafts: [],
  unreadChats: 0,
};

describe("formatCallTime", () => {
  it("shows studio (Central) time regardless of the machine's zone", () => {
    expect(formatCallTime("2026-12-29T15:00:00Z")).toBe("Tue, Dec 29 · 9:00 AM CT");
  });
});

describe("relativeUntil", () => {
  it("uses hours today, 'tomorrow' for the next studio day, days after that", () => {
    expect(relativeUntil(hoursFromNow(3), NOW)).toBe("in 3h");
    expect(relativeUntil(hoursFromNow(24), NOW)).toBe("tomorrow");
    expect(relativeUntil(hoursFromNow(24 * 4), NOW)).toBe("in 4 days");
    expect(relativeUntil(hoursFromNow(0.25), NOW)).toBe("in 15 min");
  });
});

describe("upcomingCalls", () => {
  it("lists only future, live calls, soonest first", () => {
    const leads = [
      lead({
        id: "a",
        bookings: [
          booking("late", hoursFromNow(48)),
          booking("past", hoursFromNow(-2)),
          booking("cancelled", hoursFromNow(5), "cancelled"),
        ],
      }),
      lead({ id: "b", full_name: "Sam Ortiz", bookings: [booking("soon", hoursFromNow(4))] }),
    ];
    const calls = upcomingCalls(leads, NOW);
    expect(calls.map((c) => c.bookingId)).toEqual(["soon", "late"]);
  });
});

describe("buildSignals", () => {
  it("is empty when nothing is waiting", () => {
    expect(buildSignals(empty, NOW)).toEqual([]);
  });

  it("flags past calls still marked scheduled, ahead of calmer items", () => {
    const signals = buildSignals(
      {
        ...empty,
        leads: [lead({ bookings: [booking("b1", hoursFromNow(-30))] })],
        drafts: [
          {
            id: "d1",
            status: "draft",
            created_at: hoursFromNow(-1),
          } as SignalInput["drafts"][number],
        ],
      },
      NOW,
    );
    expect(signals[0]!.id).toBe("wrapup-b1");
    expect(signals[0]!.accent).toBe("red");
    expect(signals.map((s) => s.id)).toContain("drafts");
  });

  it("surfaces owed free audits and open callbacks", () => {
    const signals = buildSignals(
      {
        ...empty,
        leads: [
          lead({
            audits: [
              {
                id: "a1",
                website_url: "leeroofing.com",
                primary_bottleneck: null,
                status: "audit_in_progress",
                created_at: hoursFromNow(-72),
              },
            ],
            followups: [
              {
                id: "f1",
                reason: "wants pricing",
                urgency: "high",
                summary: "",
                status: "open",
                created_at: hoursFromNow(-3),
              },
            ],
          }),
        ],
      },
      NOW,
    );
    const ids = signals.map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(["audits", "callbacks"]));
    expect(signals.find((s) => s.id === "audits")!.accent).toBe("red");
  });

  it("names the soonest booked call with its time", () => {
    const signals = buildSignals(
      {
        ...empty,
        leads: [
          lead({
            id: "x",
            full_name: "Later Person",
            bookings: [booking("l", hoursFromNow(72), "scheduled", "Later Person")],
          }),
          lead({
            id: "y",
            full_name: "Soon Person",
            bookings: [booking("s", hoursFromNow(6), "scheduled", "Soon Person")],
          }),
        ],
      },
      NOW,
    );
    const calls = signals.find((s) => s.id === "bookings")!;
    expect(calls.title).toContain("Soon Person");
    expect(calls.body).toContain("CT");
    expect(calls.accent).toBe("red");
  });

  it("only counts recent briefs that haven't become paid projects", () => {
    const brief = (id: string, created: string, extra: Partial<AdminBrief> = {}) =>
      ({
        id,
        name: "Ana",
        email: `${id}@example.com`,
        company: null,
        project_type: "Website",
        goals: "",
        audience: null,
        deliverables: null,
        references_links: null,
        budget: null,
        timeline: null,
        extra: null,
        pdf_path: null,
        stripe_session_id: null,
        created_at: created,
        ...extra,
      }) as AdminBrief;
    const signals = buildSignals(
      {
        ...empty,
        briefs: [
          brief("fresh", hoursFromNow(-5)),
          brief("old", hoursFromNow(-24 * 30)),
          brief("paid", hoursFromNow(-5), { stripe_session_id: "cs_1" }),
        ],
      },
      NOW,
    );
    expect(signals.find((s) => s.id === "briefs")!.amount).toBe("1");
  });
});

describe("hubNumbers", () => {
  it("nets refunds for this month and sums open balances once", () => {
    const order = (o: Partial<AdminOrder>) =>
      ({
        id: "o",
        stripe_session_id: "cs",
        customer_email: null,
        customer_name: null,
        product_name: null,
        amount_total: 0,
        currency: "usd",
        payment_status: "paid",
        purchase_kind: "one_time",
        is_deposit: false,
        balance_due_cents: 0,
        balance_status: "none",
        balance_invoice_url: null,
        amount_refunded: 0,
        created_at: hoursFromNow(-48),
        ...o,
      }) as AdminOrder;
    const inquiry = { created_at: hoursFromNow(-10), status: "unread" } as AdminInquiry;
    const n = hubNumbers(
      [
        order({ amount_total: 250_000, amount_refunded: 50_000 }),
        order({ amount_total: 100_000, created_at: "2026-11-02T15:00:00Z" }),
        order({ balance_due_cents: 300_000, balance_status: "pending" }),
        order({ balance_due_cents: 99_000, balance_status: "paid" }),
      ],
      [lead()],
      [inquiry],
      [],
      NOW,
    );
    expect(n.collectedThisMonthCents).toBe(200_000);
    expect(n.openBalanceCents).toBe(300_000);
    expect(n.newLeads7d).toBe(2);
  });
});
