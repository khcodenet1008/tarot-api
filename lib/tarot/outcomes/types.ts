export type SpreadType = 1 | 3 | 5;
export type OutcomeOrientation = "upright" | "reversed";

export interface CardSeedData {
  id: string;
  name: string;
  arcanaType: "MAJOR" | "MINOR";
  suit: "WANDS" | "CUPS" | "SWORDS" | "PENTACLES" | null;
  meaningUpright: string;
  meaningReversed: string;
  simpleMeaningUpright: string;
  simpleMeaningReversed: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
}

export interface OutcomeIdentity {
  spreadType: SpreadType;
  cardIds: string[];
  orientations: OutcomeOrientation[];
}

export interface GeneratedOutcome extends OutcomeIdentity {
  combinationKey: string;
  combinedResult: string;
  source: string;
}
