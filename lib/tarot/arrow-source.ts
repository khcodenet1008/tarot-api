const MAJOR_SLUGS: Record<string, string> = {
  fool: "the-fool", magician: "the-magician", "high-priestess": "the-high-priestess",
  empress: "the-empress", emperor: "the-emperor", hierophant: "the-hierophant",
  lovers: "the-lovers", chariot: "the-chariot", strength: "strength", hermit: "the-hermit",
  wheel: "wheel-of-fortune", justice: "justice", "hanged-man": "the-hanged-man", death: "death",
  temperance: "temperance", devil: "the-devil", tower: "the-tower", star: "the-star",
  moon: "the-moon", sun: "the-sun", judgement: "judgement", world: "the-world",
};

const RANKS = new Set(["ace", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "page", "knight", "queen", "king"]);

export function arrowSlugForCardId(cardId: string): string {
  if (MAJOR_SLUGS[cardId]) return MAJOR_SLUGS[cardId];
  const [suit, rank] = cardId.split("-");
  if (!suit || !rank || !RANKS.has(rank)) throw new Error(`Cannot map ${cardId} to Arrow Tarot.`);
  const sourceSuit = suit === "coins" ? "pentacles" : suit;
  if (!["wands", "cups", "swords", "pentacles"].includes(sourceSuit)) throw new Error(`Unknown suit in ${cardId}.`);
  return `${rank}-of-${sourceSuit}`;
}

function decodeHtml(value: string): string {
  const entities: Record<string, string> = { "&amp;": "&", "&#8217;": "’", "&#8211;": "–", "&#8212;": "—", "&quot;": "\"", "&#038;": "&", "&nbsp;": " " };
  return value.replace(/<[^>]+>/g, " ").replace(/&(?:amp|quot|nbsp|#038|#8211|#8212|#8217);/g, (entity) => entities[entity] ?? entity).replace(/\s+/g, " ").trim();
}

function keywordText(html: string, heading: "Upright" | "Reversed"): string {
  const match = html.match(new RegExp(`>${heading} keywords<\\/h2>[\\s\\S]*?<p[^>]*>([\\s\\S]*?)<\\/p>`, "i"));
  if (!match?.[1]) throw new Error(`${heading} keywords were not found.`);
  return decodeHtml(match[1]);
}

export function parseArrowKeywords(html: string): { uprightKeywords: string[]; reversedKeywords: string[] } {
  const split = (value: string) => value.split(/[,;]+/).map((keyword) => keyword.trim()).filter(Boolean);
  const uprightKeywords = split(keywordText(html, "Upright"));
  const reversedKeywords = split(keywordText(html, "Reversed"));
  if (!uprightKeywords.length || !reversedKeywords.length) throw new Error("Both keyword lists are required.");
  return { uprightKeywords, reversedKeywords };
}
