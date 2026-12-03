// Boot and the one loop: the game state, the renderer, the keyboard and the sounds, wired
// together. The clock ticks once a second while a round runs. The best total is kept in
// localStorage, so it lasts between visits.
//
// ?seed=N fixes the seed words and spark letters. ?shot=title|play|feedback|results (with
// &seed=N) stages that scene instead of running the game, paints it once and sets
// window.__shotReady for a screenshot.
import { createAudio } from './audio.js';
import { PHASE_PLAYING, changeSpark, createGame, nextRound, setPaused, startGame, submitGuess, tick } from './game.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** Best total ever, kept across visits. */
const BEST_KEY = 'sparkchain-best';

/** A small deterministic random source: the same seed deals the same game. */
function createRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const audio = createAudio();
const renderer = createRenderer();
const state = createGame(createRandom(seed));
const view = { input: '', best: readBest(), muted: false };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The one place the page is repainted from. */
function paint() {
  renderer.render(state, view);
}

/** A guess was accepted or refused: play the matching sound and repaint. */
function afterGuess(wasAccepted) {
  if (wasAccepted) audio.accept();
  else audio.reject();
  paint();
}

const callbacks = {
  onStart() {
    audio.accept();
    startGame(state);
    view.input = '';
    paint();
  },
  onPlayAgain() {
    audio.accept();
    startGame(state);
    view.input = '';
    paint();
  },
  onNext() {
    audio.accept();
    nextRound(state);
    view.input = '';
    paint();
  },
  onSubmit() {
    if (state.phase !== PHASE_PLAYING || view.input === '') return;
    const accepted = submitGuess(state, view.input);
    view.input = '';
    afterGuess(accepted);
    if (state.phase !== PHASE_PLAYING) audio.fanfare();
  },
  onLetter(letter) {
    if (state.phase !== PHASE_PLAYING || state.paused) return;
    if (view.input.length < 8) {
      view.input += letter;
      audio.key();
      paint();
    }
  },
  onBackspace() {
    view.input = view.input.slice(0, -1);
    paint();
  },
  onNewSpark() {
    if (state.phase !== PHASE_PLAYING) return;
    changeSpark(state);
    audio.key();
    paint();
  },
  onPause() {
    if (state.phase !== PHASE_PLAYING) return;
    setPaused(state, !state.paused);
    paint();
  },
  onToggleSound() {
    view.muted = audio.toggleMuted();
    paint();
  },
};

function runShot(name) {
  const staged = stageShot(name, state);
  view.input = staged.input;
  paint();
  window.__shotReady = true;
}

function runGame() {
  renderer.bind(callbacks);
  createInput(callbacks);
  paint();
  let lastTick = performance.now();
  let lastWholeSecond = Math.ceil(state.timeLeft);
  let lastPhase = state.phase;
  // The clock: one tick a second while a round runs, and a warning tick under ten seconds.
  setInterval(() => {
    if (state.phase !== PHASE_PLAYING || state.paused) {
      lastTick = performance.now();
      lastPhase = state.phase;
      return;
    }
    const now = performance.now();
    const elapsed = (now - lastTick) / 1000;
    lastTick = now;
    tick(state, elapsed);
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) audio.tick();
    }
    // Once, when a round ends: fanfare, and bank the best total.
    if (lastPhase === PHASE_PLAYING && state.phase !== PHASE_PLAYING) {
      audio.fanfare();
      if (state.totalScore > view.best) {
        view.best = state.totalScore;
        saveBest(view.best);
      }
    }
    lastPhase = state.phase;
    paint();
  }, 100);
}

if (shot) {
  renderer.bind(callbacks);
  runShot(shot);
} else {
  runGame();
}
