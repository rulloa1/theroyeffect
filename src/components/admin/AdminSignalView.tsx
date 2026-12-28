import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, RefreshCw } from "lucide-react";
import type { AdminBrief, AdminInquiry, AdminOrder } from "@/utils/admin.functions";
import type { CrmLead } from "@/utils/crm.functions";
import type { ProjectProposal } from "@/utils/proposals.functions";
import type { OnboardingRun } from "@/utils/onboarding.functions";
import type { FollowupDraft } from "@/utils/automation.functions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildSignals,
  upcomingCalls,
  type SignalAccent,
  type SignalLane,
} from "@/lib/admin/signals";

export type { SignalLane } from "@/lib/admin/signals";

export interface SignalTarget {
  view: string;
}

const accentText: Record<SignalAccent, string> = {
  red: "text-primary",
  gold: "text-[var(--gold)]",
  white: "text-foreground",
};

const accentBorder: Record<SignalAccent, string> = {
  red: "border-primary/40",
  gold: "border-[var(--gold)]/40",
  white: "border-border",
};

/* Snoozes survive a refresh for a day, then the item comes back on its own. */
const SNOOZE_KEY = "tre-admin-snoozed";
const SNOOZE_MS = 24 * 3_600_000;

function readSnoozes(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = JSON.parse(window.localStorage.getItem(SNOOZE_KEY) ?? "{}") as Record<
      string,
      number
    >;
    const now = Date.now();
    return Object.fromEntries(Object.entries(raw).filter(([, until]) => until > now));
  } catch {
    return {};
  }
}

export interface AdminSignalViewProps {
  orders: AdminOrder[];
  briefs: AdminBrief[];
  inquiries: AdminInquiry[];
  leads: CrmLead[];
  proposals: ProjectProposal[];
  onboardingRuns: OnboardingRun[];
  drafts: FollowupDraft[];
  unreadChats: number;
  /** True until the first load of the data the queue is built from. */
  loading: boolean;
  /** Human names of the sources that failed to load, e.g. "Lead pipeline". */
  failedSources: string[];
  onRetry: () => void;
  onNavigate: (view: string) => void;
  onRunAutopilot: () => void;
  autopilotBusy: boolean;
}

