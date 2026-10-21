import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { photosQuery } from "@/lib/photos";
import { CalendarHeart, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { gallery, images, shareWhatsAppInquiry, waLink, type Item } from "@/lib/site";
import { seo } from "@/lib/seo";
import { PageHero, WhatsAppIcon, BookingNote } from "@/components/site/Layout";
import { ManagedImage } from "@/components/site/ManagedImage";
import { useSiteContentItems } from "@/lib/site-content";

export const Route = createFileRoute("/hairstyles")({
  head: () => seo(
    "Beauty Gallery — Braids, Nail Art & More | Alma Bella Juja",
    "Browse braids, cornrows, boho braids, stitch braids, nail art and more. Book a style or beauty service on WhatsApp.",
    "/hairstyles",
  ),
  component: Gallery,
});

function Gallery() {
  const uploaded = useQuery(photosQuery);
  const managedGallery = useSiteContentItems("style-gallery", gallery);
  const all: Item[] = [...(uploaded.data ?? []), ...managedGallery];
  const cats = ["All", ...Array.from(new Set(all.map((g) => g.category)))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<Item | null>(null);
  const [notice, setNotice] = useState<{ name: string; mode: "shared" | "fallback" | "cancelled"; url?: string | undefined } | null>(null);

  async function enquire(item: Item) {
    const result = await shareWhatsAppInquiry(item, { service: item.name, hairstyle: item.name });
    setNotice({ name: item.name, mode: result.mode, url: result.mode === "fallback" ? result.referenceImageUrl : undefined });
  }
  const shown = cat === "All" ? all : all.filter((g) => g.category === cat);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <PageHero eyebrow="Hair & nail gallery" title="Find your style." script="Wear it proudly." image={images.boho}
        text="Inspiration for your next appointment. Browse hairstyles and nail designs, then tap a photo to view it larger and enquire on WhatsApp." />
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter gallery photos">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary"}`}>
              {c}
            </button>
          ))}
        </div>
        {notice && (
          <div role="status" className="mb-6 rounded-xl border border-border bg-secondary p-4 text-sm">
            <p className="font-medium">{notice.mode === "shared" ? `Share ${notice.name} with Alma Bella.` : notice.mode === "cancelled" ? "Photo sharing was cancelled; no inquiry was sent." : `WhatsApp opened with your ${notice.name} inquiry.`}</p>
            {notice.mode === "shared"
              ? <p className="mt-1 text-muted-foreground">Choose WhatsApp in the share sheet and tap Send to send the photo with your inquiry.</p>
              : notice.mode === "fallback" && <p className="mt-1 text-muted-foreground">The WhatsApp message has your style details. Save the photo below and attach it in the chat.</p>}
            {notice.mode === "fallback" && notice.url && <a href={notice.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block break-all font-medium text-primary underline">Open picture</a>}
            <button type="button" onClick={() => setNotice(null)} className="ml-4 text-muted-foreground underline">Dismiss</button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((g, i) => (
            <figure key={`${g.name}-${i}`} className="group overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
              <button onClick={() => setOpen(g)} className="block w-full overflow-hidden" aria-label={`View ${g.name} larger`}>
                <ManagedImage src={g.image} alt={g.description} loading="lazy" width={800} height={1008}
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
              </button>
              <figcaption className="grid gap-2 p-3">
                <span className="font-serif text-lg">{g.name}</span>
                <Link to="/booking" search={{ hairstyle: g.name }} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                  <CalendarHeart className="h-4 w-4" /> Book This Style
                </Link>
                <a href={waLink({ service: g.name, hairstyle: g.name })} onClick={(event) => { event.preventDefault(); void enquire(g); }} className="text-sm font-medium text-foreground/80 hover:text-primary hover:underline">Enquire on WhatsApp</a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">Photos marked as inspiration are example styles; studio-uploaded photos appear first.</p>
      </section>

      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="gallery-dialog-title" aria-describedby="gallery-dialog-description" className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/80 p-4" onClick={() => setOpen(null)}>
          <div className="relative grid max-h-[90vh] max-w-4xl overflow-y-auto rounded-2xl bg-card md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            <ManagedImage src={open.image} alt={open.description} className="max-h-[60vh] w-full object-cover object-top md:max-h-[90vh]" />
            <div className="flex flex-col justify-center gap-4 p-8">
              <p className="eyebrow">{open.category}</p>
              <h2 id="gallery-dialog-title" className="text-3xl">{open.name}</h2>
              <p id="gallery-dialog-description" className="text-muted-foreground">{open.description}. Contact us for pricing and availability.</p>
              <Link to="/booking" search={{ hairstyle: open.name }} className="btn-rose"><CalendarHeart className="h-4 w-4" /> Book This Style</Link>
              <a href={waLink({ service: open.name, hairstyle: open.name })} onClick={(event) => { event.preventDefault(); void enquire(open); }} className="btn-outline-rose"><WhatsAppIcon /> Enquire on WhatsApp</a>
              <BookingNote />
            </div>
            <button type="button" onClick={() => setOpen(null)} autoFocus aria-label="Close image preview" className="absolute right-3 top-3 rounded-full bg-card p-2 shadow"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}
    </>
  );
}
