import { useState } from "react";
import { ArrowRight, CalendarHeart, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { shareWhatsAppInquiry, waLink, type Item } from "@/lib/site";
import { useSiteContentItems, type SiteContentGroup } from "@/lib/site-content";
import { WhatsAppIcon } from "./Layout";
import { ManagedImage } from "@/components/site/ManagedImage";

export function ServiceCard({ item, cta = "Enquire on WhatsApp" }: { item: Item; cta?: string | undefined }) {
  const [inquiryNotice, setInquiryNotice] = useState<{ mode: "shared" | "fallback" | "cancelled"; imageUrl?: string | undefined } | null>(null);

  async function enquire() {
    const result = await shareWhatsAppInquiry(item, { service: item.name });
    setInquiryNotice({ mode: result.mode, imageUrl: result.mode === "fallback" ? result.referenceImageUrl : undefined });
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border/60">
      <div className="aspect-[4/5] overflow-hidden">
        <ManagedImage src={item.image} alt={`${item.name} — example style`} loading="lazy" width={800} height={1008}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl">{item.name}</h3>
        <p className="mt-1.5 flex-1 text-sm text-muted-foreground">{item.description}</p>
        <p className="mt-3 text-xs font-medium uppercase tracking-wider text-gold">{item.price ?? "Contact us for pricing"}</p>
        <Link to="/booking" search={{ service: item.name }} className="btn-rose mt-4 !py-2 text-sm">
          <CalendarHeart className="h-4 w-4" /> Book This Service
        </Link>
        <a href={waLink({ service: item.name, hairstyle: item.category === "Nails" ? undefined : item.name })} onClick={(event) => { event.preventDefault(); void enquire(); }} className="btn-outline-rose mt-2 !py-2 text-sm">
          <WhatsAppIcon className="h-4 w-4" /> {cta}
        </a>
        {inquiryNotice && <p role="status" className="mt-2 text-xs text-muted-foreground">
          {inquiryNotice.mode === "shared"
            ? "Choose WhatsApp in the share sheet and tap Send to send the photo with your inquiry."
            : inquiryNotice.mode === "cancelled"
              ? "Photo sharing was cancelled; no inquiry was sent."
              : "WhatsApp opened with your inquiry. Open the photo below and attach it in the chat."}
          {inquiryNotice.mode === "fallback" && inquiryNotice.imageUrl && <a href={inquiryNotice.imageUrl} target="_blank" rel="noopener noreferrer" className="ml-1 font-medium text-primary underline">Open photo</a>}
        </p>}
      </div>
    </article>
  );
}

export function FilteredGrid({ items, group, cta }: { items: Item[]; group: SiteContentGroup; cta?: string }) {
  const managedItems = useSiteContentItems(group, items);
  const cats = ["All", ...Array.from(new Set(managedItems.map((i) => i.category)))];
  const [cat, setCat] = useState("All");
  const shown = cat === "All" ? managedItems : managedItems.filter((i) => i.category === cat);
  return (
    <div>
      {cats.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {cats.map((c) => (
            <button type="button" key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary"}`}>
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((i) => <ServiceCard key={i.name} item={i} cta={cta} />)}
      </div>
    </div>
  );
}

export function MiniCard({ item }: { item: Item }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="group overflow-hidden rounded-xl bg-blush text-left">
        <ManagedImage src={item.image} alt={item.name} loading="lazy" width={800} height={1008} className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
        <span className="flex items-center justify-between px-4 py-3 font-serif text-lg">
          {item.name} <ArrowRight className="h-4 w-4 text-primary" />
        </span>
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="signature-service-title" className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/80 p-4" onClick={() => setOpen(false)}>
          <div className="relative grid max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl bg-card sm:grid-cols-2" onClick={(event) => event.stopPropagation()}>
            <ManagedImage src={item.image} alt={item.name} className="h-64 w-full object-cover object-top sm:h-full" />
            <div className="flex flex-col justify-center p-7">
              <p className="eyebrow">{item.category}</p>
              <h2 id="signature-service-title" className="mt-2 text-3xl">{item.name}</h2>
              <p className="mt-3 text-muted-foreground">{item.description}</p>
              <p className="mt-3 text-sm text-gold">Contact us for pricing.</p>
              <Link to="/booking" search={{ service: item.name }} className="btn-rose mt-6"><CalendarHeart className="h-4 w-4" /> Book this service</Link>
            </div>
            <button type="button" onClick={() => setOpen(false)} autoFocus aria-label="Close service details" className="absolute right-3 top-3 rounded-full bg-card p-2 shadow"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}
    </>
  );
}
