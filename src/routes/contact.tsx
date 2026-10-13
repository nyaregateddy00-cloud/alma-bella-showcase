import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { MapPin, Phone, Music2 } from "lucide-react";
import { BUSINESS, shareWhatsAppInquiry, waLink, hairServices, kidsStyles, nailServices } from "@/lib/site";
import { seo } from "@/lib/seo";
import { WhatsAppIcon, BookingNote } from "@/components/site/Layout";

export const Route = createFileRoute("/contact")({
  head: () => seo(
    "Contact & Book — Alma Bella Hair Studio, Juja",
    "Call 0796 948 495 or book on WhatsApp. Alma Bella Hair Studio is in Juja, next to the JKUAT Main Gate.",
    "/contact",
  ),
  component: Contact,
});

const allServiceItems = [...hairServices, ...kidsStyles, ...nailServices];
const allServices = allServiceItems.map((s) => s.name);
const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";

function Contact() {
  const [error, setError] = useState("");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim().slice(0, 60);
    const service = String(f.get("service") ?? "");
    const date = String(f.get("date") ?? "");
    const time = String(f.get("time") ?? "");
    const note = String(f.get("note") ?? "").trim().slice(0, 300);
    if (service && !allServices.includes(service)) return setError("Please choose a service from the list.");
    if (date && date < today) return setError("Please choose today or a future date.");
    setError("");
    const selectedService = allServiceItems.find((item) => item.name === service);
    const details = { name: name || undefined, date: date || undefined, time: time || undefined, note: note || undefined };
    if (selectedService) {
      void shareWhatsAppInquiry(selectedService, details);
    } else {
      window.open(waLink(details), "_blank", "noopener,noreferrer");
    }
  }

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

      <form onSubmit={submit} className="rounded-2xl bg-secondary p-7 md:p-9" noValidate>
        <h2 className="text-2xl">Request an appointment</h2>
        <p className="mt-1 text-sm text-muted-foreground">All fields optional — we'll prepare a WhatsApp message for you.</p>
        <div className="mt-6 grid gap-4">
          <label className="text-sm">Your name<input name="name" maxLength={60} className={field} autoComplete="given-name" /></label>
          <label className="text-sm">Service
            <select name="service" className={field} defaultValue="">
              <option value="">Not sure yet</option>
              {allServices.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="text-sm">Preferred date<input type="date" name="date" min={today} className={field} /></label>
            <label className="text-sm">Preferred time<input type="time" name="time" className={field} /></label>
          </div>
          <label className="text-sm">Anything else?<textarea name="note" maxLength={300} rows={3} className={field} /></label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" className="btn-rose"><WhatsAppIcon /> Continue on WhatsApp</button>
          <BookingNote />
        </div>
      </form>
    </section>
  );
}

