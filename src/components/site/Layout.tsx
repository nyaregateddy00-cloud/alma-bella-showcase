import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, MapPin, Phone, CalendarHeart, Heart, Scissors, Star } from "lucide-react";
import { BUSINESS, waLink } from "@/lib/site";
import { ManagedImage } from "@/components/site/ManagedImage";

const nav = [
  { to: "/", label: "Home" },
  { to: "/hairstyles", label: "Hairstyles" },
  { to: "/services", label: "Hair Services" },
  { to: "/kids", label: "Kids' Styles" },
  { to: "/nails", label: "Nails" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex flex-col leading-none" aria-label="Alma Bella Hair Studio home">
      <span className="font-serif text-3xl font-semibold text-primary">
        Alma <span className="script text-4xl text-foreground">Bella</span>
      </span>
      <span className="mt-0.5 text-[0.6rem] tracking-[0.4em] text-foreground/80">— HAIR STUDIO —</span>
    </Link>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 1 1 7.99 4.42zm8.02-17.45A11.3 11.3 0 0 0 12.04.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.67L.62 23.25l5.63-1.48a11.3 11.3 0 0 0 5.78 1.47h.01c6.24 0 11.32-5.08 11.33-11.33 0-3.03-1.18-5.87-3.31-8.01z" />
    </svg>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="border-b-2 border-transparent py-1 text-[0.95rem] text-foreground/80 transition-colors hover:text-primary"
              activeProps={{ className: "!border-primary !text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link to="/booking" className="btn-rose hidden !py-2.5 text-sm sm:inline-flex">
          <CalendarHeart className="h-4 w-4" /> Book Appointment
        </Link>
        <button type="button" className="rounded-full p-2 text-foreground transition-colors hover:bg-secondary hover:text-primary lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="border-t border-border bg-background px-5 pb-6 lg:hidden" aria-label="Mobile">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }}
              className="block border-b border-border/60 py-3 font-serif text-lg" activeProps={{ className: "text-primary" }}>
              {n.label}
            </Link>
          ))}
          <Link to="/booking" onClick={() => setOpen(false)} className="btn-rose mt-5 w-full">
            <CalendarHeart className="h-4 w-4" /> Book Appointment
          </Link>
          <a href={`tel:${BUSINESS.phoneTel}`} className="btn-outline-rose mt-3 w-full"><Phone className="h-4 w-4" /> Call {BUSINESS.phoneDisplay}</a>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="script mt-4 text-3xl text-primary">The beauty of your hair is care.</p>
          <p className="mt-2 text-sm text-muted-foreground">Look Good. Feel Good. Be You.</p>
        </div>
        <div>
          <h3 className="mb-3 text-lg">Explore</h3>
          <ul className="space-y-2 text-sm">
            {nav.map((n) => <li key={n.to}><Link to={n.to} className="hover:text-primary">{n.label}</Link></li>)}
          <li><Link to="/booking-status" className="hover:text-primary">Check booking status</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-lg">Visit us</h3>
          <ul className="space-y-3 text-sm">
            <li><a href={BUSINESS.directionsUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-primary"><MapPin className="h-4 w-4 shrink-0 text-primary" />{BUSINESS.location}, Kenya</a></li>
            <li><a href={`tel:${BUSINESS.phoneTel}`} className="flex gap-2 hover:text-primary"><Phone className="h-4 w-4 text-primary" />{BUSINESS.phoneDisplay}</a></li>
            <li><a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-primary"><WhatsAppIcon className="h-4 w-4 text-primary" />WhatsApp us</a></li>
            <li><a href={BUSINESS.tiktokUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">TikTok: {BUSINESS.tiktok}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-muted-foreground">
          <span className="flex flex-wrap gap-5">
            <span className="flex items-center gap-1.5"><Scissors className="h-3.5 w-3.5 text-primary" />All Hair Types</span>
            <span className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-primary" />All Beauties</span>
            <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-primary" />All Welcome</span>
          </span>
          <span>© {new Date().getFullYear()} Alma Bella Hair Studio</span>
        </div>
      </div>
    </footer>
  );
}

function FloatingWhatsApp() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <a href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat with Alma Bella on WhatsApp"
      className={`fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg transition-transform hover:scale-105 ${pathname === "/booking" ? "hidden md:flex" : ""}`}
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}>
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main>{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export function PageHero({ eyebrow, title, script, text, image }: { eyebrow: string; title: string; script?: string; text: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-secondary">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold text-primary md:text-6xl">{title}</h1>
          {script && <p className="script mt-1 text-5xl text-foreground md:text-6xl">{script}</p>}
          <p className="mt-5 max-w-md text-lg text-muted-foreground">{text}</p>
        </div>
        {image && (
          <ManagedImage src={image} alt="" width={800} height={1008} className="hidden h-80 w-full rounded-2xl object-cover object-top md:block" />
        )}
      </div>
    </section>
  );
}

export function BookingNote() {
  return <p className="text-xs text-muted-foreground">WhatsApp opens with your enquiry prepared. The studio must confirm availability and pricing; sending an enquiry does not confirm an appointment.</p>;
}
