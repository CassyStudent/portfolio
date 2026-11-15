import { navigationMotion } from './scroll-navigation.js';

export const CONTACT_WORDS = ['now', 'later', 'soon'];
export const CONTACT_HOLD_MS = 3000;
export const CONTACT_TYPE_MS = 110;
export const CONTACT_ERASE_MS = 70;
export const CONTACT_GAP_MS = 250;

export function nextTypingState(state, words = CONTACT_WORDS, once = false) {
  if (state.phase === 'finished') return state;
  const length = words[state.wordIndex].length;
  if (state.phase === 'typing') {
    const visibleChars = Math.min(state.visibleChars + 1, length);
    return { ...state, visibleChars, phase: visibleChars === length ? (once ? 'finished' : 'holding') : 'typing',
      delay: visibleChars === length ? CONTACT_HOLD_MS : CONTACT_TYPE_MS };
  }
  if (state.phase === 'holding' || state.phase === 'erasing') {
    const visibleChars = Math.max(0, state.visibleChars - 1);
    return { ...state, visibleChars, phase: visibleChars === 0 ? 'gap' : 'erasing',
      delay: visibleChars === 0 ? CONTACT_GAP_MS : CONTACT_ERASE_MS };
  }
  return { wordIndex: (state.wordIndex + 1) % words.length, visibleChars: 0,
    phase: 'typing', delay: CONTACT_TYPE_MS };
}

function initializeTyping(selector, sectionSelector, words, once = false) {
  const element = document.querySelector(selector);
  const label = element?.parentElement;
  const section = document.querySelector(sectionSelector);
  if (!element || !label || !section) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, timer = null, started = false, completed = false;
  let fontReady = !document.fonts;
  let state = { wordIndex: 0, visibleChars: 0, phase: 'typing', delay: CONTACT_TYPE_MS };
  const allowed = () => visible && fontReady && !document.hidden && !preference.matches && !navigationMotion.active;
  function stop() {
    clearTimeout(timer);
    timer = null;
    label.classList.remove('is-typing');
  }
  function render() { element.textContent = words[state.wordIndex].slice(0, state.visibleChars); }
  // Clear the once-only signature before revealing the hero, even if fonts are pending.
  if (once && !preference.matches) render();
  function tick() {
    timer = null;
    if (!allowed()) return;
    state = nextTypingState(state, words, once);
    render();
    if (state.phase === 'finished') { completed = true; stop(); label.classList.add('typing-complete'); return; }
    timer = setTimeout(tick, state.delay);
  }
  function sync() {
    if (completed) return;
    if (preference.matches) {
      stop();
      element.textContent = words[0];
      if (once) { completed = true; label.classList.add('typing-complete'); return; }
      state = { wordIndex: 0, visibleChars: 0, phase: 'typing', delay: CONTACT_TYPE_MS };
      started = false;
      return;
    }
    if (!allowed()) { stop(); return; }
    if (!started) { render(); started = true; }
    label.classList.add('is-typing');
    if (timer === null) timer = setTimeout(tick, state.delay);
  }
  document.fonts?.ready.then(() => { fontReady = true; sync(); });
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  navigationMotion.subscribe(sync);
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .15);
      sync();
    }, { threshold: .15 });
    observer.observe(section);
  } else { visible = true; }
  sync();
}

export function initializeContactTyping() {
  initializeTyping('.contact-word', '#contact', CONTACT_WORDS);
}

export function initializeSignatureTyping() {
  initializeTyping('.signature-ink', '.intro', ['By Cassy Laurent'], true);
}
