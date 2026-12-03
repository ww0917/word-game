// The rules of Sparkchain: what makes a guess count, and what it is worth.
// A guess must start with the last letter of the previous word and contain the current spark
// letter. Everything else is feedback: the game tells the player exactly why a guess failed.
import { WORDS, WORDS_BY_START } from './words.js';

/** Shortest word the game accepts. */
export const MIN_WORD_LENGTH = 3;

/** Letter values, Scrabble-style: common letters are cheap, rare letters pay. */
export const LETTER_VALUES = {
  e: 1, a: 1, i: 1, o: 1, n: 1, r: 1, t: 1, l: 1, s: 1, u: 1,
  d: 2, g: 2,
  b: 3, c: 3, m: 3, p: 3,
  f: 4, h: 4, v: 4, w: 4, y: 4,
  k: 5,
  j: 8, x: 8,
  q: 10, z: 10,
};

/** The value of one letter; letters outside the table are worth 1. */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}

/**
 * Score for a word played at this point in the chain. The word pays the sum of its letter
 * values plus two per letter, times a chain multiplier that grows 10% with every link already
 * in the chain. Returns the whole points and the letter-value sum, for the feedback line.
 */
export function scoreWord(word, chainLength) {
  const letters = [...word].reduce((sum, letter) => sum + letterValue(letter), 0);
  const base = letters + word.length * 2;
  const multiplier = 1 + chainLength * 0.1;
  return { points: Math.round(base * multiplier), letters, multiplier };
}

/** Why a guess was refused, in the player's own words. */
export const REJECT_TOO_SHORT = 'too-short';
export const REJECT_WRONG_START = 'wrong-start';
export const REJECT_NO_SPARK = 'no-spark';
export const REJECT_NOT_A_WORD = 'not-a-word';
export const REJECT_USED = 'used';

/**
 * Check a guess against the current chain. `word` is the lowercased guess, `requiredStart` the
 * letter it must begin with, `spark` the letter it must contain, `used` the words already
 * played this round. Returns { ok: true } or { ok: false, reason, detail }.
 */
export function validateGuess(word, requiredStart, spark, used) {
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: REJECT_TOO_SHORT, detail: `Words need at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (word[0] !== requiredStart) {
    return { ok: false, reason: REJECT_WRONG_START, detail: `It must start with ${requiredStart.toUpperCase()}.` };
  }
  if (!word.includes(spark)) {
    return { ok: false, reason: REJECT_NO_SPARK, detail: `It must contain the spark letter ${spark.toUpperCase()}.` };
  }
  if (!WORDS.has(word)) {
    return { ok: false, reason: REJECT_NOT_A_WORD, detail: `"${word.toUpperCase()}" is not in the word list.` };
  }
  if (used.has(word)) {
    return { ok: false, reason: REJECT_USED, detail: `You already played "${word.toUpperCase()}" this round.` };
  }
  return { ok: true };
}

/** Every word that could follow `requiredStart` right now (ignoring the spark letter). */
export function candidatesFor(requiredStart) {
  return WORDS_BY_START.get(requiredStart) ?? [];
}

/**
 * Pick a spark letter for the next word: a letter that appears inside at least one candidate
 * word starting with `requiredStart`, so the next word is always possible. `random` returns a
 * float in [0, 1); `avoid` is the letter just used, so the spark always changes.
 */
export function pickSparkLetter(requiredStart, random, avoid) {
  const candidates = candidatesFor(requiredStart);
  const letters = new Set();
  for (const word of candidates) {
    for (const letter of word) letters.add(letter);
  }
  letters.delete(avoid);
  const pool = [...letters];
  if (pool.length === 0) return null;
  return pool[Math.floor(random() * pool.length)];
}

/** True when no word in the list can follow `requiredStart`: the chain has hit a dead end. */
export function isDeadEnd(requiredStart) {
  return candidatesFor(requiredStart).length === 0;
}
