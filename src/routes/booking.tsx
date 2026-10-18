import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CalendarHeart, CheckCircle2, Clock3, Image, MessageCircle, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { photosQuery } from "@/lib/photos";
import { BOOKING_CONFIG, getLatestBookingDate, getNairobiToday, getTimeOptions, isValidPreferredDate } from "@/lib/booking-config";
import { gallery, hairServices, kidsStyles, nailServices, publicReferenceImageUrl, waLink, type Item } from "@/lib/site";
import { seo } from "@/lib/seo";
import { WhatsAppIcon } from "@/components/site/Layout";
import { useSiteContentItems } from "@/lib/site-content";
import { useManagedMediaUrl } from "@/lib/site-media";

type BookingSearch = { service?: string | undefined; hairstyle?: string | undefined };

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): BookingSearch => ({
    service: typeof search["service"] === "string" ? search["service"].slice(0, 120) : undefined,
    hairstyle: typeof search["hairstyle"] === "string" ? search["hairstyle"].slice(0, 120) : undefined,
  }),
  head: () => seo(
    "Book an Appointment — Alma Bella Hair Studio, Juja",
    "Request an appointment for hair, kids' and nail services at Alma Bella Hair Studio. Appointment dates and times are preferences until confirmed by the studio.",
    "/booking",
  ),
  component: BookingPage,
});

type Draft = {
  customerName: string;
  phone: string;
  email: string;
  service: string;
  hairstyle: string;
  preferredDate: string;
  preferredTime: string;
  alternativeDate: string;
  alternativeTime: string;
  notes: string;
};

type SubmittedRequest = Draft & { referenceImageUrl?: string | undefined };

const blankDraft: Draft = {
  customerName: "",
  phone: "",
  email: "",
  service: "",
  hairstyle: "",
  preferredDate: "",
  preferredTime: "",
  alternativeDate: "",
  alternativeTime: "",
  notes: "",
};

