import { describe, expect, it } from "vitest";
import { arrowSlugForCardId, parseArrowKeywords } from "@/lib/tarot/arrow-source";

describe("Arrow Tarot source mapping", () => {
  it("maps frontend IDs to Arrow Tarot slugs", () => {
    expect(arrowSlugForCardId("coins-nine")).toBe("nine-of-pentacles");
    expect(arrowSlugForCardId("wands-ace")).toBe("ace-of-wands");
    expect(arrowSlugForCardId("wheel")).toBe("wheel-of-fortune");
    expect(arrowSlugForCardId("fool")).toBe("the-fool");
  });

  it("extracts concise upright and reversed keyword lists", () => {
    const html = "<h2>Upright keywords</h2><p>Prosperity, Independence &amp; confidence</p><h2>Reversed keywords</h2><p>Pride, Isolation</p>";
    expect(parseArrowKeywords(html)).toEqual({
      uprightKeywords: ["Prosperity", "Independence & confidence"],
      reversedKeywords: ["Pride", "Isolation"],
    });
  });
});
