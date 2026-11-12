import { createServerFn } from "@tanstack/react-start";
import { hashBookingStatusToken, isBookingStatusToken, normalizeBookingStatusToken } from "@/lib/booking-status";

export type PublicBookingStatusDetails = {
  status: "pending" | "confirmed" | "declined" | "completed";
  service: string;
  preferredDate: string;
  preferredTime: string | null;
  createdAt: string;
};

export const getBookingStatus = createServerFn({ method: "POST" })
  .inputValidator((input: { token: string }) => input)
  .handler(async ({ data }): Promise<{ request: PublicBookingStatusDetails | null }> => {
    const token = normalizeBookingStatusToken(data.token);
    if (!isBookingStatusToken(token)) return { request: null };

    const tokenHash = await hashBookingStatusToken(token);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: request, error } = await supabaseAdmin
      .from("appointment_requests")
      .select("status, service, preferred_date, preferred_time, created_at")
      .eq("status_token_hash", tokenHash)
      .maybeSingle();

    if (error) {
      console.error("Unable to retrieve booking status", error);
      throw new Error("Booking status is temporarily unavailable.");
    }

    if (!request) return { request: null };

    return {
      request: {
        status: request.status as PublicBookingStatusDetails["status"],
        service: request.service,
        preferredDate: request.preferred_date,
        preferredTime: request.preferred_time,
        createdAt: request.created_at,
      },
    };
  });