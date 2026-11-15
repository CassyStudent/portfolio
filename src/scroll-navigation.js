// Share navigation intent before native smooth scrolling crosses other sections.
export function createNavigationState() {
  let active = false;
  const listeners = new Set();
  return {
    get active() { return active; },
    setActive(value) {
      if (active === value) return;
      active = value;
      listeners.forEach(listener => listener(active));
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}
export const navigationMotion = createNavigationState();

export function trackAnchorNavigation({ win = window, doc = document, state = navigationMotion } = {}) {
  let frame = 0, destination = null, hash = '', lastY = 0, lastMovement = 0, started = 0, interrupted = false;
  function finish() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    destination = null;
    state.setActive(false);
  }
  function tick(now) {
    frame = 0;
    const y = win.scrollY;
    if (Math.abs(y - lastY) > .25) { lastY = y; lastMovement = now; }
    const maxScroll = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight);
    const top = hash === '#top' ? 0 : destination.getBoundingClientRect().top + y;
    const expected = Math.max(0, Math.min(maxScroll, top));
    // Stable at the destination, or stable after the user takes over scrolling.
    if (((interrupted || Math.abs(y - expected) <= 2) && now - lastMovement >= 160) || now - started >= 4000) {
      finish();
    } else frame = win.requestAnimationFrame(tick);
  }
  function begin(nextHash) {
    const target = doc.getElementById(decodeURIComponent(nextHash.slice(1)));
    if (!target) return;
    if (frame) win.cancelAnimationFrame(frame);
    destination = target;
    hash = nextHash;
    lastY = win.scrollY;
    started = lastMovement = win.performance.now();
    interrupted = false;
    state.setActive(true);
    frame = win.requestAnimationFrame(tick);
  }
  function click(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, win.location.href);
    if (url.origin === win.location.origin && url.pathname === win.location.pathname &&
        url.search === win.location.search && url.hash) begin(url.hash);
  }
  function hashChanged() {
    const nextHash = win.location.hash || '#top';
    if (!destination || hash !== nextHash) begin(nextHash);
  }
  function interrupt() { if (destination) { interrupted = true; lastMovement = win.performance.now(); } }
  function key(event) { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interrupt(); }
  doc.addEventListener('click', click, true);
  win.addEventListener('hashchange', hashChanged);
  win.addEventListener('wheel', interrupt, { passive: true });
  win.addEventListener('touchstart', interrupt, { passive: true });
  win.addEventListener('pointerdown', interrupt, { passive: true });
  win.addEventListener('keydown', key);
  if (win.location.hash) begin(win.location.hash);
  return () => {
    finish();
    doc.removeEventListener('click', click, true);
    win.removeEventListener('hashchange', hashChanged);
    win.removeEventListener('wheel', interrupt);
    win.removeEventListener('touchstart', interrupt);
    win.removeEventListener('pointerdown', interrupt);
    win.removeEventListener('keydown', key);
  };
}
