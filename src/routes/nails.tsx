import { createFileRoute } from "@tanstack/react-router";
import { nailServices, images } from "@/lib/site";
import { seo } from "@/lib/seo";
import { PageHero, BookingNote } from "@/components/site/Layout";
import { ServiceCard } from "@/components/site/ServiceGrid";
import { useSiteContentItems } from "@/lib/site-content";

function NailsPage() {
  const managedNailServices = useSiteContentItems("nail-services", nailServices);
  return (
    <>
      <PageHero eyebrow="Nail services" title="Polished," script="down to your fingertips." image={images.nails}
        text="Finish your look with clean, beautiful nails. Pick a service and book on WhatsApp." />
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {managedNailServices.map((n) => <ServiceCard key={n.name} item={n} />)}
        </div>
        <div className="mt-8"><BookingNote /></div>
      </section>
    </>
  );
}

export const Route = createFileRoute("/nails")({
  head: () => seo(
    "Nail Services in Juja — Gel, Acrylics & Nail Art | Alma Bella",
    "Manicure, pedicure, gel application, tips, acrylics, builder gel and nail art next to the JKUAT Main Gate, Juja.",
    "/nails",
  ),
  component: NailsPage,
});

