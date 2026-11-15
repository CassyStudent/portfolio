import { trackAnchorNavigation } from './scroll-navigation.js';

// Pick the section passing the upper third of the viewport, including short footers.
export function activeSectionIndex(boxes, height, atBottom = false) {
  if (atBottom) return boxes.length - 1;
  // A short mobile hero is still the entry section when the page is at the top.
  if (boxes.length && boxes[0].top >= -2) return 0;
  let active = 0;
  for (let index = 0; index < boxes.length; index++) {
    if (boxes[index].top <= height * .35) active = index;
  }
  return active;
}

export function initializePageNavigation() {
  trackAnchorNavigation();
  const nav = document.querySelector('.section-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => link.hash === '#top'
    ? document.querySelector('.intro') : document.querySelector(link.hash));
  if (sections.some(section => !section)) return;
  const toggle = nav.querySelector('.section-nav-toggle');
  function close() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
  }
  nav.classList.add('is-enhanced');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  links.forEach(link => link.addEventListener('click', () => {
    if (matchMedia('(max-width: 600px)').matches) {
      close();
      toggle.focus({ preventScroll: true });
    }
  }));
  document.addEventListener('pointerdown', event => { if (!nav.contains(event.target)) close(); });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); toggle.focus({ preventScroll: true }); }
  });
  let frame = 0;
  function update() {
    frame = 0;
    const atBottom = window.scrollY > 0 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const active = activeSectionIndex(sections.map(section => section.getBoundingClientRect()), window.innerHeight, atBottom);
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule, { once: true });
  update();
}
