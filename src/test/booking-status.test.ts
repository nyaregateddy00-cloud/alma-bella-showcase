import { describe, expect, it } from "vitest";
import { hashBookingStatusToken, isBookingStatusToken, normalizeBookingStatusToken } from "@/lib/booking-status";

describe("private booking status references", () => {
  it("accepts only 64 hexadecimal characters and normalizes copied codes", () => {
    const token = "a1".repeat(32);

    expect(isBookingStatusToken(token)).toBe(true);
    expect(isBookingStatusToken(` ${token.toUpperCase()} `)).toBe(true);
    expect(normalizeBookingStatusToken(` ${token.toUpperCase()} `)).toBe(token);
    expect(isBookingStatusToken("a1".repeat(31))).toBe(false);
    expect(isBookingStatusToken("z1".repeat(32))).toBe(false);
  });

  it("hashes a status code before it is stored or searched", async () => {
    await expect(hashBookingStatusToken("abc")).resolves.toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});