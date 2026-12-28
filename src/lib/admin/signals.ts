/**
 * The Signal hub's brain: turns the dashboard's raw lists into the ranked
 * "needs you now" queue, the upcoming-calls list and the headline numbers.
 *
 * Pure and `now`-injectable so the rules are unit-tested instead of being
 * buried inside a React component.
 */
import type { AdminBrief, AdminInquiry, AdminOrder } from "@/utils/admin.functions";
import type { CrmBooking, CrmLead } from "@/utils/crm.functions";
import type { ProjectProposal } from "@/utils/proposals.functions";
import type { OnboardingRun } from "@/utils/onboarding.functions";
import type { FollowupDraft } from "@/utils/automation.functions";

/** The studio runs on Central time; every call time on the hub is shown in it. */
export const STUDIO_TIME_ZONE = "America/Chicago";

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

export type SignalLane = "MONEY" | "LEADS" | "DELIVERY";
export type SignalAccent = "red" | "gold" | "white";

export interface SignalItem {
  id: string;
  lane: SignalLane;
  tag: string;
  age: string;
  amount: string | null;
  accent: SignalAccent;
  title: string;
  body: string;
  action: string;
  target: string;
  /** Lower sorts first. Red (needs a decision) beats gold beats white. */
  rank: number;
}

export interface SignalInput {
  orders: AdminOrder[];
  briefs: AdminBrief[];
  inquiries: AdminInquiry[];
  leads: CrmLead[];
  proposals: ProjectProposal[];
  onboardingRuns: OnboardingRun[];
  drafts: FollowupDraft[];
  unreadChats: number;
}

export interface UpcomingCall {
  bookingId: string;
  leadId: string;
  name: string;
  company: string | null;
  slotStart: string;
  /** "Mon, Dec 29 · 9:00 AM CT" */
  when: string;
  /** "in 3h", "tomorrow", "in 4 days" */
  relative: string;
}

export const formatMoney = (cents: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(cents / 100);

export function ageLabel(value: string | null | undefined, now: number = Date.now()): string {
  if (!value) return "—";
  const ms = now - new Date(value).getTime();
  if (Number.isNaN(ms)) return "—";
  const hours = Math.floor(ms / HOUR_MS);
  if (hours < 1) return "JUST NOW";
  if (hours < 24) return `${hours}H AGO`;
  return `${Math.floor(hours / 24)}D AGO`;
}

const daysSince = (value: string | null | undefined, now: number) =>
  value ? (now - new Date(value).getTime()) / DAY_MS : 0;

/** "Mon, Dec 29 · 9:00 AM CT" in studio time, whatever the browser's zone is. */
export function formatCallTime(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: STUDIO_TIME_ZONE,
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: STUDIO_TIME_ZONE,
  });
  return `${day} · ${time} CT`;
}

/** Calendar date (YYYY-MM-DD) of an instant in studio time. */
const studioDay = (ms: number) =>
  new Date(ms).toLocaleDateString("en-CA", { timeZone: STUDIO_TIME_ZONE });

export function relativeUntil(iso: string, now: number = Date.now()): string {
  const target = new Date(iso).getTime();
  const ms = target - now;
  if (ms < HOUR_MS) return `in ${Math.max(1, Math.round(ms / 60_000))} min`;
  if (studioDay(target) === studioDay(now)) return `in ${Math.round(ms / HOUR_MS)}h`;
  if (studioDay(target) === studioDay(now + DAY_MS)) return "tomorrow";
  return `in ${Math.ceil(ms / DAY_MS)} days`;
}

const isLive = (b: CrmBooking) => b.status !== "cancelled" && b.status !== "completed";

/** Every booked call still ahead, soonest first. */
export function upcomingCalls(leads: CrmLead[], now: number = Date.now()): UpcomingCall[] {
  const calls: UpcomingCall[] = [];
  for (const lead of leads) {
    for (const booking of lead.bookings) {
      if (!isLive(booking)) continue;
      if (new Date(booking.slot_start).getTime() <= now) continue;
      calls.push({
        bookingId: booking.id,
        leadId: lead.id,
        name: booking.full_name || lead.full_name,
        company: lead.company_name,
        slotStart: booking.slot_start,
        when: formatCallTime(booking.slot_start),
        relative: relativeUntil(booking.slot_start, now),
      });
    }
  }
  return calls.sort((a, b) => +new Date(a.slotStart) - +new Date(b.slotStart));
}

const ACCENT_RANK: Record<SignalAccent, number> = { red: 0, gold: 1, white: 2 };