const inputClass = "mt-1.5 min-h-12 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";
function BookingPage() {
  const search = Route.useSearch();
  const uploadedPhotos = useQuery(photosQuery);
  const managedHairServices = useSiteContentItems("hair-services", hairServices);
  const managedKidsStyles = useSiteContentItems("kids-styles", kidsStyles);
  const managedNailServices = useSiteContentItems("nail-services", nailServices);
  const managedGallery = useSiteContentItems("style-gallery", gallery);
  const allServices = useMemo(() => new Set([...managedHairServices, ...managedKidsStyles, ...managedNailServices].map((item) => item.name)), [managedHairServices, managedKidsStyles, managedNailServices]);
  const today = getNairobiToday();
  const latestDate = getLatestBookingDate(today);
  const styles: Item[] = useMemo(() => [...(uploadedPhotos.data ?? []), ...managedGallery], [uploadedPhotos.data, managedGallery]);
  const [draft, setDraft] = useState<Draft>(() => ({
    ...blankDraft,
    service: search.service && allServices.has(search.service) ? search.service : "",
    hairstyle: search.hairstyle ?? "",
  }));
  const [error, setError] = useState("");
  const [errorDetail, setErrorDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);
  const [referencePhotoFile, setReferencePhotoFile] = useState<File | null>(null);
  const [referencePhotoLoading, setReferencePhotoLoading] = useState(false);
  const [referencePhotoError, setReferencePhotoError] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | undefined>();
  const preferredTimeOptions = getTimeOptions(draft.preferredDate);
  const alternativeTimeOptions = getTimeOptions(draft.alternativeDate);
  const selectedStyle = styles.find((item) => item.name === draft.hairstyle);
  const selectedService = [...managedHairServices, ...managedKidsStyles, ...managedNailServices].find((item) => item.name === draft.service);
  const referencePhotoItem = selectedStyle ?? selectedService;
  const displayedReferenceImage = useManagedMediaUrl(referencePhotoItem?.image ?? "");
  const referenceImageUrl = referencePhotoItem ? publicReferenceImageUrl(displayedReferenceImage) : undefined;

  useEffect(() => {
    setReferencePhotoFile(null);
    setReferencePhotoError(false);
    if (!displayedReferenceImage) {
      setReferencePhotoLoading(false);
      return;
    }

    const controller = new AbortController();
    setReferencePhotoLoading(true);
    void fetch(displayedReferenceImage, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Photo could not be loaded");
        const blob = await response.blob();
        if (!blob.type.startsWith("image/") || blob.size > 10 * 1024 * 1024) throw new Error("Photo cannot be attached");
        const extension = blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
        const filename = (referencePhotoItem?.name || "service-photo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        setReferencePhotoFile(new File([blob], `${filename}.${extension}`, { type: blob.type }));
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setReferencePhotoError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setReferencePhotoLoading(false);
      });

    return () => controller.abort();
  }, [displayedReferenceImage, referencePhotoItem?.name]);

  useEffect(() => {
    setDraft((current) => ({
      ...current,
      service: search.service && allServices.has(search.service) ? search.service : current.service,
      hairstyle: search.hairstyle ?? current.hairstyle,
    }));
  }, [search.service, search.hairstyle, allServices]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
    setErrorDetail("");
  }

  function validate(): string | null {
    const digits = draft.phone.replace(/\D/g, "");
    if (draft.customerName.trim().length < 2) return "Enter your full name.";
    if (!/^\+?[0-9()\-\s]{7,24}$/.test(draft.phone.trim()) || digits.length < 7 || digits.length > 15) return "Enter a valid phone number so the studio can contact you.";
    if (draft.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) || draft.email.length > 254)) return "Enter a valid email address or leave it blank.";
    if (!allServices.has(draft.service)) return "Choose a service from the list.";
    if (!isValidPreferredDate(draft.preferredDate, today)) return "Choose a preferred date from today onward.";
    if (draft.alternativeDate && !isValidPreferredDate(draft.alternativeDate, today)) return "Choose an alternative date from today onward.";
    if (draft.preferredTime && preferredTimeOptions && !preferredTimeOptions.includes(draft.preferredTime)) return "Choose a preferred time shown for that date.";
    if (draft.alternativeTime && alternativeTimeOptions && !alternativeTimeOptions.includes(draft.alternativeTime)) return "Choose an alternative time shown for that date.";
    if (draft.notes.length > 1000) return "Keep additional notes under 1,000 characters.";
    return null;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setErrorDetail("");
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");
    setErrorDetail("");
    const request = {
      customer_name: draft.customerName.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim() || null,
      service: draft.service,
      hairstyle: draft.hairstyle || null,
      reference_image_url: referenceImageUrl ?? null,
      preferred_date: draft.preferredDate,
      preferred_time: draft.preferredTime || null,
      alternative_date: draft.alternativeDate || null,
      alternative_time: draft.alternativeTime || null,
      notes: draft.notes.trim() || null,
    };

    try {
      const { error: saveError } = await supabase.from("appointment_requests").insert(request);
      if (saveError) {
        setError("We couldn't save your request. Please use WhatsApp below to send your details directly to the studio.");
        setErrorDetail(`${saveError.code ? `${saveError.code}: ` : ""}${saveError.message}`);
        return;
      }
      const savedDraft = { ...draft, customerName: request.customer_name, phone: request.phone, email: request.email ?? "", referenceImageUrl };
      setSubmitted(savedDraft);
    } catch (caught) {
      setError("We couldn't connect to the booking system. Please use WhatsApp below to send your details directly to the studio.");
      setErrorDetail(caught instanceof Error ? caught.message : String(caught));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const whatsappUrl = (value: SubmittedRequest | Draft) => waLink({
    name: value.customerName.trim() || undefined,
    phone: value.phone.trim() || undefined,
    email: value.email.trim() || undefined,
    service: value.service || undefined,
    hairstyle: value.hairstyle || undefined,
    referenceImageUrl: "referenceImageUrl" in value ? value.referenceImageUrl : referenceImageUrl,
    date: value.preferredDate || undefined,
    time: value.preferredTime || undefined,
    alternativeDate: value.alternativeDate || undefined,
    alternativeTime: value.alternativeTime || undefined,
    note: value.notes.trim() || undefined,
  });

  async function sendOnWhatsApp(value: SubmittedRequest | Draft) {
    const url = whatsappUrl(value);
    const imageUrl = "referenceImageUrl" in value ? value.referenceImageUrl : referenceImageUrl;
    setShareMessage("");
    setShareFallbackUrl(undefined);

    const openWhatsAppFallback = () => {
      window.open(url, "_blank", "noopener,noreferrer");
      setShareMessage(imageUrl
        ? "WhatsApp opened with your request. This browser cannot attach the service photo automatically; open the picture, save it, and attach it in the chat."
        : "WhatsApp opened with your appointment request.");
      setShareFallbackUrl(imageUrl);
    };

    if (!imageUrl || !referencePhotoFile) {
      openWhatsAppFallback();
      return;
    }

    const shareData: ShareData = {
      files: [referencePhotoFile],
      title: "Alma Bella appointment request",
      text: new URL(url).searchParams.get("text") ?? "",
    };

    if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function" || !navigator.canShare({ files: [referencePhotoFile] })) {
      openWhatsAppFallback();
      return;
    }

    try {
      await navigator.share(shareData);
      setShareMessage("Your appointment details and service photo were shared.");
    } catch (caught) {
      const cancelled = caught instanceof Error && caught.name === "AbortError";
      setShareMessage(cancelled
        ? "Photo sharing was cancelled. You can still send your request and attach the picture manually in WhatsApp."
        : "The photo could not be shared automatically. Open WhatsApp below and attach the service picture manually.");
      setShareFallbackUrl(imageUrl);
    }
  }

  const summaryRows = [
    ["Name", draft.customerName.trim()],
    ["Phone", draft.phone.trim()],
    ["Email", draft.email.trim()],
    ["Service", draft.service],
    ["Hairstyle", draft.hairstyle],
    ["Preferred date", draft.preferredDate],
    ["Preferred time", draft.preferredTime],
    ["Alternative date", draft.alternativeDate],
    ["Alternative time", draft.alternativeTime],
    ["Notes", draft.notes.trim()],
  ].filter(([, value]) => value);

  return (
    <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">
      <header className="mx-auto mb-9 max-w-2xl text-center">
        <p className="eyebrow">Appointment request</p>
        <h1 className="mt-3 text-4xl font-semibold text-primary md:text-5xl">Let's plan your next look.</h1>
        <p className="mt-4 text-muted-foreground">Share your details and preferred time. The studio will contact you to confirm availability and pricing; your request is not yet a confirmed appointment.</p>
      </header>

      {submitted ? (
        <div className="mx-auto max-w-2xl rounded-2xl bg-secondary p-7 text-center md:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden="true" />
          <h2 className="mt-4 text-3xl">Request received</h2>
          <p className="mt-3 text-muted-foreground">Your appointment request was saved as pending. The studio will review your preferred date and contact you to confirm availability and pricing. You can also send your details and the selected service photo on WhatsApp below.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => void sendOnWhatsApp(submitted)} className="btn-outline-rose"><WhatsAppIcon /> Send request + photo on WhatsApp</button>
            <Link to="/" className="btn-outline-rose">Back to home</Link>
          </div>
          {shareMessage && <div role="status" className="mt-5 rounded-lg border border-border bg-card p-4 text-sm"><p>{shareMessage}</p>{shareFallbackUrl && <><a href={whatsappUrl(submitted)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-semibold text-primary underline"><WhatsAppIcon className="h-4 w-4" /> Open WhatsApp</a><a href={shareFallbackUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-primary underline">Open service picture to save and attach</a></>}</div>}
          <p className="mt-5 text-sm text-muted-foreground">You can also add your own reference picture in the WhatsApp chat.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-6 rounded-2xl bg-secondary p-5 md:p-9">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">Full name <span className="text-primary" aria-hidden="true">*</span>
              <input name="customerName" value={draft.customerName} onChange={(event) => update("customerName", event.target.value)} required maxLength={100} autoComplete="name" className={inputClass} />
            </label>
            <label className="text-sm font-medium">Phone number <span className="text-primary" aria-hidden="true">*</span>
              <input name="phone" type="tel" value={draft.phone} onChange={(event) => update("phone", event.target.value)} required maxLength={24} autoComplete="tel" placeholder="e.g. 0796 948 495" className={inputClass} />
            </label>
            <label className="text-sm font-medium md:col-span-2">Email address <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="email" type="email" value={draft.email} onChange={(event) => update("email", event.target.value)} maxLength={254} autoComplete="email" className={inputClass} />
            </label>
          </div>

          <div className="grid gap-4 border-t border-border/70 pt-6 md:grid-cols-2">
            <label className="text-sm font-medium">Service <span className="text-primary" aria-hidden="true">*</span>
              <select name="service" value={draft.service} onChange={(event) => update("service", event.target.value)} required className={inputClass}>
                <option value="">Choose a service</option>
                <optgroup label="Hair services">{managedHairServices.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</optgroup>
                <optgroup label="Kids' hairstyles">{managedKidsStyles.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</optgroup>
                <optgroup label="Nail services">{managedNailServices.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</optgroup>
              </select>
            </label>
            <label className="text-sm font-medium">Hairstyle reference <span className="font-normal text-muted-foreground">(optional)</span>
              <select name="hairstyle" value={draft.hairstyle} onChange={(event) => update("hairstyle", event.target.value)} className={inputClass}>
                <option value="">No specific style</option>
                {styles.map((item, index) => <option key={`${item.name}-${index}`} value={item.name}>{item.name}</option>)}
              </select>
            </label>
            <div className="flex items-center gap-3 md:col-span-2">
              {referencePhotoItem && <img src={displayedReferenceImage} alt={`${referencePhotoItem.name} service reference`} className="h-16 w-16 rounded-md object-cover" />}
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <Image className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {referencePhotoLoading
                  ? "Preparing the service photo for WhatsApp…"
                  : referencePhotoItem
                    ? referencePhotoError
                      ? "The service photo link will be included; this browser may ask you to attach the picture manually."
                      : "The selected service photo will be attached when you send your request through WhatsApp."
                    : "Choose a service or hairstyle to include its photo with your WhatsApp request."}
              </p>
            </div>
          </div>

          <div className="border-t border-border/70 pt-6">
            <h2 className="flex items-center gap-2 text-xl"><CalendarHeart className="h-5 w-5 text-primary" /> Preferred appointment</h2>
            <p className="mt-1 text-sm text-muted-foreground">Dates and times are preferences only. The studio will confirm what is available.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium">Preferred date <span className="text-primary" aria-hidden="true">*</span>
                <input name="preferredDate" type="date" value={draft.preferredDate} onChange={(event) => update("preferredDate", event.target.value)} min={today} max={latestDate} required className={inputClass} />
              </label>
              <TimeField label="Preferred time" name="preferredTime" value={draft.preferredTime} onChange={(value) => update("preferredTime", value)} options={preferredTimeOptions} />
            </div>
          </div>

          <div className="border-t border-border/70 pt-6">
            <h2 className="flex items-center gap-2 text-xl"><Clock3 className="h-5 w-5 text-primary" /> Alternative preference <span className="text-sm font-normal text-muted-foreground">(optional)</span></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium">Alternative date
                <input name="alternativeDate" type="date" value={draft.alternativeDate} onChange={(event) => update("alternativeDate", event.target.value)} min={today} max={latestDate} className={inputClass} />
              </label>
              <TimeField label="Alternative time" name="alternativeTime" value={draft.alternativeTime} onChange={(value) => update("alternativeTime", value)} options={alternativeTimeOptions} />
            </div>
          </div>

          <label className="border-t border-border/70 pt-6 text-sm font-medium">Additional notes <span className="font-normal text-muted-foreground">(optional)</span>
            <textarea name="notes" value={draft.notes} onChange={(event) => update("notes", event.target.value)} maxLength={1000} rows={4} className={inputClass} placeholder="Anything the studio should know?" />
          </label>

          <section className="rounded-xl border border-border bg-card p-5" aria-label="Appointment request summary">
            <h2 className="text-lg">Review your request</h2>
            {summaryRows.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Your selected details will appear here.</p> : (
              <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                {summaryRows.map(([label, value]) => <div key={label} className="flex flex-col"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>)}
              </dl>
            )}
          </section>

          <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your contact details and request are visible only to studio admins. A request remains pending until the studio confirms it.</p>
          {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-card p-4 text-sm text-destructive"><p>{error}</p>{errorDetail && <details className="mt-2 text-xs"><summary className="cursor-pointer font-medium">Technical details</summary><p className="mt-1 break-words">{errorDetail}</p></details>}<button type="button" onClick={() => void sendOnWhatsApp(draft)} className="mt-2 flex items-center gap-2 font-semibold underline"><WhatsAppIcon className="h-4 w-4" /> Continue on WhatsApp instead</button></div>}
          {shareMessage && <div role="status" className="rounded-lg border border-border bg-card p-4 text-sm"><p>{shareMessage}</p>{shareFallbackUrl && <><a href={whatsappUrl(submitted ?? draft)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-semibold text-primary underline"><WhatsAppIcon className="h-4 w-4" /> Open WhatsApp</a><a href={shareFallbackUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-primary underline">Open service picture to save and attach</a></>}</div>}
          <button type="submit" disabled={busy} className="btn-rose min-h-12 w-full text-base disabled:cursor-wait disabled:opacity-60">
            {busy ? "Submitting request…" : "Submit Appointment Request"}
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <span>Prefer to message the studio?</span>
            <a href={whatsappUrl(draft)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline"><MessageCircle className="h-4 w-4" /> Book via WhatsApp</a>
          </div>
          <p className="text-center text-xs text-muted-foreground">Your request is not a confirmed appointment. WhatsApp opens a prepared message; you need to tap Send there.</p>
        </form>
      )}
      <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-muted-foreground">Africa/Nairobi time zone · Open daily, 8:00 a.m.–9:00 p.m. Times are preferences; the studio will confirm availability.</p>
    </section>
  );
}

function TimeField({ label, name, value, onChange, options }: { label: string; name: string; value: string; onChange: (value: string) => void; options: string[] | null }) {
  if (options === null) {
    return (
      <label className="text-sm font-medium">{label} <span className="font-normal text-muted-foreground">(optional)</span>
        <input name={name} type="time" step={BOOKING_CONFIG.slotIntervalMinutes * 60} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />
      </label>
    );
  }
  if (options.length === 0) {
    return <p className="self-end rounded-lg bg-card p-3 text-sm text-muted-foreground">No studio hours are configured for this date. Add a different preference or contact the studio.</p>;
  }
  return (
    <label className="text-sm font-medium">{label} <span className="font-normal text-muted-foreground">(optional)</span>
      <select name={name} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass}>
        <option value="">Choose a preferred time</option>
        {options.map((time) => <option key={time} value={time}>{time}</option>)}
      </select>
    </label>
  );
}
