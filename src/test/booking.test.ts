import { afterEach, describe, expect, it, vi } from "vitest";
import { getLatestBookingDate, getTimeOptions, isValidPreferredDate } from "@/lib/booking-config";
import { publicReferenceImageUrl, shareWhatsAppInquiry, waLink } from "@/lib/site";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("booking preferences", () => {
  it("rejects past and malformed dates while allowing today and future preferences", () => {
    expect(isValidPreferredDate("2026-10-12", "2026-10-13")).toBe(false);
    expect(isValidPreferredDate("2026-10-13", "2026-10-13")).toBe(true);
    expect(isValidPreferredDate("2026-10-14", "2026-10-13")).toBe(true);
    expect(isValidPreferredDate("2026-02-30", "2026-02-01")).toBe(false);
    expect(isValidPreferredDate("", "2026-10-13")).toBe(false);
  });

  it("offers 30-minute preferences from 8 a.m. to 9 p.m. every day with no booking horizon", () => {
    expect(getLatestBookingDate("2026-10-13")).toBeUndefined();
    const expected = Array.from({ length: 26 }, (_, index) => {
      const minutes = 8 * 60 + index * 30;
      return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    });
    expect(getTimeOptions("2026-10-18")).toEqual(expected); // Sunday
    expect(getTimeOptions("2026-10-19")).toEqual(expected); // Monday
    expect(getTimeOptions("2026-10-24")).toEqual(expected); // Saturday
  });
});

describe("WhatsApp hairstyle references", () => {
  it("only shares publicly reachable Pexels reference images", () => {
    expect(publicReferenceImageUrl("https://images.pexels.com/photos/123/photo.jpeg")).toBe("https://images.pexels.com/photos/123/photo.jpeg");
    expect(publicReferenceImageUrl("/knotless-braids.jpeg")).toBe("https://alma-bella-showcase.lovable.app/knotless-braids.jpeg");
    expect(publicReferenceImageUrl("/cornrows.jpeg")).toBe("https://alma-bella-showcase.lovable.app/cornrows.jpeg");
    expect(publicReferenceImageUrl("/boho-braids.jpeg")).toBe("https://alma-bella-showcase.lovable.app/boho-braids.jpeg");
    expect(publicReferenceImageUrl("/boho-braids-copper.jpeg")).toBe("https://alma-bella-showcase.lovable.app/boho-braids-copper.jpeg");
    expect(publicReferenceImageUrl("/braided-bun-updo.jpeg")).toBe("https://alma-bella-showcase.lovable.app/braided-bun-updo.jpeg");
    expect(publicReferenceImageUrl("/long-knotless-braids.jpeg")).toBe("https://alma-bella-showcase.lovable.app/long-knotless-braids.jpeg");
    expect(publicReferenceImageUrl("/stitch-braids.jpeg")).toBe("https://alma-bella-showcase.lovable.app/stitch-braids.jpeg");
    expect(publicReferenceImageUrl("/stitch-braids-ponytail.jpeg")).toBe("https://alma-bella-showcase.lovable.app/stitch-braids-ponytail.jpeg");
    expect(publicReferenceImageUrl("https://example.com/photo.jpg")).toBeUndefined();
    expect(publicReferenceImageUrl("/private/signed/photo.jpg")).toBeUndefined();
  });

  it("encodes the selected service, hairstyle, preferences and public image in the business chat link", () => {
    const url = new URL(waLink({
      service: "Knotless Braids",
      hairstyle: "Boho Ponytail",
      referenceImageUrl: "https://images.pexels.com/photos/123/photo.jpeg",
      name: "Amina Example",
      date: "2026-10-20",
      time: "10:30",
      alternativeDate: "2026-10-21",
      note: "Please advise on pricing",
    }));
    const message = url.searchParams.get("text") ?? "";
    expect(url.pathname).toBe("/254796948495");
    expect(message).toContain("Service: Knotless Braids");
    expect(message).toContain("Hairstyle: Boho Ponytail");
    expect(message).toContain("Reference picture: https://images.pexels.com/photos/123/photo.jpeg");
    expect(message).toContain("Preferred date: 2026-10-20");
    expect(message).toContain("Alternative date: 2026-10-21");
    expect(message).toContain("Additional notes: Please advise on pricing");
    expect(message).not.toContain("Alternative time:");
  });

  it("includes the selected photo URL in WhatsApp when file sharing is unavailable", async () => {
    vi.spyOn(window, "open").mockReturnValue(window);

    const result = await shareWhatsAppInquiry({
      name: "Cornrows",
      category: "Braids",
      image: "https://images.pexels.com/photos/123/photo.jpeg",
    });

    expect(result.mode).toBe("fallback");
    expect(result.referenceImageUrl).toBe("https://images.pexels.com/photos/123/photo.jpeg");
    const openedUrl = new URL(vi.mocked(window.open).mock.calls[0]?.[0] ?? "");
    expect(openedUrl.searchParams.get("text")).toContain("Reference picture: https://images.pexels.com/photos/123/photo.jpeg");
  });
});
