import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Calendar, Check, Clock, Loader2, User } from "lucide-react";
import { toast } from "sonner";
import { getDiscoveryAvailability, bookDiscoveryCall } from "@/utils/booking.functions";
import { SmsConsent } from "@/components/SmsConsent";

interface Slot {
  slot_start: string;
  spoken: string;
}

interface BookingResult {
  spoken_time: string;
  time_zone: string;
}

function formatDayLabel(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "America/Chicago",
  }).format(new Date(iso));
}

function formatTimeLabel(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Chicago",
  }).format(new Date(iso));
}

function groupByDay(slots: Slot[]): Record<string, Slot[]> {
  return slots.reduce(
    (acc, slot) => {
      const key = slot.slot_start.slice(0, 10);
      if (!acc[key]) acc[key] = [];
      acc[key].push(slot);
      return acc;
    },
    {} as Record<string, Slot[]>,
  );
}

const FIELD_LABEL = "block text-sm font-semibold text-white";
const FIELD =
  "mt-2 block min-h-12 w-full border border-white/50 bg-[var(--ground-sunk)] px-3.5 py-3 text-base font-normal text-white focus:border-[#ff5647] focus:outline-2 focus:-outline-offset-2 focus:outline-[#ff5647]";

const countLabel = (count: number) => `${count} ${count === 1 ? "slot" : "slots"}`;

export function BookingCalendar() {
  const fetchAvailability = useServerFn(getDiscoveryAvailability);
  const bookCall = useServerFn(bookDiscoveryCall);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["discovery-availability"],
    queryFn: () => fetchAvailability({ data: { count: 3 } }),
  });

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [result, setResult] = useState<BookingResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [smsService, setSmsService] = useState(false);
  const [smsMarketing, setSmsMarketing] = useState(false);

  useEffect(() => {
    const first = data?.slots?.[0];
    if (first) {
      setSelectedDay(first.slot_start.slice(0, 10));
    }
  }, [data]);

  const slotsByDay = useMemo(() => groupByDay(data?.slots ?? []), [data]);
  const days = useMemo(() => Object.keys(slotsByDay).sort(), [slotsByDay]);
  const daySlots = selectedDay ? (slotsByDay[selectedDay] ?? []) : [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSlot || submitting) return;

    const fd = new FormData(e.currentTarget);
    const full_name = String(fd.get("full_name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();

    if (!full_name || !email) {
      toast.error("Please add your name and email");
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookCall({
        data: {
          full_name,
          email,
          phone: String(fd.get("phone") ?? "").trim(),
          notes: String(fd.get("notes") ?? "").trim(),
          slot_start: selectedSlot,
          time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          smsService,
          smsMarketing,
        },
      });
      setResult({ spoken_time: res.spoken_time, time_zone: res.time_zone });
    } catch (err) {
      const message = err instanceof Error ? err.message : "That booking could not be completed.";
      toast.error(message);
      setSelectedSlot(null);
      void refetch();
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="border border-white/10 bg-white/[0.02] p-8 text-center md:p-12">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-[#ff5647]/10">
          <Check className="size-8 text-[#ff5647]" />
        </div>
        <h3 className="font-display text-2xl text-white md:text-3xl">You&apos;re booked</h3>
        <p className="mx-auto mt-3 max-w-md font-mono text-sm leading-relaxed text-white/70">
          A confirmation email is on its way. Your discovery call is set for{" "}
          <strong className="text-white">{result.spoken_time}</strong> ({result.time_zone}).
        </p>
        <a
          href="/brief"
          className="mt-6 inline-flex items-center gap-2 min-h-11 border border-[#ff5647] px-6 py-3 font-mono text-xs tracking-widest text-white transition-colors hover:bg-[#ff5647] hover:text-black"
        >
          Complete your intake <ArrowLeft className="size-3 rotate-180" />
        </a>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-white/60">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading available times...
      </div>
    );
  }

  if (error || !data || data.slots.length === 0) {
    return (
      <div className="border border-white/10 bg-white/[0.02] p-8 text-center">
        <p className="font-mono text-sm text-white/70">
          No available slots right now. Please reach out directly and I&apos;ll find a time.
        </p>
        <a
          href="mailto:rory@theroyeffect.com"
          className="mt-4 inline-block font-mono text-xs text-[#ff5647] underline"
        >
          rory@theroyeffect.com
        </a>
      </div>
    );
  }

  return (
    <div className="border border-white/10 bg-white/[0.02] p-5 md:p-8">
      <div className="mb-6 flex items-center gap-3">
        <Calendar className="size-5 text-[#ff5647]" />
        <h2 className="font-display text-xl text-white">Pick a time</h2>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {days.map((day) => {
          const active = selectedDay === day;
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedDay(day);
                setSelectedSlot(null);
              }}
              className={`border px-3 py-3 text-left transition-all ${
                active
                  ? "border-[#ff5647] bg-[#ff5647] text-[var(--ground)]"
                  : "border-white/10 bg-white/[0.02] text-white/80 hover:border-white/40 hover:text-white"
              }`}
            >
              <span className="block font-mono text-[11px] uppercase tracking-wider">
                {formatDayLabel(day + "T00:00:00")}
              </span>
              <span className="block font-mono text-xs font-semibold">
                {countLabel(slotsByDay[day]?.length ?? 0)}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {selectedDay && (
          <motion.div
            key={selectedDay}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-8"
          >
            <div className="mb-3 flex items-center gap-2 font-mono text-xs tracking-widest text-white/70">
              <Clock className="size-3" />
              AVAILABLE TIMES
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {daySlots.map((slot) => {
                const active = selectedSlot === slot.slot_start;
                return (
                  <button
                    key={slot.slot_start}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSlot(slot.slot_start)}
                    className={`border px-3 py-3 font-mono text-xs transition-all ${
                      active
                        ? "border-[#ff5647] bg-[#ff5647] text-[var(--ground)]"
                        : "border-white/10 bg-white/[0.02] text-white/80 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {formatTimeLabel(slot.slot_start)}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedSlot && (
          <motion.form
            key="form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="space-y-4 overflow-hidden border-t border-white/10 pt-6"
          >
            <div className="mb-4 flex items-center gap-2 font-mono text-xs tracking-widest text-[#ff5647]">
              <User className="size-3" />
              YOUR DETAILS
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label className={FIELD_LABEL}>
                Full name
                <input
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  className={FIELD}
                />
              </label>
              <label className={FIELD_LABEL}>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={255}
                  className={FIELD}
                />
              </label>
            </div>
            <label className={FIELD_LABEL}>
              Phone (optional)
              <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={FIELD} />
            </label>
            <label className={FIELD_LABEL}>
              What would you like to discuss? (optional)
              <textarea name="notes" rows={3} maxLength={2000} className={FIELD} />
            </label>
            <SmsConsent
              smsService={smsService}
              smsMarketing={smsMarketing}
              onChange={(field, value) =>
                field === "smsService" ? setSmsService(value) : setSmsMarketing(value)
              }
            />

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 min-h-12 bg-[#ff5647] px-6 py-3 font-mono text-xs font-bold tracking-widest text-[var(--ground)] transition-colors hover:bg-[var(--ink)] disabled:opacity-50"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : null} CONFIRM MY CALL
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
