// The renderer: everything the player sees, drawn from the game state into the page's DOM.
// Screens: title (with the how-to-play panel), play, round-end and results. The renderer keeps
// no game state of its own: render(state, view) paints whatever the state holds, and the
// buttons and keys call back into main.js.
import { MAX_MISSES, PHASE_PLAYING, PHASE_RESULTS, PHASE_ROUND_END, PHASE_TITLE, ROUNDS_PER_GAME } from './game.js';

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Build the on-screen keyboard inside `box`, calling `onKey` for every key pressed. */
function buildKeyboard(box, onKey) {
  for (const row of KEYBOARD_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'kb-key';
      key.textContent = letter.toUpperCase();
      key.dataset.letter = letter;
      key.addEventListener('click', () => onKey(letter));
      rowEl.appendChild(key);
    }
    if (row === 'zxcvbnm') {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'kb-key kb-wide';
      back.textContent = '⌫';
      back.addEventListener('click', () => onKey('backspace'));
      rowEl.appendChild(back);
    }
    box.appendChild(rowEl);
  }
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'kb-enter';
  enter.textContent = 'SUBMIT ⏎';
  enter.addEventListener('click', () => onKey('enter'));
  box.appendChild(enter);
}

export function createRenderer() {
  const $ = (id) => document.getElementById(id);
  const screens = {
    [PHASE_TITLE]: $('screen-title'),
    [PHASE_PLAYING]: $('screen-play'),
    [PHASE_ROUND_END]: $('screen-round'),
    [PHASE_RESULTS]: $('screen-results'),
  };

  return {
    /** Wire the buttons and the keyboard to the callbacks main.js provides. */
    bind(view) {
      $('start-btn').addEventListener('click', view.onStart);
      $('again-btn').addEventListener('click', view.onPlayAgain);
      $('next-btn').addEventListener('click', view.onNext);
      $('spark-btn').addEventListener('click', view.onNewSpark);
      $('pause-btn').addEventListener('click', view.onPause);
      $('sound-btn').addEventListener('click', view.onToggleSound);
      buildKeyboard($('keyboard'), (key) => {
        if (key === 'enter') view.onSubmit();
        else if (key === 'backspace') view.onBackspace();
        else view.onLetter(key);
      });
    },

    /** Paint the whole page from the game state and the current input text. */
    render(state, view) {
      for (const [phase, el] of Object.entries(screens)) {
        el.hidden = state.phase !== phase;
      }
      $('best-line').textContent = view.best > 0 ? `Best total: ${view.best}` : 'No games yet — be the first chain!';
      $('sound-btn').textContent = view.muted ? '🔇 Sound off' : '🔊 Sound on';
      if (state.phase === PHASE_TITLE) return;
      this.renderPlay(state, view);
      if (state.phase === PHASE_ROUND_END) this.renderRoundEnd(state);
      if (state.phase === PHASE_RESULTS) this.renderResults(state);
    },

    /** The play screen: HUD, chain, prompt, input, feedback and keyboard. */
    renderPlay(state, view) {
      $('round-label').textContent = `Round ${state.round} / ${ROUNDS_PER_GAME}`;
      const timer = $('timer');
      timer.textContent = `${Math.ceil(state.timeLeft)}s`;
      timer.classList.toggle('low', state.timeLeft <= 10);
      $('score').textContent = String(state.totalScore + state.roundScore);
      $('misses').textContent = `✕`.repeat(state.misses) + `·`.repeat(MAX_MISSES - state.misses);
      $('pause-btn').textContent = state.paused ? '▶ Resume' : '⏸ Pause';

      const chain = $('chain');
      chain.innerHTML = '';
      for (const [index, link] of state.chain.entries()) {
        if (index > 0) {
          const arrow = document.createElement('span');
          arrow.className = 'arrow';
          arrow.textContent = '→';
          chain.appendChild(arrow);
        }
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.innerHTML = `${link.word.toUpperCase()}${link.points ? `<small>+${link.points}</small>` : '<small>seed</small>'}`;
        chain.appendChild(chip);
      }

      $('req-letter').textContent = state.requiredStart.toUpperCase();
      $('spark-letter').textContent = state.spark.toUpperCase();
      const current = $('current-word');
      current.textContent = view.input === '' ? 'Type a word…' : view.input.toUpperCase();
      current.classList.toggle('empty', view.input === '');

      const feedback = $('feedback');
      feedback.className = `feedback ${state.feedback.tone}`;
      feedback.innerHTML = `<strong>${state.feedback.title}</strong><span>${state.feedback.detail}</span>`;

      const pause = $('paused-note');
      pause.hidden = !state.paused;
    },

    /** The round-end screen: what the round scored and the chain it built. */
    renderRoundEnd(state) {
      const last = state.roundScores[state.roundScores.length - 1];
      $('round-title').textContent = `Round ${state.round} over`;
      $('round-score').textContent = `${last.score} points · ${last.chain} ${last.chain === 1 ? 'word' : 'words'}`;
      $('round-best').textContent = state.bestWord
        ? `Best word so far: ${state.bestWord.toUpperCase()} (+${state.bestWordPoints})`
        : 'No word played yet.';
      $('next-btn').textContent = state.round >= ROUNDS_PER_GAME ? 'See results →' : `Start round ${state.round + 1} →`;
    },

    /** The results screen: the whole game, summed up. */
    renderResults(state) {
      $('total-score').textContent = `${state.totalScore} points`;
      $('total-chain').textContent = `Longest chain: ${state.longestChain} ${state.longestChain === 1 ? 'word' : 'words'}`;
      $('total-best').textContent = state.bestWord
        ? `Best word: ${state.bestWord.toUpperCase()} (+${state.bestWordPoints})`
        : 'No word played.';
      const rows = $('round-rows');
      rows.innerHTML = '';
      for (const row of state.roundScores) {
        const line = document.createElement('div');
        line.className = 'round-row';
        line.innerHTML = `<span>Round ${row.round}</span><span>${row.score} pts · ${row.chain} ${row.chain === 1 ? 'word' : 'words'}</span>`;
        rows.appendChild(line);
      }
    },
  };
}
