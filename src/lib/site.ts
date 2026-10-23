const hero = "https://images.pexels.com/photos/15576674/pexels-photo-15576674.jpeg?auto=compress&cs=tinysrgb&w=1600";
const knotless = "/knotless-braids.jpeg";
const cornrows = "/cornrows.jpeg";
const nails = "/nails-tortoiseshell.jpeg";
const boho = "/boho-braids.jpeg";
const stitch = "/stitch-braids.jpeg";
const kids = "https://images.pexels.com/photos/32437465/pexels-photo-32437465.jpeg?auto=compress&cs=tinysrgb&w=1400";
const locs = "https://images.pexels.com/photos/9522866/pexels-photo-9522866.jpeg?auto=compress&cs=tinysrgb&w=1400";
const box = "https://images.pexels.com/photos/10398045/pexels-photo-10398045.jpeg?auto=compress&cs=tinysrgb&w=1400";
const twist = "https://images.pexels.com/photos/36868177/pexels-photo-36868177.jpeg?auto=compress&cs=tinysrgb&w=1400";
const wig = "/wig-install-sleek-side-part.jpeg";
const crochet = "/crochet-curls-voluminous.jpeg";

export const images = { hero, knotless, cornrows, nails, boho, stitch, kids, locs, box, twist, wig, crochet };

export const BUSINESS = {
  name: "Alma Bella Hair Studio",
  websiteUrl: "https://alma-bella-showcase.lovable.app",
  location: "Juja, near the Jomo Kenyatta University of Agriculture and Technology Main Gate",
  phoneDisplay: "0796 948 495",
  phoneTel: "+254796948495",
  whatsapp: "254796948495",
  tiktok: "@almabellahairstudio",
  tiktokUrl: "https://www.tiktok.com/@almabellahairstudio",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("Alma Bella Hair Studio, near Jomo Kenyatta University of Agriculture and Technology Main Gate, Juja, Kenya"),
};

export type WhatsAppDetails = {
  service?: string | undefined;
  hairstyle?: string | undefined;
  referenceImageUrl?: string | undefined;
  name?: string | undefined;
  phone?: string | undefined;
  email?: string | undefined;
  date?: string | undefined;
  time?: string | undefined;
  alternativeDate?: string | undefined;
  alternativeTime?: string | undefined;
  note?: string | undefined;
};

/** Build the text body used for a WhatsApp click-to-chat enquiry. */
function whatsappMessage(opts: WhatsAppDetails = {}) {
  const lines = ["Hello Alma Bella Hair Studio! 👋💕", ""];
  lines.push(opts.service || opts.hairstyle ? "I would like to enquire about booking an appointment." : "I would like to book an appointment.");
  if (opts.name) lines.push(`Name: ${opts.name}`);
  if (opts.phone) lines.push(`Phone: ${opts.phone}`);
  if (opts.email) lines.push(`Email: ${opts.email}`);
  if (opts.service) lines.push(`Service: ${opts.service}`);
  if (opts.hairstyle) lines.push(`Hairstyle: ${opts.hairstyle}`);
  if (opts.referenceImageUrl) lines.push(`Reference picture: ${opts.referenceImageUrl}`);
  if (opts.date) lines.push(`Preferred date: ${opts.date}`);
  if (opts.time) lines.push(`Preferred time: ${opts.time}`);
  if (opts.alternativeDate) lines.push(`Alternative date: ${opts.alternativeDate}`);
  if (opts.alternativeTime) lines.push(`Alternative time: ${opts.alternativeTime}`);
  if (opts.note) lines.push(`Additional notes: ${opts.note}`);
  lines.push("", "Please let me know your availability and pricing. This is a request, not a confirmed appointment.", "", "Thank you! ❤️");
  return lines.join("\n");
}

