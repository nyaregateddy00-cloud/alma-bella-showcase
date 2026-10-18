export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export type BusinessHours = Partial<Record<Weekday, { open: string; close: string }>>;

/**
 * These are the studio's stated opening hours. Appointment times remain preferences
 * until the studio confirms availability.
 */
export const BOOKING_CONFIG: {
  timeZone: "Africa/Nairobi";
  maxDaysAhead: number | null;
  slotIntervalMinutes: number;
  weeklyHours: BusinessHours | null;
} = {
  timeZone: "Africa/Nairobi",
  maxDaysAhead: null,
  slotIntervalMinutes: 30,
  weeklyHours: {
    sunday: { open: "08:00", close: "21:00" },
    monday: { open: "08:00", close: "21:00" },
    tuesday: { open: "08:00", close: "21:00" },
    wednesday: { open: "08:00", close: "21:00" },
    thursday: { open: "08:00", close: "21:00" },
    friday: { open: "08:00", close: "21:00" },
    saturday: { open: "08:00", close: "21:00" },
  },
};

const weekdayNames: Weekday[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function getNairobiToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BOOKING_CONFIG.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value["year"]}-${value["month"]}-${value["day"]}`;
}

export function getLatestBookingDate(today: string = getNairobiToday()): string | undefined {
  if (BOOKING_CONFIG.maxDaysAhead === null) return undefined;
  const [year, month, day] = today.split("-").map(Number);
  const latest = new Date(Date.UTC(year!, month! - 1, day! + BOOKING_CONFIG.maxDaysAhead));
  return `${latest.getUTCFullYear()}-${String(latest.getUTCMonth() + 1).padStart(2, "0")}-${String(latest.getUTCDate()).padStart(2, "0")}`;
}

export function isValidPreferredDate(value: string, today: string = getNairobiToday()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year!, month! - 1, day!));
  if (parsed.toISOString().slice(0, 10) !== value) return false;
  const latest = getLatestBookingDate(today);
  return latest === undefined || value <= latest;
}

export function getTimeOptions(date: string): string[] | null {
  if (!BOOKING_CONFIG.weeklyHours || !date) return null;
  const [year, month, day] = date.split("-").map(Number);
  const weekday = weekdayNames[new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay()]!;
  const hours = BOOKING_CONFIG.weeklyHours[weekday];
  if (!hours) return [];

  const [openHour, openMinute] = hours.open.split(":").map(Number);
  const [closeHour, closeMinute] = hours.close.split(":").map(Number);
  const open = openHour! * 60 + openMinute!;
  const close = closeHour! * 60 + closeMinute!;
  const result: string[] = [];
  for (let minute = open; minute < close; minute += BOOKING_CONFIG.slotIntervalMinutes) {
    result.push(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
  }
  return result;
}
