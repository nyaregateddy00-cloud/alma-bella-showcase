import { getPublicGalleryMedia } from "@/lib/public-gallery.functions";
import type { Item } from "@/lib/site";

export const PHOTO_CATEGORIES = [
  "Cornrows", "Knotless Braids", "Boho Braids", "Box Braids", "Stitch Braids",
  "Crochet Styles", "Dreadlocks", "Twist Outs", "Wig Installation", "Kids", "Nails",
];

export type Photo = Item & { id: string; storagePath: string };

/** Load studio-uploaded photos with time-limited view links. */
export async function fetchPhotos(): Promise<Photo[]> {
  const { photos } = await getPublicGalleryMedia();
  return photos.map((d) => ({
    id: d.id,
    storagePath: d.storagePath,
    name: d.title,
    category: d.category,
    description: `${d.title} by Alma Bella Hair Studio`,
    image: d.image,
  }));
}

export const photosQuery = { queryKey: ["gallery-photos"], queryFn: fetchPhotos };
