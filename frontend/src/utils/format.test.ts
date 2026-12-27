import { describe, expect, it } from "vitest";
import { extractYouTubeId, formatDate, formatRecipeTime } from "./format";

describe("format utilities", () => {
  describe("formatDate", () => {
    it("returns '-' for empty or invalid date values", () => {
      expect(formatDate()).toBe("-");
      expect(formatDate("")).toBe("-");
      expect(formatDate("not-a-date")).toBe("-");
    });

    it("formats valid ISO dates in Indonesian locale", () => {
      const formatted = formatDate("2025-05-15T10:00:00Z");
      expect(formatted).toContain("2025");
      expect(formatted).toContain("15");
    });
  });

  describe("formatRecipeTime", () => {
    it("formats minutes, hours, and combined durations", () => {
      expect(formatRecipeTime(0)).toBe("0 m");
      expect(formatRecipeTime(45)).toBe("45 m");
      expect(formatRecipeTime("60")).toBe("1 j");
      expect(formatRecipeTime("95")).toBe("1 j 35 m");
    });

    it("handles missing or non-numeric strings gracefully", () => {
      expect(formatRecipeTime()).toBe("-");
      expect(formatRecipeTime("")).toBe("-");
      expect(formatRecipeTime("30 menit")).toBe("30 menit");
    });
  });

  describe("extractYouTubeId", () => {
    it("extracts IDs from standard YouTube URL formats", () => {
      expect(
        extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
      ).toBe("dQw4w9WgXcQ");
      expect(
        extractYouTubeId(
          "https://www.youtube.com/watch?list=PL123&v=abc_123-XYZ",
        ),
      ).toBe("abc_123-XYZ");
      expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ?t=10")).toBe(
        "dQw4w9WgXcQ",
      );
      expect(extractYouTubeId("https://youtube.com/embed/dQw4w9WgXcQ")).toBe(
        "dQw4w9WgXcQ",
      );
      expect(extractYouTubeId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe(
        "dQw4w9WgXcQ",
      );
    });

    it("returns null for non-YouTube URLs", () => {
      expect(extractYouTubeId("https://example.com/video.mp4")).toBeNull();
      expect(extractYouTubeId("")).toBeNull();
    });
  });
});
