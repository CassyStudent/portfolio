import test from 'node:test';
import assert from 'node:assert/strict';
import { basketPoint, cartFlightFrames, cartTipFrames, cartTiltAt, cartReleaseFrames, cartReleaseTime, tippedBasketPoint, CART_TIP_DURATION, CART_FLIGHT_DURATION, stickerFrames, revealFrames, handwritingFrames, IDENTITY } from '../src/motion-geometry.js';

const close = (a, b) => assert(Math.abs(a - b) < .002, a + ' differs from ' + b);
const xy = frame => frame.transform.match(/translate3d\(([-\d.]+)px, ([-\d.]+)px/).slice(1).map(Number);
const cart = { left: 30, top: 90, width: 420, height: 520 };
const icon = { left: 800, top: 370, width: 90, height: 90 };

test('all twelve flights start inside the basket and finish at native identity', () => {
  for (let i = 0; i < 12; i++) {
    const anchor = basketPoint(cart, i, 12);
    assert(anchor.x > cart.left + cart.width * .29 && anchor.x < cart.left + cart.width * .72);
    assert(anchor.y > cart.top + cart.height * .34 && anchor.y < cart.top + cart.height * .55);
    const frames = cartFlightFrames(icon, cart, i, 12);
    const [x, y] = xy(frames[0]);
    close(icon.left + icon.width / 2 + x, anchor.x);
    close(icon.top + icon.height / 2 + y, anchor.y);
    assert.equal(frames.at(-1).transform, IDENTITY);
    assert.equal(frames.at(-1).opacity, 1);
    assert(frames.every((frame, index) => !index || frame.offset > frames[index - 1].offset));
  }
});

test('flight distances scale with rendered geometry rather than a viewport preset', () => {
  const scale = box => Object.fromEntries(Object.entries(box).map(([key, value]) => [key, value * 2]));
  const a = cartFlightFrames(icon, cart, 4, 12);
  const b = cartFlightFrames(scale(icon), scale(cart), 4, 12);
  for (let i = 0; i < a.length - 1; i++) {
    const [x, y] = xy(a[i]);
    const [xx, yy] = xy(b[i]);
    close(xx, x * 2);
    close(yy, y * 2);
  }
});

test('scrolling or translating both boxes does not change a flight', () => {
  const shift = box => ({ ...box, left: box.left + 213, top: box.top - 780 });
  assert.deepEqual(cartFlightFrames(icon, cart, 0, 12), cartFlightFrames(shift(icon), shift(cart), 0, 12));
});

test('paths curve and mobile targets are measured independently', () => {
  const frames = cartFlightFrames(icon, cart, 0, 12);
  const [x, y] = xy(frames[0]);
  const [mx, my] = xy(frames[10]);
  assert(Math.abs(x * my - y * mx) > 1, 'Flight must not be collinear');
  const mobile = cartFlightFrames({ left: 250, top: 270, width: 40, height: 40 }, { left: 0, top: 90, width: 170, height: 210 }, 0, 12);
  assert.notDeepEqual(xy(mobile[0]), xy(frames[0]));
  assert.equal(mobile.at(-1).transform, IDENTITY);
});

test('cart and varied sticker effects settle without residual translation, rotation or scale', () => {
  assert.equal(cartTipFrames().at(-1).transform, IDENTITY);
  const first = stickerFrames(icon, 0);
  const second = stickerFrames(icon, 1);
  assert.notEqual(first[0].transform, second[0].transform);
  assert.equal(first[0].opacity, 0);
  for (let i = 0; i < 5; i++) assert.equal(stickerFrames(icon, i).at(-1).transform, IDENTITY);
});


test('reduced motion leaves the original artwork visible without creating animation effects', async () => {
  const about = { dataset: {} }, collage = { dataset: {} };
  const savedDocument = globalThis.document, savedMatchMedia = globalThis.matchMedia;
  globalThis.document = {
    querySelector: selector => selector === '#about' ? about : selector === '.skill-collage' ? collage : {},
    querySelectorAll: () => [{}],
  };
  globalThis.matchMedia = () => ({ matches: true });
  try {
    const { initializeSectionMotion } = await import('../src/section-motion.js');
    // No Element/Animation/Observer mock is supplied: accessing one would fail.
    initializeSectionMotion();
    assert.equal(about.dataset.motionState, 'finished');
    assert.equal(collage.dataset.motionState, 'finished');
    assert.equal(about.style, undefined);
  } finally {
    if (savedDocument === undefined) delete globalThis.document; else globalThis.document = savedDocument;
    if (savedMatchMedia === undefined) delete globalThis.matchMedia; else globalThis.matchMedia = savedMatchMedia;
  }
});


test('intro/contact reveals and handwriting restore the exact native endpoint', () => {
  assert.equal(revealFrames(icon).at(-1).transform, IDENTITY);
  assert.equal(revealFrames(icon).at(-1).opacity, 1);
  const script = handwritingFrames();
  assert.equal(script[0].opacity, 0);
  assert.equal(script.at(-1).opacity, 1);
  assert.equal(script.at(-1).transform, IDENTITY);
  assert.match(script.at(-1).clipPath, /-15%/);
});

test('sticker entrances keep their rotated bounds inside either viewport edge', () => {
  for (const left of [0, 260]) for (let index = 0; index < 5; index++) {
    const rect = { left, top: 100, width: 60, height: 100 };
    for (const frame of stickerFrames(rect, index, 320)) {
      const [x] = xy(frame);
      const rotation = +frame.transform.match(/rotate\(([-\d.]+)deg/)[1] * Math.PI / 180;
      const scale = +frame.transform.match(/scale\(([-\d.]+)/)[1];
      const extent = scale * (rect.width * Math.abs(Math.cos(rotation)) + rect.height * Math.abs(Math.sin(rotation))) / 2;
      const center = rect.left + rect.width / 2 + x;
      assert(center - extent >= -.002);
      assert(center + extent <= 320.002);
    }
  }
});


test('touch feedback pulses and returns, while keyboard and reduced motion avoid duplicate effects', async () => {
  const { initializeProjectFeedback } = await import('../src/section-motion.js');
  const oldDocument = globalThis.document, oldMatchMedia = globalThis.matchMedia;
  let click, onPreference, created = 0, canceled = 0, captured;
  const button = {
    addEventListener: (_, callback) => { click = callback; },
    animate: (frames, options) => {
      created++;
      captured = { frames, options };
      return { cancel: () => { canceled++; }, finished: new Promise(() => {}) };
    },
  };
  const preference = { matches: false, addEventListener: (_, callback) => { onPreference = callback; } };
  globalThis.document = { querySelectorAll: () => [button] };
  globalThis.matchMedia = () => ({ matches: false });
  try {
    initializeProjectFeedback(preference);
    click({ detail: 1, pointerType: 'touch' });
    assert.equal(created, 1);
    assert.equal(captured.frames[1].transform, 'translateY(-5px)');
    assert.equal(captured.frames.at(-1).transform, 'translateY(0)');
    assert.equal(captured.options.duration, 650);
    click({ detail: 0, pointerType: '' });
    click({ detail: 1, pointerType: 'mouse' });
    assert.equal(created, 1);
    preference.matches = true;
    onPreference({ matches: true });
    assert.equal(canceled, 1);
    click({ detail: 1, pointerType: 'touch' });
    assert.equal(created, 1);
  } finally {
    if (oldDocument === undefined) delete globalThis.document; else globalThis.document = oldDocument;
    if (oldMatchMedia === undefined) delete globalThis.matchMedia; else globalThis.matchMedia = oldMatchMedia;
  }
});


test('cart starts at absolute -20 degrees relative to its measured final angle and stays grounded', () => {
  for (const finalAngle of [0, 7, -6]) {
    const frames = cartTipFrames(finalAngle);
    const rotation = +frames[0].transform.match(/rotate\(([-\d.]+)deg/)[1];
    close(rotation + finalAngle, -20);
    assert.equal(frames.at(-1).transform, IDENTITY);
    assert(frames.every(frame => frame.transformOrigin === '18% 80%'));
    for (const frame of frames) assert.deepEqual(xy(frame), [0, 0]);
  }
});

test('icons follow the tipping basket before staggered release and end at existing targets', () => {
  for (let index = 0; index < 12; index++) {
    const frames = cartReleaseFrames(icon, cart, index, 12);
    const total = cartReleaseTime(index) + CART_FLIGHT_DURATION;
    for (const frame of frames.filter(frame => frame.offset <= cartReleaseTime(index) / total)) {
      const expected = tippedBasketPoint(cart, index, 12, frame.offset * total / CART_TIP_DURATION);
      const [x, y] = xy(frame);
      close(icon.left + icon.width / 2 + x, expected.x);
      close(icon.top + icon.height / 2 + y, expected.y);
      assert.equal(frame.opacity, 1);
    }
    assert.equal(frames.at(-1).transform, IDENTITY);
    assert(frames.every((frame, i) => !i || frame.offset > frames[i - 1].offset));
  }
  assert(cartReleaseTime(0) < CART_TIP_DURATION);
  assert(cartReleaseTime(10) < CART_TIP_DURATION);
});

test('reference cutouts use held poses, hard reveal, distinct directions and no zoom', () => {
  const directions = [];
  for (let i = 0; i < 5; i++) {
    const frames = stickerFrames(icon, i);
    assert.equal(frames[0].opacity, 0);
    assert.equal(frames[0].easing, 'steps(1, end)');
    assert(frames.slice(1).every(frame => frame.opacity === 1));
    assert(frames.slice(1, -1).every(frame => frame.easing === 'steps(1, end)'));
    directions.push(xy(frames[0]));
    const rotations = frames.map(frame => +frame.transform.match(/rotate\(([-\d.]+)deg/)[1]);
    assert(rotations[0] * rotations[3] < 0);
    assert(Math.abs(rotations[5]) < Math.abs(rotations[4]));
    assert(Math.abs(rotations[6]) < Math.abs(rotations[5]));
    for (const frame of frames) assert.equal(+frame.transform.match(/scale\(([-\d.]+)/)[1], 1);
    assert.equal(frames.at(-1).transform, IDENTITY);
  }
  assert(directions[0][1] < 0 && directions[3][1] < 0);
  assert(directions[1][0] < 0 && directions[2][0] < 0);
  assert(directions[4][1] > 0);
});

test('firmer grounded tip has one small overshoot and recoil, with earlier staggered releases', () => {
  close(cartTiltAt(.64), 3);
  close(cartTiltAt(.84), -.7);
  close(cartTiltAt(1), 0);
  assert(CART_TIP_DURATION < 1000);
  assert(CART_FLIGHT_DURATION < 1000);
  assert(cartReleaseTime(10) < CART_TIP_DURATION);
});