/** Build a WhatsApp click-to-chat URL; the customer still taps Send in WhatsApp. */
export function waLink(opts: WhatsAppDetails = {}) {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(whatsappMessage(opts))}`;
}

export type Item = { name: string; category: string; image: string; description: string; price?: string };

/** Return a stable, public URL for a reference image when one is available. */
export function publicReferenceImageUrl(image: string): string | undefined {
  try {
    // Resolve bundled images against the public website address so the link
    // works for the studio, not just inside the current preview session.
    const base = BUSINESS.websiteUrl;
    const url = new URL(image, base);
    const isPexels = url.hostname === "images.pexels.com";
    const isSupabaseStorage = url.hostname.endsWith(".supabase.co") && url.pathname.includes("/storage/v1/object/");
    return url.protocol === "https:" && (isPexels || isSupabaseStorage || (url.origin === base && /^\/[^/]+\.(jpe?g|png|webp)$/i.test(url.pathname))) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Share the selected style photo with its inquiry details, falling back to a prepared WhatsApp chat. */
/** Open a direct WhatsApp chat with Alma Bella and include the selected style details. */
export function openWhatsAppUrl(url: string) {
  const tab = window.open(url, "_blank", "noopener,noreferrer");
  if (!tab) window.location.href = url;
}

/** Fetch an image as a shareable file; returns undefined when it can't be loaded. */
export async function imageFile(image: string, name: string): Promise<File | undefined> {
  try {
    const res = await fetch(image);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/")) return undefined;
    const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
    return new File([blob], `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "style"}.${ext}`, { type: blob.type });
  } catch {
    return undefined;
  }
}

/** Mobile: share the photo + text via the native share sheet (choose WhatsApp). Otherwise open WhatsApp with text. */
export async function shareWhatsAppInquiry(item: Pick<Item, "name" | "image" | "category">, details: Omit<WhatsAppDetails, "referenceImageUrl"> = {}) {
  const canShareFiles = typeof navigator.share === "function" && typeof navigator.canShare === "function"
    && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (canShareFiles) {
    const file = await imageFile(item.image, item.name);
    const text = whatsappMessage({ ...details, service: details.service ?? item.name, hairstyle: details.hairstyle ?? (item.category === "Nails" ? undefined : item.name) });
    if (file && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text, title: "Alma Bella enquiry" });
        return { mode: "shared" as const, referenceImageUrl: undefined };
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return { mode: "cancelled" as const, referenceImageUrl: undefined };
      }
    }
  }
  return openInquiryFallback(item, details);
}

function openInquiryFallback(item: Pick<Item, "name" | "image" | "category">, details: Omit<WhatsAppDetails, "referenceImageUrl">) {
  const referenceImageUrl = publicReferenceImageUrl(item.image);
  const opts: WhatsAppDetails = {
    ...details,
    service: details.service ?? item.name,
    hairstyle: details.hairstyle ?? (item.category === "Nails" ? undefined : item.name),
  };
  const whatsappUrl = waLink(opts);

  if (!referenceImageUrl || typeof navigator.share !== "function" || typeof navigator.canShare !== "function") {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    return { mode: "fallback" as const, referenceImageUrl };
  }

  // Reserve a tab in the click handler so a later WhatsApp fallback is not blocked
  // after the reference photo has been fetched.
  const whatsappTab = window.open("about:blank", "_blank");
  const openWhatsAppFallback = () => {
    if (whatsappTab && !whatsappTab.closed) whatsappTab.location.href = whatsappUrl;
    else window.location.assign(whatsappUrl);
    return { mode: "fallback" as const, referenceImageUrl };
  };

  try {
    const response = await fetch(referenceImageUrl);
    if (!response.ok) throw new Error("Reference photo could not be loaded");
    const blob = await response.blob();
    if (!blob.type.startsWith("image/") || blob.size > 10 * 1024 * 1024) throw new Error("Reference photo cannot be shared");
    const extension = blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
    const filename = item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "alma-bella-style";
    const file = new File([blob], `${filename}.${extension}`, { type: blob.type });
    const shareData: ShareData = { files: [file], title: `Alma Bella ${item.name} inquiry`, text: new URL(whatsappUrl).searchParams.get("text") ?? "" };
    if (navigator.canShare({ files: [file] })) {
      await navigator.share(shareData);
      whatsappTab?.close();
      return { mode: "shared" as const };
    }
  } catch (caught) {
    if (caught instanceof Error && caught.name === "AbortError") {
      whatsappTab?.close();
      return { mode: "cancelled" as const };
    }
  }

  return openWhatsAppFallback();
}

// Prices are intentionally omitted until verified by the studio.
export const hairServices: Item[] = [
  { name: "Cornrows", category: "Braids", image: cornrows, description: "Clean, precise parts in straight-back or creative patterns." },
  { name: "Knotless Braids", category: "Braids", image: knotless, description: "Lightweight, natural-looking braids with less tension at the root." },
  { name: "Boho Braids", category: "Braids", image: boho, description: "Soft, romantic braids finished with flowing curly strands." },
  { name: "Box Braids", category: "Braids", image: box, description: "Timeless, versatile braids in the size and length you love." },
  { name: "Stitch Braids", category: "Braids", image: stitch, description: "Bold feed-in braids with crisp, stitched detailing." },
  { name: "Crochet", category: "Protective", image: crochet, description: "Quick, full and bouncy curls installed with care." },
  { name: "Protective Hairstyles", category: "Protective", image: box, description: "Styles that rest and protect your natural hair." },
  { name: "Dreadlocks Retouch", category: "Natural", image: locs, description: "Neat root retouching to keep your locs fresh." },
  { name: "Twist Outs", category: "Natural", image: twist, description: "Defined, voluminous natural texture." },
  { name: "Wig Installation", category: "Wigs", image: wig, description: "Secure, natural-looking wig installs and styling." },
];

export const gallery: Item[] = [
  { name: "Cornrows", category: "Cornrows", image: cornrows, description: "Feed-in cornrows with gold accents" },
  { name: "Braided Bun Updo", category: "Cornrows", image: "/braided-bun-updo.jpeg", description: "Neat cornrows swept into a full braided bun" },
  { name: "Cornrow Ponytail", category: "Cornrows", image: hero, description: "Cornrows swept into a long braided ponytail" },
  { name: "Knotless Braids", category: "Knotless Braids", image: knotless, description: "Long, medium knotless braids" },
  { name: "Long Knotless Braids", category: "Knotless Braids", image: "/long-knotless-braids.jpeg", description: "Long knotless braids with clean parts" },
  { name: "Boho Braids", category: "Boho Braids", image: boho, description: "Boho braids with curly strands" },
  { name: "Boho Braids with Copper Curls", category: "Boho Braids", image: "/boho-braids-copper.jpeg", description: "Boho braids finished with warm copper curls" },
  { name: "Box Braids", category: "Box Braids", image: box, description: "Box braids styled in a high bun" },
  { name: "Stitch Braids", category: "Stitch Braids", image: stitch, description: "Zig-zag stitch braids" },
  { name: "Stitch Braids Ponytail", category: "Stitch Braids", image: "/stitch-braids-ponytail.jpeg", description: "Feed-in stitch braids swept into a long ponytail" },
  { name: "Crochet Curls", category: "Crochet Styles", image: crochet, description: "Spiral crochet curls" },
  { name: "Voluminous Crochet Curls", category: "Crochet Styles", image: "/crochet-curls-voluminous.jpeg", description: "Full, natural-looking crochet curls with a soft shape" },
  { name: "Locs", category: "Dreadlocks", image: locs, description: "Retouched locs in an updo" },
  { name: "Short Faux Locs Bob", category: "Dreadlocks", image: "/short-faux-locs-bob.jpeg", description: "Short faux locs styled in a bob with braided crown details" },
  { name: "Locs in a Half-Up Top Knot", category: "Dreadlocks", image: "/locs-half-up-top-knot.jpeg", description: "Natural locs gathered into a half-up top knot" },
  { name: "Short Mini Twists", category: "Natural Hair", image: "/short-mini-twists.jpeg", description: "Short, defined mini twists with softly curled ends" },
  { name: "Twist Out", category: "Twist Outs", image: twist, description: "Defined natural twist out" },
  { name: "Wig Installation", category: "Wig Installation", image: wig, description: "Body-wave lace wig install" },
  { name: "Sleek Side-Part Wig Install", category: "Wig Installation", image: "/wig-install-sleek-side-part.jpeg", description: "Sleek straight wig with a polished side part" },
  { name: "Curly Frontal Wig Install", category: "Wig Installation", image: "/wig-install-curly-frontal.jpeg", description: "Voluminous curls with a laid frontal" },
  { name: "Tortoiseshell Nail Art", category: "Nails", image: "/nails-tortoiseshell.jpeg", description: "Glossy tortoiseshell tips with delicate gold accents" },
  { name: "Green French Tips", category: "Nails", image: "/nails-french-green.jpeg", description: "Soft nude nails finished with deep green French tips" },
  { name: "Brown French Tips", category: "Nails", image: "/nails-french-brown.jpeg", description: "Warm brown and crisp white French tip design" },
  { name: "French Tip Pedicure", category: "Nails", image: "/nails-pedicure.jpeg", description: "Blush pink pedicure with clean white French tips" },
  { name: "Nude and Gold Nail Art", category: "Nails", image: "/nails-nude-gold.jpeg", description: "Glossy nude nails with gold accents and patterned details" },
  { name: "Pink Floral Gold Nail Art", category: "Nails", image: "/nails-pink-floral-gold.jpeg", description: "Pink floral accents with sculpted gold details" },
  { name: "Burgundy Stiletto Nails", category: "Nails", image: "/nails-burgundy-stiletto.jpeg", description: "Glossy burgundy stiletto nails with gold accessories" },
  { name: "Lavender Gloss Square Nails", category: "Nails", image: "/nails-lavender-square.jpeg", description: "Glossy pale lavender polish on softly squared nails" },
  { name: "Pink French Tip Nail Art", category: "Nails", image: "/nails-pink-french-art.jpeg", description: "Pink French tips with fine white decorative details" },
];

export const kidsStyles: Item[] = [
  { name: "Kids' Cornrows", category: "Kids", image: kids, description: "Neat, gentle cornrows that last." },
  { name: "Beaded Hairstyles", category: "Kids", image: kids, description: "Fun braids finished with colourful beads." },
  { name: "Back-to-School Hairstyles", category: "Kids", image: cornrows, description: "Tidy, low-maintenance styles for the school term." },
];

export const nailServices: Item[] = [
  { name: "Manicure", category: "Nails", image: "/nails-lavender-square.jpeg", description: "Shaping, cuticle care and a polished finish." },
  { name: "Pedicure", category: "Nails", image: "/nails-pedicure.jpeg", description: "Relaxing foot care with a clean, neat finish." },
  { name: "Gel Application", category: "Nails", image: "/nails-nude-gold.jpeg", description: "Glossy, long-wearing gel colour." },
  { name: "Tips", category: "Nails", image: "/nails-pink-french-art.jpeg", description: "Added length shaped just the way you like." },
  { name: "Acrylics", category: "Nails", image: "/nails-burgundy-stiletto.jpeg", description: "Strong, sculpted acrylic nails." },
  { name: "Builder Gel", category: "Nails", image: "/nails-french-green.jpeg", description: "Strengthening overlay for natural nails." },
  { name: "Nail Art", category: "Nails", image: "/nails-pink-floral-gold.jpeg", description: "Custom designs, French tips and sparkle." },
];

export const values = [
  "Great communication",
  "Affordable prices",
  "Neat, clean & comfortable salon",
  "Customer satisfaction",
];

/** Every built-in image can be replaced from the admin dashboard. */
export const SITE_MEDIA_ASSETS = (() => {
  const assets = new Map<string, string>();
  assets.set(images.hero, "Home page hero");
  for (const item of [...hairServices, ...kidsStyles, ...nailServices, ...gallery]) {
    if (!assets.has(item.image)) assets.set(item.image, item.name);
  }
  return Array.from(assets, ([key, title]) => ({ key, title }));
})();

