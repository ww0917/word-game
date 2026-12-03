// Physical keyboard input: letters append to the guess, Enter submits, Backspace deletes,
// P pauses, M toggles sound. The on-screen keyboard in render.js calls the same callbacks.
export function createInput(callbacks) {
  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      callbacks.onLetter(key.toLowerCase());
      event.preventDefault();
    } else if (key === 'Enter') {
      callbacks.onSubmit();
      event.preventDefault();
    } else if (key === 'Backspace') {
      callbacks.onBackspace();
      event.preventDefault();
    } else if (key === 'p' || key === 'P') {
      callbacks.onPause();
    } else if (key === 'm' || key === 'M') {
      callbacks.onToggleSound();
    }
  }
  document.addEventListener('keydown', onKeyDown);
  return {
    destroy() {
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}
