import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "alma-bella-analytics-session";

function getSessionId(): string | null {
  try {
    let sessionId = window.sessionStorage.getItem(SESSION_KEY);
    if (!sessionId) {
      sessionId = window.crypto.randomUUID();
      window.sessionStorage.setItem(SESSION_KEY, sessionId);
    }
    return sessionId;
  } catch {
    return null;
  }
}

function record(eventType: "page_view" | "whatsapp_click", pagePath: string) {
  void (async () => {
    try {
      const { error } = await supabase.from("site_analytics").insert({
        event_type: eventType,
        page_path: pagePath.slice(0, 200),
        visitor_id: getSessionId(),
      });
      if (error) console.warn("[analytics] Could not record event:", error.message);
    } catch (error) {
      console.warn("[analytics] Could not record event:", error);
    }
  })();
}

/** Cookieless analytics: records page views and WhatsApp clicks with a per-tab session ID. */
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
