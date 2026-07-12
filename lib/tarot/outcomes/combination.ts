import { createHash } from "node:crypto";
import type { OutcomeIdentity, OutcomeOrientation, SpreadType } from "./types";

export function validateOutcomeIdentity(input: OutcomeIdentity): void {
  if (![1, 3, 5].includes(input.spreadType)) throw new Error(`spreadType must be 1, 3, or 5; received ${input.spreadType}`);
  if (input.cardIds.length !== input.spreadType) throw new Error("cardIds length must equal spreadType");
  if (input.orientations.length !== input.spreadType) throw new Error("orientations length must equal spreadType");
  if (new Set(input.cardIds).size !== input.cardIds.length) throw new Error("cardIds must be unique within an outcome");
  for (const orientation of input.orientations) if (orientation !== "upright" && orientation !== "reversed") throw new Error(`Invalid orientation: ${orientation}`);
}

export function buildCombinationKey(input: OutcomeIdentity): string {
  validateOutcomeIdentity(input);
  return `${input.spreadType}:${input.cardIds.map((cardId, index) => `${cardId}:${input.orientations[index]}`).join("|")}`;
}

export function permutationCount(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) throw new Error(`Invalid permutation inputs n=${n}, k=${k}`);
  let result = 1n;
  for (let index = 0; index < k; index += 1) result *= BigInt(n - index);
  return result;
}

export function totalOutcomeSpace(cardCount: number, spreadType: SpreadType): bigint {
  return permutationCount(cardCount, spreadType) * (1n << BigInt(spreadType));
}

function gcd(a: bigint, b: bigint): bigint {
  let left = a < 0n ? -a : a;
  let right = b < 0n ? -b : b;
  while (right !== 0n) [left, right] = [right, left % right];
  return left;
}

function hashToBigInt(value: string): bigint {
  return BigInt(`0x${createHash("sha256").update(value).digest("hex")}`);
}

export function createAffinePermutation(modulus: bigint, seed: string) {
  if (modulus <= 0n) throw new Error("modulus must be positive");
  let multiplier = hashToBigInt(`${seed}:multiplier`) % modulus || 1n;
  while (gcd(multiplier, modulus) !== 1n) multiplier = (multiplier + 1n) % modulus || 1n;
  const offset = hashToBigInt(`${seed}:offset`) % modulus;
  return {
    multiplier, offset, modulus,
    at(sequenceIndex: bigint): bigint {
      if (sequenceIndex < 0n || sequenceIndex >= modulus) throw new Error(`sequenceIndex ${sequenceIndex} must be in [0, ${modulus})`);
      return (multiplier * sequenceIndex + offset) % modulus;
    },
  };
}

export function unrankOutcome(outcomeIndex: bigint, orderedCardIds: readonly string[], spreadType: SpreadType): OutcomeIdentity {
  const total = totalOutcomeSpace(orderedCardIds.length, spreadType);
  if (outcomeIndex < 0n || outcomeIndex >= total) throw new Error(`outcomeIndex ${outcomeIndex} is outside [0, ${total})`);
  const orientationSpace = 1n << BigInt(spreadType);
  let permutationRank = outcomeIndex / orientationSpace;
  const orientationCode = outcomeIndex % orientationSpace;
  const remaining = [...orderedCardIds];
  const cardIds: string[] = [];
  for (let position = 0; position < spreadType; position += 1) {
    const blockSize = permutationCount(remaining.length - 1, spreadType - position - 1);
    const selectedIndex = Number(permutationRank / blockSize);
    permutationRank %= blockSize;
    const [selected] = remaining.splice(selectedIndex, 1);
    if (!selected) throw new Error("Failed to unrank card permutation");
    cardIds.push(selected);
  }
  const orientations: OutcomeOrientation[] = [];
  for (let position = 0; position < spreadType; position += 1) {
    const bit = (orientationCode >> BigInt(spreadType - position - 1)) & 1n;
    orientations.push(bit === 0n ? "upright" : "reversed");
  }
  return { spreadType, cardIds, orientations };
}
