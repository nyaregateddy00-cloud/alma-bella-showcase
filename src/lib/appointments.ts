import { supabase } from "@/integrations/supabase/client";

export type AppointmentStatus = "pending" | "confirmed" | "declined" | "completed";

export type AppointmentRequest = {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  service: string;
  hairstyle: string | null;
  reference_image_url: string | null;
  preferred_date: string;
  preferred_time: string | null;
  alternative_date: string | null;
  alternative_time: string | null;
  notes: string | null;
  status: AppointmentStatus;
  created_at: string;
};

export const appointmentRequestsQuery = {
  queryKey: ["appointment-requests"],
  queryFn: async (): Promise<AppointmentRequest[]> => {
    const { data, error } = await supabase
      .from("appointment_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as AppointmentRequest[];
  },
};
