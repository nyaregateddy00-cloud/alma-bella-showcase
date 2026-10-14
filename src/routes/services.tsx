import { createFileRoute } from "@tanstack/react-router";
import { hairServices, images } from "@/lib/site";
import { seo } from "@/lib/seo";
import { PageHero, BookingNote } from "@/components/site/Layout";
import { FilteredGrid } from "@/components/site/ServiceGrid";

export const Route = createFileRoute("/services")({
  head: () => seo(
    "Hair Services in Juja — Knotless, Box Braids & More | Alma Bella",
    "Cornrows, knotless braids, boho and box braids, crochet, stitch braids, locs retouch, twist outs and wig installation next to the JKUAT Main Gate, Juja.",
    "/services",
  ),
  component: () => (
    <>
      <PageHero eyebrow="Hair services" title="Care in every braid." script="All hair types." image={images.knotless}
        text="From classic cornrows to wig installs — choose a service and send us a message to book." />
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <FilteredGrid items={hairServices} group="hair-services" />
        <div className="mt-8"><BookingNote /></div>
      </section>
    </>
  ),
});

