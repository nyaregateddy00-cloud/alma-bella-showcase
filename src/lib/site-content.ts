import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { gallery, hairServices, kidsStyles, nailServices, type Item } from "@/lib/site";

export const SITE_CONTENT_GROUPS = [
  { key: "hair-services", title: "Hair services", items: hairServices },
  { key: "kids-styles", title: "Kids' hairstyles", items: kidsStyles },
  { key: "nail-services", title: "Nail services", items: nailServices },
  { key: "style-gallery", title: "Hairstyles and nail gallery", items: gallery },
] as const;

export type SiteContentGroup = (typeof SITE_CONTENT_GROUPS)[number]["key"];
export type SiteContentOverride = {
  item_key: string;
  display_name: string;
  category: string;
  description: string;
  updated_at: string;
};

export const siteContentOverridesQuery = {
  queryKey: ["site-content-overrides"],
  queryFn: async (): Promise<SiteContentOverride[]> => {
    const { data, error } = await supabase
      .from("site_content_overrides")
      .select("item_key, display_name, category, description, updated_at");
    if (error) throw error;
    return data ?? [];
  },
};

export function siteContentKey(group: SiteContentGroup, originalName: string) {
  const slug = originalName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${group}:${slug}`;
}

export function resolveSiteContentItem(
  group: SiteContentGroup,
  item: Item,
  overrides: SiteContentOverride[] = [],
) {
  const itemKey = siteContentKey(group, item.name);
  const override = overrides.find((entry) => entry.item_key === itemKey);
  return {
    ...item,
    contentKey: itemKey,
    name: override?.display_name ?? item.name,
    category: override?.category ?? item.category,
    description: override?.description ?? item.description,
  };
}

export function useSiteContentItems(group: SiteContentGroup, items: Item[]) {
  const query = useQuery(siteContentOverridesQuery);
  return useMemo(() => items.map((item) => resolveSiteContentItem(group, item, query.data)), [group, items, query.data]);
}
