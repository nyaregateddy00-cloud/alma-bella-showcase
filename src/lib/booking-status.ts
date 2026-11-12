export const BOOKING_STATUS_TOKEN_BYTES = 32;
export const BOOKING_STATUS_TOKEN_PATTERN = /^[0-9a-f]{64}$/;

export type PublicBookingStatus = "pending" | "confirmed" | "declined" | "completed";

export function normalizeBookingStatusToken(value: string): string {
  return value.trim().toLowerCase();
}

export function isBookingStatusToken(value: string): boolean {
  return BOOKING_STATUS_TOKEN_PATTERN.test(normalizeBookingStatusToken(value));
}

export function createBookingStatusToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(BOOKING_STATUS_TOKEN_BYTES));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function hashBookingStatusToken(value: string): Promise<string> {
  const normalizedToken = normalizeBookingStatusToken(value);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizedToken));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}