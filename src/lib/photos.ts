import { supabase } from "@/integrations/supabase/client";
import type { Item } from "@/lib/site";

export const PHOTO_CATEGORIES = [
  "Cornrows", "Knotless Braids", "Boho Braids", "Box Braids", "Stitch Braids",
  "Crochet Styles", "Dreadlocks", "Twist Outs", "Wig Installation", "Kids", "Nails",
];

export type Photo = Item & { id: string; storagePath: string };

/** Load studio-uploaded photos with time-limited view links. */
export async function fetchPhotos(): Promise<Photo[]> {
  const { data, error } = await supabase
    .from("gallery_photos")
    .select("id, title, category, storage_path")
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!data?.length) return [];
  const { data: signed, error: sErr } = await supabase.storage
    .from("gallery")
    .createSignedUrls(data.map((d) => d.storage_path), 60 * 60 * 24);
  if (sErr) throw sErr;
  return data.map((d, i) => ({
    id: d.id,
    storagePath: d.storage_path,
    name: d.title,
    category: d.category,
    description: `${d.title} by Alma Bella Hair Studio`,
    image: signed?.[i]?.signedUrl ?? "",
  }));
}

export const photosQuery = { queryKey: ["gallery-photos"], queryFn: fetchPhotos };
