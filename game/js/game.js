// The state of a Sparkchain game: three 60-second rounds, a chain of words per round, a score,
// and the feedback for every guess. This module knows nothing about the DOM: it takes guesses
// and ticks in, and hands state and feedback out. The renderer draws whatever it holds.
import { SEED_WORDS } from './words.js';
import { isDeadEnd, pickSparkLetter, scoreWord, validateGuess } from './rules.js';

/** Seconds in one round. */
export const ROUND_SECONDS = 60;
/** Rounds in one game. */
export const ROUNDS_PER_GAME = 3;
/** Misses that end a round early. */
export const MAX_MISSES = 3;
/** Points a fresh spark letter costs. */
export const SPARK_CHANGE_COST = 5;

/** Phases the game moves through. */
export const PHASE_TITLE = 'title';
export const PHASE_PLAYING = 'playing';
export const PHASE_ROUND_END = 'round-end';
export const PHASE_RESULTS = 'results';

/** A fresh game, waiting on the title screen. */
export function createGame(random) {
  return {
    random,
    phase: PHASE_TITLE,
    round: 1,
    timeLeft: ROUND_SECONDS,
    paused: false,
    // This round's chain, the seed word first, and the words already played in it.
    chain: [],
    used: new Set(),
    requiredStart: 'e',
    spark: 'a',
    misses: 0,
    roundScore: 0,
    roundLongestChain: 0,
    // The whole game so far.
    totalScore: 0,
    roundScores: [],
    bestWord: null,
    bestWordPoints: 0,
    longestChain: 0,
    // The last thing the game said to the player.
    feedback: { tone: 'info', title: 'Welcome to Sparkchain!', detail: 'Press START and build the longest chain you can.' },
  };
}

/** The last letter of a word, the letter the next word must start with. */
function lastLetter(word) {
  return word[word.length - 1];
}

/** Start a round: a fresh seed word, a fresh chain, a fresh spark letter. */
function startRound(state, round) {
  const seeds = [...SEED_WORDS];
  // The seed for this round, shuffled by the game's own random source so ?seed= fixes it.
  const seed = seeds[Math.floor(state.random() * seeds.length)];
  state.round = round;
  state.phase = PHASE_PLAYING;
  state.timeLeft = ROUND_SECONDS;
  state.paused = false;
  state.chain = [{ word: seed, points: 0 }];
  state.used = new Set([seed]);
  state.requiredStart = lastLetter(seed);
  state.spark = pickSparkLetter(state.requiredStart, state.random, null);
  state.misses = 0;
  state.roundScore = 0;
  state.roundLongestChain = 1;
  state.feedback = {
    tone: 'info',
    title: `Round ${round} — seed word: ${seed.toUpperCase()}`,
    detail: `Next word starts with ${state.requiredStart.toUpperCase()} and must contain ${state.spark.toUpperCase()}.`,
  };
}

/** Start a whole game from the title screen. */
export function startGame(state) {
  state.totalScore = 0;
  state.roundScores = [];
  state.bestWord = null;
  state.bestWordPoints = 0;
  state.longestChain = 0;
  startRound(state, 1);
}

/** Move on from a round-end screen: the next round, or the results after the last one. */
export function nextRound(state) {
  if (state.round >= ROUNDS_PER_GAME) {
    state.phase = PHASE_RESULTS;
    return;
  }
  startRound(state, state.round + 1);
}

/** End the current round: bank its score and show the round summary. */
function endRound(state, reason) {
  state.phase = PHASE_ROUND_END;
  state.totalScore += state.roundScore;
  state.roundScores.push({ round: state.round, score: state.roundScore, chain: Math.max(state.roundLongestChain, state.chain.length) });
  if (state.chain.length > state.longestChain) state.longestChain = state.chain.length;
  state.feedback = {
    tone: 'info',
    title: reason,
    detail: `Round ${state.round} scored ${state.roundScore} points in ${Math.max(state.roundLongestChain, state.chain.length)} words.`,
  };
}

/** A fresh seed after a dead end: the chain restarts, the score stays. */
function reseed(state) {
  if (state.chain.length > state.roundLongestChain) state.roundLongestChain = state.chain.length;
  const seeds = [...SEED_WORDS].filter((word) => !state.used.has(word));
  const seed = seeds[Math.floor(state.random() * seeds.length)] ?? SEED_WORDS[0];
  state.chain = [{ word: seed, points: 0 }];
  state.used = new Set([seed]);
  state.requiredStart = lastLetter(seed);
  state.spark = pickSparkLetter(state.requiredStart, state.random, null);
  state.feedback = {
    tone: 'info',
    title: `Dead end — fresh seed: ${seed.toUpperCase()}`,
    detail: `No word starts with that letter. Chain restarts from ${seed.toUpperCase()}.`,
  };
}

/**
 * Play one guess. Returns true when the guess was accepted, false when it was refused (or
 * when no round is running). The outcome is in state.feedback, and a good guess grows the
 * chain, the score and the spark letter. Three misses end the round early.
 */
export function submitGuess(state, raw) {
  if (state.phase !== PHASE_PLAYING || state.paused) return false;
  const word = raw.trim().toLowerCase();
  const check = validateGuess(word, state.requiredStart, state.spark, state.used);
  if (!check.ok) {
    state.misses += 1;
    state.feedback = { tone: 'bad', title: 'Not accepted.', detail: check.detail };
    if (state.misses >= MAX_MISSES) endRound(state, 'Three misses — round over.');
    return false;
  }
  const scored = scoreWord(word, state.chain.length);
  state.chain.push({ word, points: scored.points });
  state.used.add(word);
  state.roundScore += scored.points;
  if (state.chain.length > state.roundLongestChain) state.roundLongestChain = state.chain.length;
  if (scored.points > state.bestWordPoints) {
    state.bestWord = word;
    state.bestWordPoints = scored.points;
  }
  if (state.chain.length > state.longestChain) state.longestChain = state.chain.length;
  const nextStart = lastLetter(word);
  if (isDeadEnd(nextStart)) {
    reseed(state);
    return true;
  }
  state.requiredStart = nextStart;
  state.spark = pickSparkLetter(state.requiredStart, state.random, state.spark);
  state.feedback = {
    tone: 'good',
    title: `+${scored.points} — ${word.toUpperCase()}!`,
    detail: `Letters ${scored.letters} + length bonus, ×${scored.multiplier.toFixed(1)} chain. Next: ${state.requiredStart.toUpperCase()}… with ${state.spark.toUpperCase()}.`,
  };
  return true;
}

/** Swap the spark letter for a new one, at a cost: for when no word comes to mind. */
export function changeSpark(state) {
  if (state.phase !== PHASE_PLAYING || state.paused) return;
  const next = pickSparkLetter(state.requiredStart, state.random, state.spark);
  if (next === null) return;
  state.spark = next;
  state.roundScore = Math.max(0, state.roundScore - SPARK_CHANGE_COST);
  state.feedback = {
    tone: 'info',
    title: `New spark: ${next.toUpperCase()} (−${SPARK_CHANGE_COST})`,
    detail: `Your word must now contain ${next.toUpperCase()}.`,
  };
}

/** Advance the round clock by `seconds`; the round ends at zero. */
export function tick(state, seconds) {
  if (state.phase !== PHASE_PLAYING || state.paused) return;
  state.timeLeft -= seconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endRound(state, 'Time up — round over.');
  }
}

/** Pause or resume a running round. */
export function setPaused(state, paused) {
  if (state.phase === PHASE_PLAYING) state.paused = paused;
}
