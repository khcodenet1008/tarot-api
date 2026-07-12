import type { ArcanaType, Suit } from "@prisma/client";

export type Orientation = "upright" | "reversed";
export type TarotCard = {
  id: string;
  name: string;
  arcanaType: ArcanaType;
  suit: Suit | null;
  meaningUpright: string;
  meaningReversed: string;
  simpleMeaningUpright: string;
  simpleMeaningReversed: string;
};

export type InterpretedCard = TarotCard & {
  position: string;
  orientation: Orientation;
  meaning: string;
  simpleMeaning: string;
};
