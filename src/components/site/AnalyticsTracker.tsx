import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

function record(eventType: "page_view" | "whatsapp_click", pagePath: string) {
  void supabase.from("site_analytics").insert({ event_type: eventType, page_path: pagePath.slice(0, 200) });
}

/** Cookieless, aggregate analytics: records paths and WhatsApp clicks only. */
export function AnalyticsTracker() {
  const pathname = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/auth") return;
    record("page_view", pathname || "/");
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const currentPath = window.location.pathname;
      if (currentPath === "/admin" || currentPath.startsWith("/admin/") || currentPath === "/auth") return;
      try {
        const host = new URL(anchor.href).hostname.toLowerCase();
        if (host === "wa.me" || host.endsWith(".whatsapp.com") || host === "whatsapp.com") {
          record("whatsapp_click", currentPath || "/");
        }
      } catch {
        // Ignore malformed links.
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
