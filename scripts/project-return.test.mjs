import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { activeSectionIndex } from '../src/page-navigation.js';
import { motionAction, visibleEnough } from '../src/motion-visibility.js';
import { createNavigationState } from '../src/scroll-navigation.js';

function returnToProjects({ blocked = false } = {}) {
  const windowEvents = new Map(), documentEvents = new Map(), frames = new Map();
  let frameId = 0;
  const box = (top, width = 1272, height = 700) => {
    const element = { dataset: {}, style: {}, offsetLeft: 0, offsetTop: top,
      offsetWidth: width, offsetHeight: height, offsetParent: null,
      addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top, width, height }) };
    element.animate = () => {
      const animation = { effect: { setKeyframes() {} }, finished: new Promise(() => {}),
        playCount: 0, pause() {}, cancel() {}, play() { this.playCount++; } };
      element.animation = animation;
      return animation;
    };
    return element;
  };
  const intro = box(-3000), about = box(-2000), collage = box(-1000);
  const projects = box(13, 1272, 717), artwork = box(49, 1272, 555);
  const contact = box(797, 1272, 388), cart = box(-900, 400, 500);
  const sticker = box(-1800, 100, 100), links = box(850, 500, 200);
  const elements = { '.intro': intro, '#about': about, '#projects': projects,
    '.project-art': artwork, '.skill-collage': collage, '#contact': contact,
    '.cart': cart, '.contact-artwork': contact, '.contact-links': links };
  const nav = createNavigationState();
  nav.setActive(blocked);
  const document = { hidden: false, documentElement: { clientWidth: 1272, scrollHeight: 2185 },
    querySelector: selector => elements[selector],
    querySelectorAll: selector => selector === '.about-decoration' ? [sticker] : [],
    addEventListener: (name, callback) => documentEvents.set(name, callback),
    removeEventListener: name => documentEvents.delete(name) };
  const requestAnimationFrame = callback => { const id = ++frameId; frames.set(id, callback); return id; };
  const window = { addEventListener: (name, callback) => windowEvents.set(name, callback),
    removeEventListener: name => windowEvents.delete(name) };
  const staticFrames = () => [{ transform: 'translateY(0)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }];
  const context = { document, window, navigationMotion: nav, activeSectionIndex, motionAction, visibleEnough,
    innerWidth: 1272, innerHeight: 1185, scrollY: 1000,
    requestAnimationFrame, cancelAnimationFrame: id => frames.delete(id),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: () => ({ transform: 'none' }), Element: { prototype: { animate() {} } },
    DOMMatrixReadOnly: class { constructor() { Object.assign(this, { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); } },
    cartReleaseFrames: staticFrames, cartTipFrames: staticFrames, stickerFrames: staticFrames,
    revealFrames: staticFrames, cartReleaseTime: () => 0, CART_TIP_DURATION: 500, CART_FLIGHT_DURATION: 500 };
  const source = fs.readFileSync(new URL('../src/section-motion.js', import.meta.url), 'utf8')
    .replace(/^import .*;\r?\n/gm, '').replace(/export function /g, 'function ');
  vm.runInNewContext(source + '\ninitializeSectionMotion();', context);
  return { artwork, cart, sticker, nav, document, windowEvents, documentEvents,
    flush() { const pending = [...frames.values()]; frames.clear(); pending.forEach(callback => callback()); } };
}

test('returning to Projects at max scroll reveals its artwork even when Contact is active', () => {
  const page = returnToProjects();
  page.flush();
  assert.equal(page.artwork.dataset.motionState, 'running');
  assert.equal(page.artwork.animation.playCount, 1);
  assert.equal(page.cart.dataset.motionState, 'waiting');
  assert.equal(page.sticker.dataset.motionState, 'waiting');
});

test('anchor travel still defers project motion until navigation settles', () => {
  const page = returnToProjects({ blocked: true });
  page.flush();
  assert.equal(page.artwork.dataset.motionState, 'waiting');
  page.nav.setActive(false);
  page.flush();
  assert.equal(page.artwork.dataset.motionState, 'running');
});

test('a restored page resumes visible project artwork without starting a second entrance', () => {
  const page = returnToProjects();
  page.flush();
  page.document.hidden = true;
  page.documentEvents.get('visibilitychange')();
  page.flush();
  assert.equal(page.artwork.dataset.motionState, 'paused');
  page.document.hidden = false;
  page.windowEvents.get('pageshow')();
  page.flush();
  assert.equal(page.artwork.dataset.motionState, 'running');
  assert.equal(page.artwork.dataset.motionPlays, '1');
});