export function AdminSignalView({
  orders,
  briefs,
  inquiries,
  leads,
  proposals,
  onboardingRuns,
  drafts,
  unreadChats,
  loading,
  failedSources,
  onRetry,
  onNavigate,
  onRunAutopilot,
  autopilotBusy,
}: AdminSignalViewProps) {
  const [lane, setLane] = useState<SignalLane | "ALL">("ALL");
  const [snoozed, setSnoozed] = useState<Record<string, number>>({});

  useEffect(() => setSnoozed(readSnoozes()), []);

  const snooze = (id: string) => {
    const next = { ...readSnoozes(), [id]: Date.now() + SNOOZE_MS };
    setSnoozed(next);
    try {
      window.localStorage.setItem(SNOOZE_KEY, JSON.stringify(next));
    } catch {
      /* private mode: the snooze just lasts for this visit */
    }
  };

  const unsnoozeAll = () => {
    setSnoozed({});
    try {
      window.localStorage.removeItem(SNOOZE_KEY);
    } catch {
      /* ignore */
    }
  };

  const pendingDrafts = useMemo(() => drafts.filter((d) => d.status === "draft"), [drafts]);

  const signals = useMemo(
    () =>
      buildSignals({
        orders,
        briefs,
        inquiries,
        leads,
        proposals,
        onboardingRuns,
        drafts,
        unreadChats,
      }),
    [orders, briefs, inquiries, leads, proposals, onboardingRuns, drafts, unreadChats],
  );

  const calls = useMemo(() => upcomingCalls(leads).slice(0, 5), [leads]);

  const active = signals.filter((s) => !snoozed[s.id]);
  const visible = active.filter((s) => lane === "ALL" || s.lane === lane);
  const snoozedCount = signals.length - active.length;
  const laneCount = (l: SignalLane | "ALL") =>
    l === "ALL" ? active.length : active.filter((s) => s.lane === l).length;

  const chips: (SignalLane | "ALL")[] = ["ALL", "MONEY", "LEADS", "DELIVERY"];
  const chipLabel = { ALL: "All", MONEY: "Money", LEADS: "Leads", DELIVERY: "Delivery" } as const;

  return (
    <div className="admin-signal grid gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-0">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <h2 className="font-display text-2xl font-semibold text-foreground">Action queue</h2>
          <div className="ml-auto flex flex-wrap gap-1" aria-label="Filter action queue">
            {chips.map((chip) => (
              <Button
                key={chip}
                type="button"
                onClick={() => setLane(chip)}
                aria-pressed={lane === chip}
                variant="ghost"
                className={`min-h-10 rounded-sm border px-3 py-2 font-sans text-xs font-semibold transition-colors ${
                  lane === chip
                    ? "border-border bg-foreground text-background hover:bg-foreground/90 hover:text-background"
                    : "border-transparent text-foreground/65 hover:border-border hover:bg-card hover:text-foreground"
                }`}
              >
                {chipLabel[chip]}
                {!loading && laneCount(chip) > 0 && (
                  <span className="ml-1.5 font-mono text-[10px] opacity-70">
                    {laneCount(chip)}
                  </span>
                )}
              </Button>
            ))}
          </div>
        </div>

        {failedSources.length > 0 && (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-start gap-3 rounded-sm border border-amber-400/40 bg-amber-400/[0.06] p-4"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <p className="min-w-0 flex-1 text-sm leading-relaxed text-foreground/85">
              Couldn't load {failedSources.join(", ")}. This queue may be missing items until it
              loads.
            </p>
            <Button
              type="button"
              onClick={onRetry}
              variant="outline"
              className="min-h-9 rounded-sm border-border bg-transparent px-3 text-xs font-semibold"
            >
              <RefreshCw className="size-3.5" /> Try again
            </Button>
          </div>
        )}

        {loading &&
          [0, 1, 2].map((i) => (
            <div key={i} className="mb-3 rounded-sm border border-border bg-card p-5 md:p-6">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="mt-4 h-6 w-2/3" />
              <Skeleton className="mt-3 h-4 w-full max-w-md" />
            </div>
          ))}

        {!loading &&
          visible.map((signal) => (
            <article
              key={signal.id}
              className={`mb-3 rounded-sm border bg-card p-5 md:p-6 ${accentBorder[signal.accent]}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`font-mono text-[11px] font-semibold ${accentText[signal.accent]}`}
                >
                  {signal.tag}
                </span>
                <span className="font-mono text-[11px] text-foreground/60">{signal.age}</span>
                {signal.amount && (
                  <span className={`ml-auto font-display text-2xl ${accentText[signal.accent]}`}>
                    {signal.amount}
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-foreground md:text-2xl">
                {signal.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75">
                {signal.body}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => onNavigate(signal.target)}
                  className="min-h-10 rounded-sm bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {signal.action}
                </Button>
                <Button
                  type="button"
                  onClick={() => snooze(signal.id)}
                  variant="outline"
                  className="min-h-10 rounded-sm border-border bg-transparent px-4 text-xs font-semibold text-foreground/75 hover:bg-muted hover:text-foreground"
                >
                  Snooze 1 day
                </Button>
              </div>
            </article>
          ))}

        {!loading && visible.length === 0 && (
          <div className="rounded-sm border border-dashed border-border bg-card/40 px-6 py-14 text-center">
            <p className="font-display text-2xl text-foreground">
              {failedSources.length > 0 ? "Nothing to show yet" : "Queue clear"}
            </p>
            <p className="mt-2 text-sm text-foreground/70">
              {failedSources.length > 0
                ? "Some data didn't load, so this may not be the full picture."
                : lane === "ALL"
                  ? "Nothing needs you right now."
                  : "Nothing needs you in this filter."}
            </p>
          </div>
        )}

        {!loading && snoozedCount > 0 && (
          <button
            type="button"
            onClick={unsnoozeAll}
            className="mt-2 self-start font-mono text-[11px] text-foreground/60 underline-offset-4 hover:text-foreground hover:underline"
          >
            {snoozedCount} snoozed · show again
          </button>
        )}
      </div>

      <aside className="flex min-w-0 flex-col gap-0">
        <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-semibold text-foreground">
          <CalendarClock className="size-5 text-[var(--gold)]" /> Coming up
        </h2>
        {loading ? (
          <div className="border-t border-border py-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-28" />
          </div>
        ) : calls.length === 0 ? (
          <div className="border-t border-border py-4 text-sm text-foreground/65">
            No calls booked. New bookings from the site land here.
          </div>
        ) : (
          <ul>
            {calls.map((call) => (
              <li key={call.bookingId} className="border-t border-border py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {call.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--gold)]">
                    {call.relative}
                  </span>
                </div>
                <span className="mt-1 block text-xs text-foreground/65">
                  {call.when}
                  {call.company ? ` · ${call.company}` : ""}
                </span>
              </li>
            ))}
            <li className="border-t border-border pt-3">
              <button
                type="button"
                onClick={() => onNavigate("PIPELINE")}
                className="font-mono text-[11px] text-foreground/60 underline-offset-4 hover:text-foreground hover:underline"
              >
                All calls in the pipeline →
              </button>
            </li>
          </ul>
        )}

        <div className="mt-6 rounded-sm border border-[var(--gold)]/30 bg-[var(--gold)]/[0.05] p-5">
          <span className="font-display text-base font-semibold text-[var(--gold)]">Autopilot</span>
          <p className="mt-2 text-sm leading-relaxed text-foreground/75">
            {pendingDrafts.length > 0
              ? `${pendingDrafts.length} follow-up draft${pendingDrafts.length === 1 ? "" : "s"} waiting. Approve in one pass.`
              : "No drafts waiting. Run a scan to look for quiet leads."}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button
              type="button"
              onClick={() => onNavigate("AUTOPILOT")}
              className="min-h-10 w-full rounded-sm bg-[var(--gold)] px-4 text-xs font-semibold text-background hover:bg-[var(--gold)]/90"
            >
              {pendingDrafts.length > 0
                ? `REVIEW ${pendingDrafts.length} DRAFTS`
                : "OPEN AUTOPILOT"}
            </Button>
            <Button
              type="button"
              onClick={onRunAutopilot}
              disabled={autopilotBusy}
              variant="outline"
              className="min-h-10 w-full rounded-sm border-border bg-transparent px-4 text-xs font-semibold text-foreground/75 hover:bg-muted hover:text-foreground"
            >
              {autopilotBusy ? "SCANNING…" : "RUN SCAN NOW"}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}
