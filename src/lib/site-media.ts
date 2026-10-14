import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SiteMediaOverride = {
  mediaKey: string;
  title: string;
  storagePath: string;
  image: string;
};

export const siteMediaOverridesQuery = {
  queryKey: ["site-media-overrides"],
  queryFn: async (): Promise<SiteMediaOverride[]> => {
    const { data, error } = await supabase
      .from("site_media_overrides")
      .select("media_key, title, storage_path");
    if (error) throw error;
    if (!data?.length) return [];
    const { data: signed, error: signedError } = await supabase.storage
      .from("gallery")
      .createSignedUrls(data.map((row) => row.storage_path), 60 * 60 * 24);
    if (signedError) throw signedError;
    return data.map((row, index) => ({
      mediaKey: row.media_key,
      title: row.title,
      storagePath: row.storage_path,
      image: signed?.[index]?.signedUrl ?? "",
    }));
  },
};

export function useManagedMediaUrl(source: string) {
  const overrides = useQuery(siteMediaOverridesQuery);
  return overrides.data?.find((media) => media.mediaKey === source)?.image || source;
}
