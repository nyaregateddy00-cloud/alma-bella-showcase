import { useQuery } from "@tanstack/react-query";
import { getPublicGalleryMedia } from "@/lib/public-gallery.functions";

export type SiteMediaOverride = {
  mediaKey: string;
  title: string;
  storagePath: string;
  image: string;
};

export const siteMediaOverridesQuery = {
  queryKey: ["site-media-overrides"],
  queryFn: async (): Promise<SiteMediaOverride[]> => {
    const { overrides } = await getPublicGalleryMedia();
    return overrides;
  },
};

export function useManagedMediaUrl(source: string) {
  const overrides = useQuery(siteMediaOverridesQuery);
  return overrides.data?.find((media) => media.mediaKey === source)?.image || source;
}
