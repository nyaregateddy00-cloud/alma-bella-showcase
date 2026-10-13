import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarHeart, MapPin, Phone, Music2 } from "lucide-react";
import { BUSINESS, waLink } from "@/lib/site";
import { seo } from "@/lib/seo";
import { WhatsAppIcon } from "@/components/site/Layout";

export const Route = createFileRoute("/contact")({
  head: () => seo(
    "Contact & Book — Alma Bella Hair Studio, Juja",
    "Call 0796 948 495 or book on WhatsApp. Alma Bella Hair Studio is in Juja, next to the JKUAT Main Gate.",
    "/contact",
  ),
  component: Contact,
});

function Contact() {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div>
        <p className="eyebrow">Contact & location</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Come say <span className="script text-6xl text-primary">hello</span></h1>
        <p className="mt-4 text-muted-foreground">We're in {BUSINESS.location}. Message us on WhatsApp to book or ask about pricing.</p>
        <ul className="mt-8 space-y-5">
          <li className="flex gap-3"><MapPin className="mt-1 h-5 w-5 text-primary" /><div><p className="font-medium">{BUSINESS.name}</p><p className="text-muted-foreground">{BUSINESS.location}, Kenya</p></div></li>
          <li><a href={`tel:${BUSINESS.phoneTel}`} className="flex gap-3 hover:text-primary"><Phone className="h-5 w-5 text-primary" />{BUSINESS.phoneDisplay}</a></li>
          <li><a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-primary"><WhatsAppIcon className="h-5 w-5 text-primary" />+254 796 948 495</a></li>
          <li><a href={BUSINESS.tiktokUrl} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-primary"><Music2 className="h-5 w-5 text-primary" />TikTok: {BUSINESS.tiktok}</a></li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`tel:${BUSINESS.phoneTel}`} className="btn-outline-rose"><Phone className="h-4 w-4" /> Call us</a>
          <a href={BUSINESS.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-rose"><MapPin className="h-4 w-4" /> Get directions</a>
        </div>
      </div>

      <section className="rounded-2xl bg-secondary p-7 md:p-9">
        <p className="eyebrow">Appointments</p>
        <h2 className="mt-2 text-2xl">Tell us what you have in mind</h2>
        <p className="mt-3 text-muted-foreground">Share your contact details, choose a service, and leave a preferred date and time. Your request stays pending until the studio confirms it.</p>
        <Link to="/booking" className="btn-rose mt-6 w-full"><CalendarHeart className="h-4 w-4" /> Request an appointment</Link>
        <p className="mt-5 text-center text-sm text-muted-foreground">Prefer a quick message?</p>
        <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-outline-rose mt-2 w-full"><WhatsAppIcon /> Book via WhatsApp</a>
      </section>
    </section>
  );
}
