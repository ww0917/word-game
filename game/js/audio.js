// Sounds, made on the spot with WebAudio: no audio files, nothing to download. A short blip
// per event — a rising two-tone for an accepted word, a low buzz for a miss, a tick when the
// clock runs low, a little fanfare at the end of a round.
export function createAudio() {
  let context = null;
  let muted = false;

  /** Lazily open the audio context on the first user gesture, so browsers allow it. */
  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** One sine blip: `frequency` in Hz, `seconds` long, `gain` loud. */
  function blip(frequency, seconds, gain, when = 0) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(gain, ctx.currentTime + when);
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
    oscillator.connect(volume);
    volume.connect(ctx.destination);
    oscillator.start(ctx.currentTime + when);
    oscillator.stop(ctx.currentTime + when + seconds);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMuted() {
      muted = !muted;
      return muted;
    },
    /** Two rising notes: a word was accepted. */
    accept() {
      blip(523, 0.09, 0.12);
      blip(784, 0.14, 0.12, 0.08);
    },
    /** A low buzz: a guess was refused. */
    reject() {
      blip(140, 0.18, 0.12);
    },
    /** One soft tick: the clock is under ten seconds. */
    tick() {
      blip(880, 0.05, 0.06);
    },
    /** Three notes up: a round ended. */
    fanfare() {
      blip(523, 0.12, 0.12);
      blip(659, 0.12, 0.12, 0.1);
      blip(784, 0.2, 0.12, 0.2);
    },
    /** A single key click, for the on-screen keyboard. */
    key() {
      blip(660, 0.04, 0.05);
    },
  };
}
