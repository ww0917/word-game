// The screenshot scenes behind ?shot=title|play|feedback|results. Each one plays the real
// rules forward from a fresh game, steered by a simple autopilot that always picks the
// highest-scoring legal word, so the frame is what a real game looks like and the same seed
// always gives the same frame. The clock is set by hand: shots never wait on real time.
import { PHASE_RESULTS, changeSpark, nextRound, startGame, submitGuess, tick } from './game.js';
import { candidatesFor, scoreWord } from './rules.js';

/** The best legal word right now, or null when none fits the spark letter. */
function bestWord(state) {
  let best = null;
  let bestPoints = -1;
  for (const word of candidatesFor(state.requiredStart)) {
    if (!word.includes(state.spark) || state.used.has(word)) continue;
    const { points } = scoreWord(word, state.chain.length);
    if (points > bestPoints) {
      bestPoints = points;
      best = word;
    }
  }
  return best;
}

/** Play one word by the autopilot; swap the spark letter when nothing fits it. */
function playOne(state) {
  let word = bestWord(state);
  if (word === null) {
    changeSpark(state);
    word = bestWord(state);
  }
  if (word === null) return false;
  submitGuess(state, word);
  return true;
}

/** Play a whole round to the clock: one word a second, until time runs out. */
function playRound(state) {
  while (state.timeLeft > 0 && state.phase === 'playing') {
    playOne(state);
    tick(state, 1);
  }
}

/**
 * Set `state` to the named scene and return the input text to show typed in the box.
 * Any other name stages the title screen.
 */
export function stageShot(name, state) {
  startGame(state);
  if (name === 'title') {
    state.phase = 'title';
    return { input: '' };
  }
  if (name === 'play') {
    for (let i = 0; i < 6; i += 1) playOne(state);
    state.timeLeft = 37;
    // A word half-typed, to show the input box in use: the first two letters of a legal word.
    const next = bestWord(state);
    return { input: next === null ? '' : next.slice(0, 2) };
  }
  if (name === 'feedback') {
    for (let i = 0; i < 4; i += 1) playOne(state);
    state.timeLeft = 44;
    // A guess that breaks the spark rule, so the red banner explains why.
    const wrong = candidatesFor(state.requiredStart).find(
      (word) => !word.includes(state.spark) && !state.used.has(word),
    ) ?? 'zzz';
    submitGuess(state, wrong);
    return { input: '' };
  }
  // results: play all three rounds out, then step onto the results screen.
  for (let round = 0; round < 3; round += 1) {
    playRound(state);
    if (state.phase === 'round-end') nextRound(state);
    if (state.phase === PHASE_RESULTS) break;
  }
  return { input: '' };
}
