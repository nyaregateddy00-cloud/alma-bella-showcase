const hero = "https://images.pexels.com/photos/15576674/pexels-photo-15576674.jpeg?auto=compress&cs=tinysrgb&w=1600";
const knotless = "https://images.pexels.com/photos/16089266/pexels-photo-16089266.jpeg?auto=compress&cs=tinysrgb&w=1400";
const cornrows = "https://images.pexels.com/photos/11269003/pexels-photo-11269003.jpeg?auto=compress&cs=tinysrgb&w=1400";
const nails = "https://images.pexels.com/photos/6830805/pexels-photo-6830805.jpeg?auto=compress&cs=tinysrgb&w=1400";
const boho = "https://images.pexels.com/photos/17463802/pexels-photo-17463802.jpeg?auto=compress&cs=tinysrgb&w=1400";
const stitch = "https://images.pexels.com/photos/34221950/pexels-photo-34221950.jpeg?auto=compress&cs=tinysrgb&w=1400";
const kids = "https://images.pexels.com/photos/32437465/pexels-photo-32437465.jpeg?auto=compress&cs=tinysrgb&w=1400";
const locs = "https://images.pexels.com/photos/9522866/pexels-photo-9522866.jpeg?auto=compress&cs=tinysrgb&w=1400";
const box = "https://images.pexels.com/photos/34221950/pexels-photo-34221950.jpeg?auto=compress&cs=tinysrgb&w=1400";
const twist = "https://images.pexels.com/photos/36868177/pexels-photo-36868177.jpeg?auto=compress&cs=tinysrgb&w=1400";
const wig = "https://images.pexels.com/photos/6923414/pexels-photo-6923414.jpeg?auto=compress&cs=tinysrgb&w=1400";
const crochet = "https://images.pexels.com/photos/9522866/pexels-photo-9522866.jpeg?auto=compress&cs=tinysrgb&w=1400";

export const images = { hero, knotless, cornrows, nails, boho, stitch, kids, locs, box, twist, wig, crochet };

export const BUSINESS = {
  name: "Alma Bella Hair Studio",
  location: "Juja, near JKUAT Gate A",
  phoneDisplay: "0796 948 495",
  phoneTel: "+254796948495",
  whatsapp: "254796948495",
  tiktok: "alma Bella hair studio",
  tiktokUrl: "https://www.tiktok.com/search?q=alma%20bella%20hair%20studio",
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Alma Bella Hair Studio near JKUAT Gate A, Juja, Kenya"),
};

/** Build an official WhatsApp click-to-chat URL with a prefilled booking message. */
export function waLink(opts: { service?: string | undefined; date?: string | undefined; time?: string | undefined; name?: string | undefined; note?: string | undefined; imageUrl?: string | undefined } = {}) {
  const lines = ["Hello Alma Bella Hair Studio! 👋💕", ""];
  if (opts.service) {
    lines.push(`I'm interested in ${opts.service} and would like to inquire about it.`);
  } else {
    lines.push("I would like to book an appointment.");
  }
  if (opts.imageUrl) lines.push(`Reference image: ${opts.imageUrl}`);
  if (opts.name) lines.push(`Name: ${opts.name}`);
  if (opts.date) lines.push(`Preferred date: ${opts.date}`);
  if (opts.time) lines.push(`Preferred time: ${opts.time}`);
  if (opts.note) lines.push(`Note: ${opts.note}`);
  lines.push("", "Please let me know your availability and pricing.", "", "Thank you!");
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export type Item = { name: string; category: string; image: string; description: string; price?: string };

/** Add the selected site's public image URL to a WhatsApp click-to-chat link. */
export function prepareWhatsAppInquiry(link: HTMLAnchorElement, item: Pick<Item, "name" | "image">) {
  const imageUrl = new URL(item.image, window.location.origin).toString();
  link.href = waLink({ service: item.name, imageUrl });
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
  { name: "Cornrow Ponytail", category: "Cornrows", image: hero, description: "Cornrows swept into a long braided ponytail" },
  { name: "Knotless Braids", category: "Knotless Braids", image: knotless, description: "Long, medium knotless braids" },
  { name: "Boho Braids", category: "Boho Braids", image: boho, description: "Boho braids with curly strands" },
  { name: "Box Braids", category: "Box Braids", image: box, description: "Box braids styled in a high bun" },
  { name: "Stitch Braids", category: "Stitch Braids", image: stitch, description: "Zig-zag stitch braids" },
  { name: "Crochet Curls", category: "Crochet Styles", image: crochet, description: "Spiral crochet curls" },
  { name: "Locs", category: "Dreadlocks", image: locs, description: "Retouched locs in an updo" },
  { name: "Twist Out", category: "Twist Outs", image: twist, description: "Defined natural twist out" },
  { name: "Wig Installation", category: "Wig Installation", image: wig, description: "Body-wave lace wig install" },
];

export const kidsStyles: Item[] = [
  { name: "Kids' Cornrows", category: "Kids", image: kids, description: "Neat, gentle cornrows that last." },
  { name: "Beaded Hairstyles", category: "Kids", image: kids, description: "Fun braids finished with colourful beads." },
  { name: "Back-to-School Hairstyles", category: "Kids", image: cornrows, description: "Tidy, low-maintenance styles for the school term." },
];

export const nailServices: Item[] = [
  { name: "Manicure", category: "Nails", image: nails, description: "Shaping, cuticle care and a polished finish." },
  { name: "Pedicure", category: "Nails", image: nails, description: "Relaxing foot care with a clean, neat finish." },
  { name: "Gel Application", category: "Nails", image: nails, description: "Glossy, long-wearing gel colour." },
  { name: "Tips", category: "Nails", image: nails, description: "Added length shaped just the way you like." },
  { name: "Acrylics", category: "Nails", image: nails, description: "Strong, sculpted acrylic nails." },
  { name: "Builder Gel", category: "Nails", image: nails, description: "Strengthening overlay for natural nails." },
  { name: "Nail Art", category: "Nails", image: nails, description: "Custom designs, French tips and sparkle." },
];

export const values = [
  "Great communication",
  "Affordable prices",
  "Neat, clean & comfortable salon",
  "Customer satisfaction",
];

