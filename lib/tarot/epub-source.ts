import AdmZip from "adm-zip";

const MAJOR_IDS: Record<string, string> = {
  fool: "fool", magician: "magician", "high priestess": "high-priestess", empress: "empress",
  emperor: "emperor", hierophant: "hierophant", lovers: "lovers", chariot: "chariot",
  strength: "strength", hermit: "hermit", "wheel of fortune": "wheel", justice: "justice",
  "hanged man": "hanged-man", death: "death", temperance: "temperance", devil: "devil",
  tower: "tower", star: "star", moon: "moon", sun: "sun", judgement: "judgement", world: "world",
};

function decodeHtml(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&apos;/g, "’").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

export function cardIdFromBookLabel(label: string): string | null {
  const normalized = decodeHtml(label).replace(/^\d+\.\s*/, "").replace(/^the\s+/i, "").toLowerCase();
  if (MAJOR_IDS[normalized]) return MAJOR_IDS[normalized];
  const match = normalized.match(/^(ace|two|three|four|five|six|seven|eight|nine|ten|page|knight|queen|king) of (cups|wands|swords|pentacles)$/);
  if (!match) return null;
  return `${match[2] === "pentacles" ? "coins" : match[2]}-${match[1]}`;
}

export function parseBookKeywords(html: string): { uprightKeywords: string[]; reversedKeywords: string[] } {
  const extract = (orientation: "Upright" | "Reversed") => {
    const match = html.match(new RegExp(`<b[^>]*>\\s*${orientation}:\\s*<\\/b>\\s*([\\s\\S]*?)<\\/p>`, "i"));
    if (!match?.[1]) throw new Error(`${orientation} keywords were not found.`);
    return decodeHtml(match[1]).replace(/[.]$/, "").split(/[,;]+/).map((keyword) => keyword.trim()).filter(Boolean);
  };
  const uprightKeywords = extract("Upright");
  const reversedKeywords = extract("Reversed");
  if (!uprightKeywords.length || !reversedKeywords.length) throw new Error("Both EPUB keyword lists are required.");
  return { uprightKeywords, reversedKeywords };
}

export function readTarotEpub(epubPath: string) {
  const archive = new AdmZip(epubPath);
  const toc = archive.readAsText("toc.ncx");
  if (!toc) throw new Error("The EPUB does not contain toc.ncx.");

  const chapters = [];
  const navigation = /<navLabel>[\s\S]*?<text>([\s\S]*?)<\/text>[\s\S]*?<content src="([^"]+)"/g;
  for (const match of toc.matchAll(navigation)) {
    const cardId = cardIdFromBookLabel(match[1]);
    if (!cardId) continue;
    const sourceLocator = match[2].split("#")[0];
    const html = archive.readAsText(sourceLocator);
    if (!html) throw new Error(`${cardId}: missing EPUB chapter ${sourceLocator}.`);
    chapters.push({ cardId, sourceLocator, ...parseBookKeywords(html) });
  }

  if (chapters.length !== 78 || new Set(chapters.map(({ cardId }) => cardId)).size !== 78) {
    throw new Error(`Expected 78 unique card chapters; found ${chapters.length}.`);
  }
  return chapters;
}
