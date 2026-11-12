import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { CalendarHeart, CheckCircle2, Clock3, Search, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBookingStatus, type PublicBookingStatusDetails } from "@/lib/booking-status.functions";
import { isBookingStatusToken, normalizeBookingStatusToken } from "@/lib/booking-status";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/booking-status")({
  head: () => seo(
    "Check Booking Status — Alma Bella Hair Studio, Juja",
    "Privately check the latest status of your Alma Bella Hair Studio appointment request.",
    "/booking-status",
  ),
  component: BookingStatusPage,
});

const statusDetails: Record<PublicBookingStatusDetails["status"], { label: string; message: string }> = {
  pending: {
    label: "Awaiting review",
    message: "Your request is saved. The studio will contact you after reviewing your preferred date and time.",
  },
  confirmed: {
    label: "Confirmed",
    message: "The studio has confirmed your appointment. Please contact the studio if you need to discuss your visit.",
  },
  declined: {
    label: "Not available",
    message: "The studio could not accommodate this request. Please contact the studio to discuss another date.",
  },
  completed: {
    label: "Completed",
    message: "This appointment has been marked as completed by the studio.",
  },
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "long",
    timeZone: "Africa/Nairobi",
  }).format(new Date(`${value}T12:00:00+03:00`));
}

function BookingStatusPage() {
  const checkStatus = useServerFn(getBookingStatus);
  const [token, setToken] = useState("");
  const [request, setRequest] = useState<PublicBookingStatusDetails | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fragmentToken = window.location.hash.slice(1);
    if (isBookingStatusToken(fragmentToken)) setToken(normalizeBookingStatusToken(fragmentToken));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedToken = normalizeBookingStatusToken(token);
    setRequest(null);
    setError("");

    if (!isBookingStatusToken(normalizedToken)) {
      setError("Enter the 64-character private status code from your booking confirmation.");
      return;
    }

    setLoading(true);
    try {
      const result = await checkStatus({ data: { token: normalizedToken } });
      if (!result.request) {
        setError("We couldn't find a request for that code. Check it and try again.");
        return;
      }
      setRequest(result.request);
    } catch {
      setError("We couldn't check your request right now. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  }

  const currentStatus = request ? statusDetails[request.status] : null;
  const StatusIcon = request?.status === "confirmed"
    ? CheckCircle2
    : request?.status === "declined"
      ? XCircle
      : request?.status === "completed"
        ? CheckCircle2
        : Clock3;

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <header className="mb-9 text-center">
        <p className="eyebrow">Your appointment</p>
        <h1 className="mt-3 text-4xl font-semibold text-primary md:text-5xl">Check booking status.</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Enter the private status code shown after you submitted your request. Only someone with that code can view its progress.
        </p>
      </header>

      <form onSubmit={submit} className="grid gap-4 border-y border-border py-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="text-sm font-medium" htmlFor="booking-status-code">
          Private status code
          <Input
            id="booking-status-code"
            name="bookingStatusCode"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            maxLength={64}
            placeholder="64-character code"
            className="mt-1.5 h-12 font-mono text-sm"
            aria-describedby={error ? "booking-status-error" : "booking-status-help"}
          />
          <span id="booking-status-help" className="mt-1.5 block text-xs font-normal text-muted-foreground">Your code is private. Alma Bella will never ask you to share it.</span>
        </label>
        <Button type="submit" disabled={loading} className="h-12">
          <Search aria-hidden="true" /> {loading ? "Checking…" : "Check status"}
        </Button>
      </form>

      {error && <p id="booking-status-error" role="alert" className="mt-5 text-sm text-destructive">{error}</p>}

      {request && currentStatus && (
        <section className="mt-8 border-t-4 border-primary py-6" aria-live="polite" aria-labelledby="request-status-title">
          <div className="flex items-start gap-4">
            <StatusIcon className="mt-1 h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="eyebrow">Request status</p>
              <h2 id="request-status-title" className="mt-1 text-3xl font-semibold">{currentStatus.label}</h2>
              <p className="mt-2 text-muted-foreground">{currentStatus.message}</p>
            </div>
          </div>
          <dl className="mt-7 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarHeart className="h-4 w-4" /> Service</dt>
              <dd className="mt-1 font-medium">{request.service}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarHeart className="h-4 w-4" /> Preferred date</dt>
              <dd className="mt-1 font-medium">{formatDate(request.preferredDate)}{request.preferredTime ? ` · ${request.preferredTime}` : ""}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Request received</dt>
              <dd className="mt-1 font-medium">{formatDate(request.createdAt.slice(0, 10))}</dd>
            </div>
          </dl>
        </section>
      )}

      <p className="mt-8 flex items-start gap-2 border-t border-border pt-5 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        This page never displays your name, phone number, email, notes, or reference pictures.
      </p>
    </section>
  );
}