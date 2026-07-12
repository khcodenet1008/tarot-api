import { describe, expect, it } from "vitest";
import { cardIdFromBookLabel, parseBookKeywords } from "@/lib/tarot/epub-source";

describe("tarot EPUB source", () => {
  it("maps book chapter labels to existing frontend IDs", () => {
    expect(cardIdFromBookLabel("0. Fool")).toBe("fool");
    expect(cardIdFromBookLabel("10. Wheel of Fortune")).toBe("wheel");
    expect(cardIdFromBookLabel("Nine of Pentacles")).toBe("coins-nine");
    expect(cardIdFromBookLabel("Ace of Wands")).toBe("wands-ace");
  });

  it("extracts upright and reversed keyword lists", () => {
    const html = '<p><b class="blu2">Upright:</b> Beginnings, innocence, a free spirit.</p><p><b class="blu2">Reversed:</b> Naivety, recklessness.</p>';
    expect(parseBookKeywords(html)).toEqual({
      uprightKeywords: ["Beginnings", "innocence", "a free spirit"],
      reversedKeywords: ["Naivety", "recklessness"],
    });
  });
});