/** Build the action queue: one card per thing that is waiting on Rory. */
export function buildSignals(input: SignalInput, now: number = Date.now()): SignalItem[] {
  const list: Omit<SignalItem, "rank">[] = [];
  const pendingDrafts = input.drafts.filter((d) => d.status === "draft");
  const unreadInquiries = input.inquiries.filter((i) => i.status === "unread");

  for (const run of input.onboardingRuns) {
    if (run.status !== "ready" && run.status !== "failed") continue;
    list.push({
      id: `setup-${run.id}`,
      lane: "DELIVERY",
      tag: run.status === "failed" ? "SETUP FAILED" : "NEW PURCHASE",
      age: ageLabel(run.created_at, now),
      amount: formatMoney(run.amount_cents, run.currency),
      accent: run.status === "failed" ? "red" : "gold",
      title: run.client_name || run.client_email,
      body:
        run.status === "failed"
          ? `Automatic setup failed for ${run.product_name ?? "this purchase"}. Re-run it or set the project up by hand.`
          : `${run.product_name ?? "New purchase"}: kickoff plan drafted and waiting for your approval.`,
      action: run.status === "failed" ? "FIX SETUP" : "APPROVE SETUP",
      target: "SETUP",
    });
  }

  // Calls that already happened but were never marked done: wrap them up while
  // the conversation is fresh.
  for (const lead of input.leads) {
    const past = lead.bookings.find(
      (b) => b.status === "scheduled" && new Date(b.slot_start).getTime() <= now,
    );
    if (!past) continue;
    list.push({
      id: `wrapup-${past.id}`,
      lane: "LEADS",
      tag: "CALL TO WRAP UP",
      age: ageLabel(past.slot_start, now),
      amount: null,
      accent: "red",
      title: lead.full_name + (lead.company_name ? ` · ${lead.company_name}` : ""),
      body: `Discovery call on ${formatCallTime(past.slot_start)} is still marked scheduled. Mark it done and send the proposal.`,
      action: "OPEN PIPELINE",
      target: "PIPELINE",
    });
  }

  const callbacks = input.leads.flatMap((lead) =>
    lead.followups.filter((f) => f.status === "open").map((f) => ({ lead, f })),
  );
  if (callbacks.length > 0) {
    const first = callbacks[0]!;
    list.push({
      id: "callbacks",
      lane: "LEADS",
      tag: "CALLBACK REQUESTED",
      age: ageLabel(first.f.created_at, now),
      amount: String(callbacks.length),
      accent: "red",
      title: `${callbacks.length} callback${callbacks.length === 1 ? "" : "s"} requested`,
      body: `Latest: ${first.lead.full_name} (${first.f.reason}). Call back while they're expecting you.`,
      action: "OPEN PIPELINE",
      target: "PIPELINE",
    });
  }

  const audits = input.leads.flatMap((lead) =>
    lead.audits.filter((a) => a.status === "audit_in_progress").map((a) => ({ lead, a })),
  );
  if (audits.length > 0) {
    const oldest = [...audits].sort(
      (x, y) => +new Date(x.a.created_at) - +new Date(y.a.created_at),
    )[0]!;
    list.push({
      id: "audits",
      lane: "DELIVERY",
      tag: "FREE AUDIT OWED",
      age: ageLabel(oldest.a.created_at, now),
      amount: String(audits.length),
      accent: daysSince(oldest.a.created_at, now) >= 2 ? "red" : "gold",
      title: `${audits.length} free audit${audits.length === 1 ? "" : "s"} to deliver`,
      body: `Oldest: ${oldest.a.website_url} for ${oldest.lead.full_name}. Promised audits are your best warm leads.`,
      action: "OPEN PIPELINE",
      target: "PIPELINE",
    });
  }

  for (const order of input.orders) {
    if (order.balance_due_cents > 0 && order.balance_status !== "paid") {
      list.push({
        id: `balance-${order.id}`,
        lane: "MONEY",
        tag: "BALANCE DUE",
        age: ageLabel(order.created_at, now),
        amount: formatMoney(order.balance_due_cents, order.currency),
        accent: "white",
        title: order.customer_name || order.customer_email || "Commission",
        body: `${order.product_name ?? "Commission"}: the remaining balance is still open. Send the invoice when the work is ready.`,
        action: "OPEN COMMISSION",
        target: "PROJECTS",
      });
    }
  }

  for (const proposal of input.proposals) {
    if (proposal.status !== "sent" && proposal.status !== "viewed") continue;
    if (daysSince(proposal.created_at, now) < 3) continue;
    list.push({
      id: `proposal-${proposal.id}`,
      lane: "MONEY",
      tag: proposal.status === "viewed" ? "VIEWED, NOT SIGNED" : "UNSIGNED PROPOSAL",
      age: ageLabel(proposal.created_at, now),
      amount: formatMoney(proposal.total_price_cents),
      accent: "gold",
      title: `${proposal.client_name}: ${proposal.project_title}`,
      body: `Sent ${Math.round(daysSince(proposal.created_at, now))} days ago and still unsigned. Time for a nudge.`,
      action: "OPEN PROPOSAL",
      target: "PROPOSALS",
    });
  }

  if (unreadInquiries.length > 0) {
    const first = unreadInquiries[0]!;
    list.push({
      id: "inquiries",
      lane: "LEADS",
      tag: "UNREAD LEADS",
      age: ageLabel(first.created_at, now),
      amount: String(unreadInquiries.length),
      accent: "red",
      title: `${unreadInquiries.length} new enquir${unreadInquiries.length === 1 ? "y" : "ies"}`,
      body: `Latest from ${first.name}${first.company ? ` · ${first.company}` : ""}. Reply while it's warm.`,
      action: "OPEN LEADS",
      target: "INQUIRIES",
    });
  }

  // Briefs that arrived recently and were never moved past "received".
  const orderedEmails = new Set(
    input.orders.map((o) => o.customer_email?.toLowerCase()).filter(Boolean) as string[],
  );
  const newBriefs = input.briefs.filter(
    (b) =>
      (!b.project_status || b.project_status === "brief_received") &&
      !b.stripe_session_id &&
      !orderedEmails.has(b.email.toLowerCase()) &&
      daysSince(b.created_at, now) <= 14,
  );
  if (newBriefs.length > 0) {
    const first = newBriefs[0]!;
    list.push({
      id: "briefs",
      lane: "LEADS",
      tag: "NEW PROJECT BRIEF",
      age: ageLabel(first.created_at, now),
      amount: String(newBriefs.length),
      accent: "gold",
      title: `${newBriefs.length} project brief${newBriefs.length === 1 ? "" : "s"} to review`,
      body: `Latest: ${first.name} (${first.project_type}). Turn it into a proposal in one click.`,
      action: "OPEN BRIEFS",
      target: "INQUIRIES",
    });
  }

  if (input.unreadChats > 0) {
    list.push({
      id: "chats",
      lane: "LEADS",
      tag: "WEBSITE CHAT",
      age: "LIVE",
      amount: String(input.unreadChats),
      accent: "red",
      title: `${input.unreadChats} unread chat${input.unreadChats === 1 ? "" : "s"}`,
      body: "Someone messaged through the site widget and hasn't had a reply yet.",
      action: "OPEN CHAT",
      target: "CHATS",
    });
  }

  const calls = upcomingCalls(input.leads, now);
  if (calls.length > 0) {
    const next = calls[0]!;
    const soon = new Date(next.slotStart).getTime() - now < DAY_MS;
    list.push({
      id: "bookings",
      lane: "LEADS",
      tag: "CALLS BOOKED",
      age: next.relative.toUpperCase(),
      amount: String(calls.length),
      accent: soon ? "red" : "gold",
      title: `Next call: ${next.name}${next.company ? ` · ${next.company}` : ""}`,
      body: `${next.when}. ${calls.length > 1 ? `${calls.length - 1} more booked after that. ` : ""}Review their notes before the call.`,
      action: "OPEN PIPELINE",
      target: "PIPELINE",
    });
  }

  if (pendingDrafts.length > 0) {
    list.push({
      id: "drafts",
      lane: "LEADS",
      tag: "DRAFTS WAITING",
      age: ageLabel(pendingDrafts[0]!.created_at, now),
      amount: String(pendingDrafts.length),
      accent: "gold",
      title: `${pendingDrafts.length} follow-up draft${pendingDrafts.length === 1 ? "" : "s"} ready`,
      body: "Written for you overnight. Read, tweak if needed, approve to send.",
      action: "REVIEW DRAFTS",
      target: "AUTOPILOT",
    });
  }

  // Stable sort: urgency first, original (domain) order within a tier.
  return list
    .map((item, index) => ({ ...item, rank: ACCENT_RANK[item.accent] * 1000 + index }))
    .sort((a, b) => a.rank - b.rank);
}

