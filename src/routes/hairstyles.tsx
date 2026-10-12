import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { gallery, images, waLink, type Item } from "@/lib/site";
import { seo } from "@/lib/seo";
import { PageHero, WhatsAppIcon, BookingNote } from "@/components/site/Layout";

export const Route = createFileRoute("/hairstyles")({
  head: () => seo(
    "Hairstyle Gallery — Braids, Cornrows & Locs | Alma Bella Juja",
    "Browse knotless braids, cornrows, boho braids, stitch braids, crochet, locs and wig styles. Book any style on WhatsApp.",
    "/hairstyles",
  ),
  component: Gallery,
});

function Gallery() {
  const cats = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<Item | null>(null);
  const shown = cat === "All" ? gallery : gallery.filter((g) => g.category === cat);

  return (
    <>
      <PageHero eyebrow="Hairstyle gallery" title="Find your style." script="Wear it proudly." image={images.boho}
        text="Inspiration for your next appointment. Tap any style to view it larger and book it on WhatsApp." />
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter hairstyles">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary"}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((g) => (
            <figure key={g.name} className="group overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
              <button onClick={() => setOpen(g)} className="block w-full overflow-hidden" aria-label={`View ${g.name} larger`}>
                <img src={g.image} alt={g.description} loading="lazy" width={800} height={1008}
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
              </button>
              <figcaption className="flex items-center justify-between gap-2 p-3">
                <span className="font-serif text-lg">{g.name}</span>
                <a href={waLink({ service: g.name })} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary hover:underline">Book This Style</a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">Gallery images are style inspiration and not photos of specific Alma Bella clients.</p>
      </section>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/80 p-4" onClick={() => setOpen(null)}>
          <div className="relative grid max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-card md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            <img src={open.image} alt={open.description} className="max-h-[60vh] w-full object-cover object-top md:max-h-[90vh]" />
            <div className="flex flex-col justify-center gap-4 p-8">
              <p className="eyebrow">{open.category}</p>
              <h2 className="text-3xl">{open.name}</h2>
              <p className="text-muted-foreground">{open.description}. Contact us for pricing and availability.</p>
              <a href={waLink({ service: open.name })} target="_blank" rel="noopener noreferrer" className="btn-rose"><WhatsAppIcon /> Book This Style</a>
              <BookingNote />
            </div>
            <button onClick={() => setOpen(null)} autoFocus aria-label="Close" className="absolute right-3 top-3 rounded-full bg-card p-2 shadow"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}
    </>
  );
}
