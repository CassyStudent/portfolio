// A short paper-placement motion; final computed artwork transforms stay intact.
export function initializeProjectScrapbook() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const active = new Set();
  const pending = new Set();
  let navigating = false, settle;
  const place = element => {
    observer.unobserve(element);
    const base = getComputedStyle(element).transform;
    const original = base === 'none' ? '' : base;
    const turn = element.matches(':nth-child(even)') ? -1 : 1;
    const animation = element.animate([
      { transform: `${original} translateY(16px) rotate(${turn * -3}deg) scale(.97)`, offset: 0 },
      { transform: `${original} translateY(-3px) rotate(${turn}deg) scale(1.012)`, offset: .68 },
      { transform: `${original} translateY(1px) rotate(${turn * -.35}deg) scale(1)`, offset: .86 },
      { transform: base, offset: 1 },
    ], { duration: 850, easing: 'cubic-bezier(.22,.7,.3,1)', delay: element.classList.contains('case-note') ? (Array.from(element.parentElement.children).indexOf(element) % 3) * 100 : 0 });
    active.add(animation);
    animation.finished.then(() => active.delete(animation)).catch(() => active.delete(animation));
  };
  // Do not spend unseen paper entrances while anchor navigation passes sections.
  const release = () => {
    navigating = false;
    for (const element of pending) {
      const box = element.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0 && !preference.matches) place(element);
    }
    pending.clear();
  };
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !event.target.closest('a[href^="#"]')) return;
    navigating = true;
    clearTimeout(settle);
    settle = setTimeout(release, 220);
  });
  window.addEventListener('scroll', () => {
    if (!navigating) return;
    clearTimeout(settle);
    settle = setTimeout(release, 220);
  }, { passive: true });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target;
      if (!entry.isIntersecting) { pending.delete(element); continue; }
      if (navigating) pending.add(element);
      else place(element);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.case-polaroid, .pandora-stack, .library-hero-board, .case-note, .library-moodboard, .library-logo-process').forEach(element => observer.observe(element));
  preference.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    clearTimeout(settle);
    pending.clear();
    for (const animation of active) animation.cancel();
    active.clear();
  });
}
