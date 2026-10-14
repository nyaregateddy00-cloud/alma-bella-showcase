import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { images, values, waLink } from "@/lib/site";
import { seo } from "@/lib/seo";
import { WhatsAppIcon } from "@/components/site/Layout";
import { ManagedImage } from "@/components/site/ManagedImage";

export const Route = createFileRoute("/about")({
  head: () => seo(
    "About Alma Bella Hair Studio — Hair & Beauty in Juja",
    "A welcoming hair and beauty studio in Juja, next to the JKUAT Main Gate, focused on professional braiding, care and customer satisfaction.",
    "/about",
  ),
  component: About,
});

function About() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div className="grid grid-cols-2 gap-4">
        <ManagedImage src={images.cornrows} alt="Neat cornrows in side profile" width={800} height={1008} className="aspect-[4/5] w-full rounded-2xl object-cover" />
        <ManagedImage src={images.boho} alt="Boho braids" loading="lazy" width={800} height={1008} className="mt-12 aspect-[4/5] w-full rounded-2xl object-cover" />
      </div>
      <div>
        <p className="eyebrow">About Alma Bella</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">The beauty of your hair <span className="text-primary">is care.</span></h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Alma Bella Hair Studio is a hair and beauty studio in Juja, next to the JKUAT Main Gate. We focus on professional braiding,
          neat styling and beauty services — delivered in a clean, comfortable space where every client feels welcome.
        </p>
        <p className="mt-4 text-muted-foreground">
          Whatever your hair type and whatever look you have in mind, we take the time to listen, care for your hair, and make sure
          you leave feeling confident.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {values.map((v) => <li key={v} className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" />{v}</li>)}
        </ul>
        <p className="script mt-8 text-4xl text-primary">Look Good. Feel Good. Be You.</p>
        <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-rose mt-6"><WhatsAppIcon /> Chat with us on WhatsApp</a>
      </div>
    </section>
  );
}

