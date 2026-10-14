import { createFileRoute } from "@tanstack/react-router";
import { kidsStyles, images } from "@/lib/site";
import { seo } from "@/lib/seo";
import { PageHero, BookingNote } from "@/components/site/Layout";
import { ServiceCard } from "@/components/site/ServiceGrid";
import { useSiteContentItems } from "@/lib/site-content";

function KidsPage() {
  const managedKidsStyles = useSiteContentItems("kids-styles", kidsStyles);
  return (
    <>
      <PageHero eyebrow="Kids' styles" title="Little crowns," script="big smiles." image={images.kids}
        text="Neat, gentle styles your child will love and you'll find easy to maintain. Send us the style and we'll share pricing and times." />
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {managedKidsStyles.map((k) => <ServiceCard key={k.name} item={k} cta="Ask About This Style" />)}
        </div>
        <div className="mt-8"><BookingNote /></div>
      </section>
    </>
  );
}

export const Route = createFileRoute("/kids")({
  head: () => seo(
    "Kids' Hairstyles in Juja — Cornrows & Beaded Braids | Alma Bella",
    "Gentle kids' cornrows, beaded hairstyles and back-to-school styles in Juja. Parents can enquire on WhatsApp.",
    "/kids",
  ),
  component: KidsPage,
});