export interface HubNumbers {
  collectedThisMonthCents: number;
  openBalanceCents: number;
  newLeads7d: number;
}

/**
 * Headline numbers. One definition each, shared by every view. New leads count
 * every source: voice/CRM leads, site enquiries (contact + free audit) and briefs.
 */
export function hubNumbers(
  orders: AdminOrder[],
  leads: CrmLead[],
  inquiries: AdminInquiry[],
  briefs: AdminBrief[],
  now: number = Date.now(),
): HubNumbers {
  const month = new Date(now).toLocaleDateString("en-CA", {
    timeZone: STUDIO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  });
  const collectedThisMonthCents = orders
    .filter(
      (o) =>
        o.payment_status === "paid" &&
        new Date(o.created_at).toLocaleDateString("en-CA", {
          timeZone: STUDIO_TIME_ZONE,
          year: "numeric",
          month: "2-digit",
        }) === month,
    )
    .reduce((sum, o) => sum + o.amount_total - (o.amount_refunded ?? 0), 0);

  const openBalanceCents = orders
    .filter((o) => o.balance_due_cents > 0 && o.balance_status !== "paid")
    .reduce((sum, o) => sum + o.balance_due_cents, 0);

  const recent = (iso: string) => daysSince(iso, now) <= 7;
  const newLeads7d =
    leads.filter((l) => recent(l.created_at)).length +
    inquiries.filter((i) => recent(i.created_at)).length +
    briefs.filter((b) => recent(b.created_at)).length;

  return { collectedThisMonthCents, openBalanceCents, newLeads7d };
}
