export const CANONICAL_CARD_IDS = [
  "fool", "magician", "high-priestess", "empress", "emperor", "hierophant", "lovers", "chariot", "strength", "hermit", "wheel", "justice", "hanged-man", "death", "temperance", "devil", "tower", "star", "moon", "sun", "judgement", "world",
  ...["wands", "cups", "swords", "coins"].flatMap((suit) => ["ace", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "page", "knight", "queen", "king"].map((rank) => `${suit}-${rank}`)),
] as const;

export function assertCanonicalCardIds(actualIds: readonly string[]): void {
  const expected = new Set<string>(CANONICAL_CARD_IDS);
  const actual = new Set(actualIds);
  const missing = [...expected].filter((id) => !actual.has(id));
  const unexpected = [...actual].filter((id) => !expected.has(id));
  if (actualIds.length !== 78 || actual.size !== 78 || missing.length || unexpected.length) {
    throw new Error([`Expected exactly 78 unique canonical cards; received ${actualIds.length} rows and ${actual.size} unique IDs.`, missing.length ? `Missing: ${missing.join(", ")}` : "", unexpected.length ? `Unexpected: ${unexpected.join(", ")}` : ""].filter(Boolean).join("\n"));
  }
}
