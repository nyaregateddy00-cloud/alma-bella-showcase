import { createServerFn } from "@tanstack/react-start";

const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24;

function isSafeStoragePath(path: string): boolean {
  return path.length <= 512
    && /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(path)
    && !path.split("/").some((segment) => segment === ".." || segment === ".");
}

/**
 * Public gallery images are signed only when their paths are referenced by
 * admin-managed public gallery or site-media records. Unlisted bucket objects
 * are never made downloadable to visitors.
 */
export const getPublicGalleryMedia = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [photosResult, overridesResult] = await Promise.all([
    supabaseAdmin
      .from("gallery_photos")
      .select("id, title, category, storage_path")
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("site_media_overrides")
      .select("media_key, title, storage_path"),
  ]);

  if (photosResult.error || overridesResult.error) {
    console.error("Unable to load public gallery metadata", photosResult.error, overridesResult.error);
    throw new Error("Gallery images are temporarily unavailable.");
  }

  const photos = photosResult.data ?? [];
  const overrides = overridesResult.data ?? [];
  const paths = [...new Set([
    ...photos.map((photo) => photo.storage_path),
    ...overrides.map((override) => override.storage_path),
  ].filter(isSafeStoragePath))];

  if (!paths.length) return { photos: [], overrides: [] };

  const { data: signedUrls, error: signingError } = await supabaseAdmin.storage
    .from("gallery")
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

  if (signingError) {
    console.error("Unable to sign public gallery images", signingError);
    throw new Error("Gallery images are temporarily unavailable.");
  }

  const urlByPath = new Map(
    paths.map((path, index) => [path, signedUrls?.[index]?.signedUrl ?? ""]),
  );

  return {
    photos: photos.flatMap((photo) => {
      const image = isSafeStoragePath(photo.storage_path)
        ? urlByPath.get(photo.storage_path) ?? ""
        : "";
      return image ? [{
        id: photo.id,
        title: photo.title,
        category: photo.category,
        storagePath: photo.storage_path,
        image,
      }] : [];
    }),
    overrides: overrides.flatMap((override) => {
      const image = isSafeStoragePath(override.storage_path)
        ? urlByPath.get(override.storage_path) ?? ""
        : "";
      return image ? [{
        mediaKey: override.media_key,
        title: override.title,
        storagePath: override.storage_path,
        image,
      }] : [];
    }),
  };
});