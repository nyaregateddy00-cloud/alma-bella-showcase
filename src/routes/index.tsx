import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarHeart, MapPin, Phone, Heart, Sparkles, MessageCircle, Smile } from "lucide-react";
import { BUSINESS, images, hairServices, kidsStyles, nailServices, gallery, type Item } from "@/lib/site";
import { seo } from "@/lib/seo";
import { MiniCard } from "@/components/site/ServiceGrid";
import { BookingNote } from "@/components/site/Layout";
import { ManagedImage } from "@/components/site/ManagedImage";
import { useSiteContentItems } from "@/lib/site-content";

export const Route = createFileRoute("/")({
  head: () => seo(
    "Alma Bella Hair Studio | Braids & Hair Salon in Juja, near JKUAT Main Gate",
    "Expert braiding, knotless braids, cornrows, kids' styles and nail services in Juja, next to the JKUAT Main Gate. Book easily on WhatsApp.",
    "/",
  ),
  component: Home,
});

const whyUs = [
  { icon: MessageCircle, title: "Great communication", text: "We listen first, so your style turns out the way you pictured it." },
  { icon: Heart, title: "Affordable prices", text: "Beautiful hair that respects your budget. Ask us for a quote." },
  { icon: Sparkles, title: "Neat & comfortable", text: "A clean, calm salon where you can relax while we work." },
  { icon: Smile, title: "Your satisfaction", text: "We care about how you look and how you feel leaving our chair." },
];

function Home() {
  const managedHairServices = useSiteContentItems("hair-services", hairServices);
  const managedNailServices = useSiteContentItems("nail-services", nailServices);
  const managedGallery = useSiteContentItems("style-gallery", gallery);
  const signature: Item[] = [...managedHairServices.slice(0, 5), { ...managedNailServices[6]!, name: "Nails" }];
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <ManagedImage src={images.hero} alt="Woman with cornrows styled into a long braided ponytail" width={1600} height={1008} fetchPriority="high" decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/0 md:via-background/70" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-32">
          <div className="max-w-xl">
            <p className="eyebrow flex items-center gap-4"><span className="h-px w-10 bg-gold" />Alma Bella Hair Studio</p>
            <h1 className="mt-5 text-5xl font-bold leading-none text-primary md:text-7xl">Beautiful Hair.</h1>
            <p className="script mt-1 text-6xl leading-tight text-foreground md:text-8xl">Beautiful You.</p>
            <p className="mt-6 max-w-md text-lg text-foreground/85">
              Expert braiding and beauty services in Juja, next to the JKUAT Main Gate. Look good, feel good, be you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/hairstyles" className="btn-rose">Explore Hairstyles <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/booking" className="btn-outline-rose bg-background/60">
                Book Your Appointment <CalendarHeart className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Signature services */}
      <section className="mx-auto max-w-7xl px-5 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl md:text-4xl">Our Signature Services</h2>
          <p className="eyebrow">Premium styles × Professional care × Always you</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {signature.map((s) => <MiniCard key={s.name} item={s} />)}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-around gap-4 rounded-xl bg-blush px-6 py-5">
          <span className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />{BUSINESS.location}</span>
          <a href={`tel:${BUSINESS.phoneTel}`} className="flex items-center gap-2 text-lg hover:text-primary"><Phone className="h-5 w-5 text-primary" />{BUSINESS.phoneDisplay}</a>
          <span className="script text-3xl text-foreground">Your Hair <span className="text-primary">♥</span> Our Passion</span>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Style inspiration</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Find your next look</h2>
          </div>
          <Link to="/hairstyles" className="flex items-center gap-2 text-primary hover:underline">View full gallery <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {managedGallery.slice(2, 10).map((g, i) => (
            <Link to="/hairstyles" key={g.name} className={`overflow-hidden rounded-xl ${i === 0 ? "md:row-span-2" : ""}`}>
              <ManagedImage src={g.image} alt={g.description} loading="lazy" width={800} height={1008}
                className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      {/* Kids + Nails */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pt-24 md:grid-cols-2">
        {[
          { to: "/kids" as const, img: images.kids, eyebrow: "For the little ones", title: "Kids' Hairstyles", text: `Gentle cornrows, beaded styles and back-to-school looks — ${kidsStyles.length} parent-favourite options.` },
          { to: "/nails" as const, img: images.nails, eyebrow: "Finish the look", title: "Nail Services", text: "Manicures, pedicures, gel, acrylics, builder gel and nail art." },
        ].map((b) => (
          <Link key={b.to} to={b.to} className="group grid overflow-hidden rounded-2xl bg-card ring-1 ring-border/60 sm:grid-cols-2">
            <ManagedImage src={b.img} alt="" loading="lazy" width={800} height={1008} className="h-64 w-full object-cover object-top sm:h-full" />
            <div className="flex flex-col justify-center p-7">
              <p className="eyebrow">{b.eyebrow}</p>
              <h2 className="mt-2 text-3xl">{b.title}</h2>
              <p className="mt-3 text-muted-foreground">{b.text}</p>
              <span className="mt-5 flex items-center gap-2 text-primary">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>
        ))}
      </section>

      {/* Why us */}
      <section className="mx-auto max-w-7xl px-5 pt-24 text-center">
        <p className="script text-4xl text-primary">The beauty of your hair is care.</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Why choose Alma Bella</h2>
        <div className="mt-10 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
          {whyUs.map((w) => (
            <div key={w.title} className="rounded-xl border border-border bg-card p-6">
              <w.icon className="h-7 w-7 text-primary" />
              <h3 className="mt-4 text-xl">{w.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 eyebrow">All hair types · All beauties · All welcome</p>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pt-24">
        <div className="grid items-center gap-8 rounded-2xl bg-secondary p-8 md:grid-cols-[1fr_auto] md:p-12">
          <div>
            <p className="eyebrow">Ready for a new look?</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Book your appointment today</h2>
            <p className="mt-3 text-muted-foreground">Quality styles. Friendly service. Convenient location in Juja, next to the JKUAT Main Gate.</p>
            <div className="mt-3"><BookingNote /></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/booking" className="btn-rose"><CalendarHeart className="h-4 w-4" /> Book Appointment</Link>
            <a href={BUSINESS.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-rose"><MapPin className="h-4 w-4" /> Directions</a>
          </div>
        </div>
      </section>
    </>
  );
}
