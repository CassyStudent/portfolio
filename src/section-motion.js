import { cartReleaseFrames, cartTipFrames, cartReleaseTime, CART_TIP_DURATION, CART_FLIGHT_DURATION, stickerFrames, revealFrames } from './motion-geometry.js';
import { navigationMotion } from './scroll-navigation.js';
import { visibleEnough, motionAction } from './motion-visibility.js';
import { activeSectionIndex } from './page-navigation.js';

export function initializeSectionMotion() {
  const intro = document.querySelector('.intro');
  const about = document.querySelector('#about');
  const projects = document.querySelector('#projects');
  const collage = document.querySelector('.skill-collage');
  const contact = document.querySelector('#contact');
  const cart = document.querySelector('.cart');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!about || !collage || !cart) return;
  if (preference.matches || !Element.prototype.animate) {
    for (const group of [intro, about, projects, collage, contact]) {
      if (group?.dataset) group.dataset.motionState = 'finished';
    }
    return; // Nothing is hidden by CSS when scripts, motion or APIs are unavailable.
  }

  initializeProjectFeedback(preference);
  const records = [];
  const bindings = [];
  let disposed = false;
  let resizeFrame = 0;
  let playbackFrame = 0;
  let unsubscribeNavigation = () => {};
  function layoutBox(element) {
    const parent = element.offsetParent;
    const origin = parent ? parent.getBoundingClientRect() : { left: 0, top: 0 };
    return {
      left: origin.left + (parent?.clientLeft || 0) + element.offsetLeft,
      top: origin.top + (parent?.clientTop || 0) + element.offsetTop,
      width: element.offsetWidth, height: element.offsetHeight,
    };
  }
  function status(group) {
    const members = records.filter(record => record.group === group);
    group.dataset.motionState = members.every(record => record.state === 'finished') ? 'finished'
      : members.some(record => record.state === 'running') ? 'running'
      : members.some(record => record.state === 'paused') ? 'paused' : 'waiting';
  }
  function settle(record) {
    if (record.state === 'finished') return;
    record.state = 'finished';
    record.animation.cancel();
    record.element.style.willChange = record.previousWillChange;
    record.element.dataset.motionState = 'finished';
    status(record.group);
    if (records.every(item => item.state === 'finished')) cleanup();
  }
  function create(element, group, frames, timing, name) {
    if (!element || !group) return null;
    const baseTransform = getComputedStyle(element).transform;
    const measuredFrames = () => frames().map(frame => ({
      ...frame,
      transform: frame.transform + (baseTransform === 'none' ? '' : ' ' + baseTransform),
    }));
    const record = { element, group, frames: measuredFrames, previousWillChange: element.style.willChange, state: 'waiting', plays: 0 };
    const animation = element.animate(measuredFrames(), { ...timing, fill: 'both' });
    animation.id = 'portfolio-' + name;
    animation.pause();
    animation.currentTime = 0;
    record.animation = animation;
    element.dataset.motionState = 'waiting';
    records.push(record);
    animation.finished.then(() => settle(record)).catch(() => {});
    return record;
  }
  function play(record) {
    if (!record || disposed || record.state !== 'waiting') return;
    record.animation.effect.setKeyframes(record.frames());
    record.element.style.willChange = 'transform, opacity';
    record.state = 'running';
    record.element.dataset.motionState = 'running';
    record.element.dataset.motionPlays = String(++record.plays);
    record.animation.play();
    status(record.group);
  }
  function pause(record) {
    if (record.state !== 'running') return;
    record.animation.pause();
    record.state = 'paused';
    record.element.dataset.motionState = 'paused';
    record.element.style.willChange = record.previousWillChange;
    status(record.group);
  }
  function inView(element) {
    return visibleEnough(layoutBox(element), { width: innerWidth, height: innerHeight });
  }
  function updatePlayback() {
    playbackFrame = 0;
    if (disposed) return;
    const blocked = navigationMotion.active || document.hidden;
    const groups = [intro, about, collage, projects, contact].filter(Boolean);
    const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const active = groups[activeSectionIndex(groups.map(group => layoutBox(group)), innerHeight, atBottom)];
    // Read layout before changing playback, so moving stickers cannot gate themselves.
    const eligibility = bindings.map(binding => !blocked && (!binding.requireActiveSection || binding.members[0].group === active) && inView(binding.target) && binding.gate());
    bindings.forEach((binding, index) => binding.members.forEach(record => {
      const action = motionAction(record.state, eligibility[index]);
      if (action === 'start') play(record);
      else if (action === 'pause') pause(record);
      else if (action === 'resume') {
        record.state = 'running';
        record.element.dataset.motionState = 'running';
        record.element.style.willChange = 'transform, opacity';
        record.animation.play();
        status(record.group);
      }
    }));
  }
  function schedulePlayback() {
    if (!disposed && !playbackFrame) playbackFrame = requestAnimationFrame(updatePlayback);
  }
  function observeOnce(members, target, gate = () => true, { requireActiveSection = true } = {}) {
    members = members.filter(Boolean);
    if (!target || !members.length) return;
    bindings.push({ members, target, gate, requireActiveSection });
  }

  const layers = [...document.querySelectorAll('.intro-layer')];
  const introRecords = layers.map(element => {
    const portrait = element.classList.contains('intro-portrait');
    const arrow = element.classList.contains('intro-arrow');
    return create(element, intro, () => revealFrames(layoutBox(element), arrow ? .012 : .022, arrow ? 1 : .985),
      { duration: portrait ? 850 : arrow ? 500 : 800, delay: portrait ? 180 : arrow ? 700 : 0, easing: 'cubic-bezier(.2,.65,.3,1)' }, 'intro-' + element.classList[1]);
  });
  observeOnce(introRecords, intro);
  const stickerRecords = [...document.querySelectorAll('.about-decoration')].map((element, index) => create(
    element, about, () => stickerFrames(layoutBox(element), index, document.documentElement.clientWidth),
    { duration: [1040, 1160, 1100, 1080, 1200][index % 5], delay: [0, 280, 560, 140, 420][index % 5], easing: 'linear' }, 'sticker-' + index,
  ));
  for (const record of stickerRecords) observeOnce([record], record.element, () => inView(about));

  const icons = [...document.querySelectorAll('.tool img')];
  const cartTransform = getComputedStyle(cart).transform;
  const cartMatrix = new DOMMatrixReadOnly(cartTransform === 'none' ? undefined : cartTransform);
  const cartBasis = Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map(key => [key, cartMatrix[key]]));
  const cartAngle = Math.atan2(cartBasis.b, cartBasis.a) * 180 / Math.PI;
  const cartRecord = create(cart, collage, () => cartTipFrames(cartAngle),
    { duration: CART_TIP_DURATION, easing: 'linear' }, 'cart-tip');
  const iconRecords = icons.map((element, index) => create(
    element, collage, () => cartReleaseFrames(element.closest('.tool').getBoundingClientRect(), layoutBox(cart), index, icons.length, cartBasis),
    { duration: cartReleaseTime(index) + CART_FLIGHT_DURATION, easing: 'linear' }, 'icon-' + index,
  ));
  observeOnce([cartRecord, ...iconRecords], cart);

  const projectArt = document.querySelector('.project-art');
  const projectRecord = create(projectArt, projects, () => revealFrames(layoutBox(projectArt), .012, 1),
    { duration: 650, easing: 'ease-out' }, 'projects-heading');
  // A Projects return link can reach max scroll on tall screens. Contact then
  // owns the navigation highlight, but the visible project artwork must still play.
  observeOnce([projectRecord], projectArt, () => inView(projects), { requireActiveSection: false });
  const contactRecords = ['.contact-artwork', '.contact-links'].map((selector, index) => {
    const element = document.querySelector(selector);
    return create(element, contact, () => revealFrames(layoutBox(element), .025, 1),
      { duration: 600, delay: index * 100, easing: 'ease-out' }, 'contact-' + index);
  });
  observeOnce(contactRecords, contact);
  // Keyboard users must never focus an invisible contact link.
  contact?.addEventListener('focusin', () => contactRecords.filter(Boolean).forEach(settle), { once: true });
  [...new Set(records.map(record => record.group))].forEach(status);
  unsubscribeNavigation = navigationMotion.subscribe(active => {
    if (active) records.forEach(pause);
    schedulePlayback();
  });
  function visibilityChanged() {
    if (document.hidden) records.forEach(pause);
    schedulePlayback();
  }
  window.addEventListener('scroll', schedulePlayback, { passive: true });
  window.addEventListener('pageshow', schedulePlayback);
  document.addEventListener('visibilitychange', visibilityChanged);
  schedulePlayback();

  function updateGeometry() {
    resizeFrame = 0;
    if (disposed) return;
    for (const record of records) if (record.state !== 'finished') {
      record.animation.effect.setKeyframes(record.frames());
    }
    schedulePlayback();
  }
  function scheduleResize() {
    if (!disposed && !resizeFrame) resizeFrame = requestAnimationFrame(updateGeometry);
  }
  const sizeObserver = window.ResizeObserver ? new ResizeObserver(scheduleResize) : null;
  for (const element of [intro, about, collage]) if (element) sizeObserver?.observe(element);
  window.addEventListener('resize', scheduleResize, { passive: true });
  function reduceMotion(event) { if (event.matches) records.forEach(settle); }
  preference.addEventListener('change', reduceMotion);
  function cleanup() {
    if (disposed) return;
    disposed = true;
    unsubscribeNavigation();
    window.removeEventListener('scroll', schedulePlayback);
    window.removeEventListener('pageshow', schedulePlayback);
    document.removeEventListener('visibilitychange', visibilityChanged);
    sizeObserver?.disconnect();
    window.removeEventListener('resize', scheduleResize);
    preference.removeEventListener('change', reduceMotion);
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    if (playbackFrame) cancelAnimationFrame(playbackFrame);
  }
}

export function initializeProjectFeedback(preference) {
  const active = new Set();
  const byButton = new WeakMap();
  for (const button of document.querySelectorAll('.project-title')) {
    button.addEventListener('click', event => {
      if (preference.matches || event.detail === 0) return;
      if (event.pointerType !== 'touch' && !matchMedia('(hover: none)').matches) return;
      byButton.get(button)?.cancel();
      const animation = button.animate([
        { offset: 0, transform: 'translateY(0)', color: 'var(--dark-grey)' },
        { offset: .45, transform: 'translateY(-5px)', color: 'var(--dark-pink)' },
        { offset: .6, transform: 'translateY(-5px)', color: 'var(--dark-pink)' },
        { offset: 1, transform: 'translateY(0)', color: 'var(--dark-grey)' },
      ], { duration: 650, easing: 'ease-out' });
      active.add(animation);
      byButton.set(button, animation);
      animation.finished.finally(() => { active.delete(animation); animation.cancel(); }).catch(() => {});
    });
  }
  preference.addEventListener('change', event => {
    if (event.matches) { active.forEach(animation => animation.cancel()); active.clear(); }
  });
}
