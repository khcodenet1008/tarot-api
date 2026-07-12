import { createHash } from "node:crypto";
import { buildCombinationKey } from "./combination";
import type { CardSeedData, GeneratedOutcome, OutcomeIdentity, OutcomeOrientation, SpreadType } from "./types";

const POSITION_LABELS: Record<SpreadType, readonly string[]> = {
  1: ["Core message"],
  3: ["Situation", "Challenge", "Guidance"],
  5: ["Situation", "Current influence", "Hidden obstacle", "Advice", "Likely direction"],
};
const OPENINGS = [
  "This reading describes a movement that is already taking shape.",
  "The cards form a connected story rather than isolated messages.",
  "The central theme is a choice about where to place attention and effort.",
  "This spread highlights both the visible situation and the quieter force beneath it.",
  "The message develops in stages, with each card changing the meaning of the next.",
  "A practical path appears when the cards are read as one sequence.",
  "The reading points to a transition that benefits from deliberate action.",
  "The cards emphasize timing, awareness, and a measured response.",
] as const;
const CLOSINGS = [
  "Move carefully, but do not confuse caution with inaction.",
  "Use the message as guidance, then compare it with the facts in front of you.",
  "The most useful next step is the one that creates clarity without forcing the outcome.",
  "Progress comes from responding to the whole pattern, not only the most dramatic card.",
  "Keep what is constructive, release what is fear-driven, and choose the next honest step.",
  "The spread favors conscious decisions over automatic reactions.",
  "Let the reading clarify your options rather than replace your judgment.",
  "A steady response will serve you better than an impulsive one.",
] as const;
const SUIT_THEMES: Record<NonNullable<CardSeedData["suit"]>, string> = {
  WANDS: "motivation, initiative, and creative force",
  CUPS: "emotion, relationships, and inner connection",
  SWORDS: "thought, communication, and difficult decisions",
  PENTACLES: "work, resources, health, and practical stability",
};

const stableIndex = (key: string, namespace: string, length: number) => createHash("sha256").update(`${namespace}:${key}`).digest().readUInt32BE(0) % length;
const normalizeText = (value: string) => value.replace(/\s+/g, " ").trim();
const sentence = (value: string) => { const cleaned = normalizeText(value); return !cleaned || /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`; };
const selectedMeaning = (card: CardSeedData, orientation: OutcomeOrientation) => orientation === "upright" ? card.meaningUpright : card.meaningReversed;
const selectedSimpleMeaning = (card: CardSeedData, orientation: OutcomeOrientation) => orientation === "upright" ? card.simpleMeaningUpright : card.simpleMeaningReversed;
const selectedKeywords = (card: CardSeedData, orientation: OutcomeOrientation) => orientation === "upright" ? card.uprightKeywords : card.reversedKeywords;

function orientationSummary(orientations: readonly OutcomeOrientation[]): string {
  const reversedCount = orientations.filter((value) => value === "reversed").length;
  if (reversedCount === 0) return "All cards are upright, so the message is relatively direct and available for conscious use.";
  if (reversedCount === orientations.length) return "Every card is reversed, suggesting that the main work is internal, delayed, resisted, or not yet fully expressed.";
  if (reversedCount > orientations.length / 2) return "Reversed cards dominate, so internal blocks and unspoken concerns require attention before outward progress becomes easier.";
  return "The mix of upright and reversed cards shows usable momentum alongside a smaller number of issues that need adjustment.";
}

function arcanaSummary(cards: readonly CardSeedData[]): string {
  const majorCount = cards.filter((card) => card.arcanaType === "MAJOR").length;
  if (majorCount === 0) return "Because the spread contains only Minor Arcana, the situation is likely to be shaped mainly by daily choices and practical behavior.";
  if (majorCount === cards.length) return "Major Arcana fill the spread, giving the reading a strong life-lesson quality that may extend beyond the immediate question.";
  return `${majorCount} Major Arcana card${majorCount === 1 ? "" : "s"} add a wider lesson to otherwise practical circumstances.`;
}

function suitSummary(cards: readonly CardSeedData[]): string {
  const counts = new Map<NonNullable<CardSeedData["suit"]>, number>();
  for (const card of cards) if (card.suit) counts.set(card.suit, (counts.get(card.suit) ?? 0) + 1);
  if (counts.size === 0) return "The message is archetypal rather than centered on one everyday life area.";
  const sorted = [...counts.entries()].sort((left, right) => right[1] - left[1]);
  const [dominantSuit, dominantCount] = sorted[0];
  if (!dominantSuit || (sorted[1] && sorted[1][1] === dominantCount)) return "No single suit controls the spread, so emotional, mental, creative, and practical factors should be considered together.";
  return `The strongest suit emphasis is ${dominantSuit.toLowerCase()}, focusing the reading on ${SUIT_THEMES[dominantSuit]}.`;
}

function cardParagraph(position: string, card: CardSeedData, orientation: OutcomeOrientation): string {
  const simple = sentence(selectedSimpleMeaning(card, orientation));
  const keywordText = selectedKeywords(card, orientation).map(normalizeText).filter(Boolean).slice(0, 4);
  return [
    `${position} — ${card.name} (${orientation}):`, sentence(selectedMeaning(card, orientation)),
    `Simply put, ${simple.charAt(0).toLowerCase()}${simple.slice(1)}`,
    keywordText.length ? `Key ideas: ${keywordText.join(", ")}.` : "",
  ].filter(Boolean).join(" ");
}

export function renderCombinedResult(identity: OutcomeIdentity, cardsInDisplayOrder: readonly CardSeedData[], source = "generated-v1"): GeneratedOutcome {
  if (cardsInDisplayOrder.length !== identity.spreadType) throw new Error("cardsInDisplayOrder length must equal spreadType");
  cardsInDisplayOrder.forEach((card, index) => { if (card.id !== identity.cardIds[index]) throw new Error(`Card order mismatch at index ${index}`); });
  const combinationKey = buildCombinationKey(identity);
  const labels = POSITION_LABELS[identity.spreadType];
  const exactSequence = cardsInDisplayOrder.map((card, index) => `${card.name} ${identity.orientations[index]}`).join(" → ");
  const cardSections = cardsInDisplayOrder.map((card, index) => cardParagraph(labels[index] ?? `Position ${index + 1}`, card, identity.orientations[index]));
  const synthesis = [orientationSummary(identity.orientations), arcanaSummary(cardsInDisplayOrder), suitSummary(cardsInDisplayOrder)].join(" ");
  const combinedResult = [
    OPENINGS[stableIndex(combinationKey, "opening", OPENINGS.length)], `The exact sequence is ${exactSequence}.`, ...cardSections,
    `Combined message: ${synthesis}`, `Guidance: ${CLOSINGS[stableIndex(combinationKey, "closing", CLOSINGS.length)]}`,
  ].join("\n\n");
  return { ...identity, combinationKey, combinedResult, source };
}
