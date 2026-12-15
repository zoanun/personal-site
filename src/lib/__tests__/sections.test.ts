import { describe, it, expect } from "vitest";
import { loadSections, getSectionSlugs } from "@/lib/sections";
import { DEFAULT_HUES, resolveHue } from "@/lib/accent";

describe("loadSections", () => {
  it("returns sections sorted by frontmatter order", async () => {
    const sections = await loadSections();
    const orders = sections.map((s) => s.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);
  });

  it("includes nav and slug for each section", async () => {
    const sections = await loadSections();
    for (const s of sections) {
      expect(s.slug).toBeTruthy();
      expect(s.nav).toBeTruthy();
      expect(typeof s.order).toBe("number");
    }
  });

  it("does not include _attachments or non-section files", async () => {
    const slugs = await getSectionSlugs();
    expect(slugs).not.toContain("_attachments");
    expect(slugs).not.toContain("hero");
  });

  it("matches the current section layout", async () => {
    const slugs = await getSectionSlugs();
    expect(slugs).toEqual(["now", "curious", "works"]);
  });

  it("gives every section a hue in 0–360", async () => {
    const sections = await loadSections();
    for (const s of sections) {
      expect(s.hue).toBeGreaterThanOrEqual(0);
      expect(s.hue).toBeLessThan(360);
    }
  });
});

describe("resolveHue", () => {
  it("keeps a valid hue and normalizes out-of-range values", () => {
    expect(resolveHue(45, 0)).toBe(45);
    expect(resolveHue(400, 0)).toBe(40);
    expect(resolveHue(-30, 0)).toBe(330);
  });

  it("falls back to the default palette by index", () => {
    expect(resolveHue(undefined, 0)).toBe(DEFAULT_HUES[0]);
    expect(resolveHue(Number.NaN, 1)).toBe(DEFAULT_HUES[1]);
    expect(resolveHue(undefined, DEFAULT_HUES.length)).toBe(DEFAULT_HUES[0]);
  });
});
