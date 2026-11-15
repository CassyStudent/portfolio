// Positions are measured CSS pixels. Only dimensionless illustration geometry,
// timing and rotation are authored; no flight distance is tied to a screen size.
const lerp = (a, b, t) => a + (b - a) * t;
const point = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
const px = value => value.toFixed(4) + 'px';
const transform = (x, y, rotation, scale = 1, scaleY = scale) =>
  'translate3d(' + px(x) + ', ' + px(y) + ', 0) rotate(' + rotation.toFixed(4) + 'deg) scale(' + scale.toFixed(5) + ', ' + scaleY.toFixed(5) + ')';
export const IDENTITY = 'translate3d(0px, 0px, 0) rotate(0deg) scale(1, 1)';

export function basketPoint(cart, index, count) {
  // Inner quadrilateral of the basket in the supplied tilted-cart illustration.
  // Bilinear interpolation distributes small icons within its actual rendered bounds.
  const u = .2 + (index % 4) / 3 * .6;
  const rows = Math.ceil(count / 4);
  const v = .2 + (rows > 1 ? Math.floor(index / 4) / (rows - 1) : .5) * .6;
  const top = point({ x: .36, y: .34 }, { x: .72, y: .43 }, u);
  const bottom = point({ x: .29, y: .47 }, { x: .62, y: .55 }, u);
  const inside = point(top, bottom, v);
  return { x: cart.left + inside.x * cart.width, y: cart.top + inside.y * cart.height };
}

export function cartFlightFrames(icon, cart, index, count, start = basketPoint(cart, index, count)) {
  const dx = start.x - (icon.left + icon.width / 2);
  const dy = start.y - (icon.top + icon.height / 2);
  const distance = Math.hypot(dx, dy);
  const bend = Math.min(distance * .21, cart.height * .30);
  const controlX = dx * .46 + Math.sign(dx) * Math.min(Math.abs(dx), cart.width) * .08;
  const controlY = dy * .46 - bend;
  const angle = (index % 2 ? -1 : 1) * (12 + index % 3 * 3);
  const initialScale = Math.min(.5, cart.width * .085 / icon.width);
  const frames = [];
  for (let sample = 0; sample <= 20; sample++) {
    const progress = sample / 20;
    const t = 1 - (1 - progress) ** 2;
    const inverse = 1 - t;
    const x = inverse ** 2 * dx + 2 * inverse * t * controlX;
    const y = inverse ** 2 * dy + 2 * inverse * t * controlY;
    const rotation = angle * inverse + Math.sin(Math.PI * t) * angle * .35;
    frames.push({ offset: progress * .78, transform: transform(x, y, rotation, lerp(initialScale, 1, t)), opacity: lerp(.92, 1, t) });
  }
  frames.push(
    { offset: .86, transform: transform(0, -icon.height * .05, -angle * .06, 1.02, .985), opacity: 1 },
    { offset: .94, transform: transform(0, icon.height * .01, angle * .02, .995, 1.005), opacity: 1 },
    { offset: 1, transform: IDENTITY, opacity: 1 },
  );
  return frames;
}

// The left wheel is the grounded pivot in the existing SVG, not the section.
export const CART_PIVOT = { x: .18, y: .80 };
export const CART_TIP_DURATION = 880;
export const CART_FLIGHT_DURATION = 850;
export const cartReleaseTime = index => 100 + index * 70;
const basisIdentity = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
export function cartTiltAt(progress, finalAngle = 0) {
  // A firmer tip and small recoil, still grounded and ending at the native angle.
  const t = Math.max(0, Math.min(1, progress));
  const poses = [[0, -20 - finalAngle], [.64, 3], [.84, -.7], [1, 0]];
  for (let i = 1; i < poses.length; i++) if (t <= poses[i][0]) {
    const [start, from] = poses[i - 1], [end, to] = poses[i];
    const u = (t - start) / (end - start);
    return lerp(from, to, u * u * (3 - 2 * u));
  }
  return 0;
}
export function cartTipFrames(finalAngle = 0) {
  return Array.from({ length: 31 }, (_, index) => {
    const progress = index / 30;
    return { offset: progress, transform: index === 30 ? IDENTITY : transform(0, 0, cartTiltAt(progress, finalAngle)),
      transformOrigin: '18% 80%' };
  });
}
export function tippedBasketPoint(cart, index, count, progress, basis = basisIdentity) {
  const point = basketPoint(cart, index, count);
  const ox = cart.left + cart.width * CART_PIVOT.x, oy = cart.top + cart.height * CART_PIVOT.y;
  const x = point.x - ox, y = point.y - oy;
  const bx = basis.a * x + basis.c * y + basis.e, by = basis.b * x + basis.d * y + basis.f;
  const finalAngle = Math.atan2(basis.b, basis.a) * 180 / Math.PI;
  const angle = cartTiltAt(progress, finalAngle) * Math.PI / 180;
  return { x: ox + bx * Math.cos(angle) - by * Math.sin(angle), y: oy + bx * Math.sin(angle) + by * Math.cos(angle) };
}
export function cartReleaseFrames(icon, cart, index, count, basis = basisIdentity) {
  const release = cartReleaseTime(index), total = release + CART_FLIGHT_DURATION;
  const scale = Math.min(.5, cart.width * .085 / icon.width);
  const held = Array.from({ length: 13 }, (_, sample) => {
    const elapsed = release * sample / 12;
    const start = tippedBasketPoint(cart, index, count, elapsed / CART_TIP_DURATION, basis);
    const finalAngle = Math.atan2(basis.b, basis.a) * 180 / Math.PI;
    return { offset: elapsed / total, transform: transform(start.x - icon.left - icon.width / 2,
      start.y - icon.top - icon.height / 2, cartTiltAt(elapsed / CART_TIP_DURATION, finalAngle), scale), opacity: 1 };
  });
  const start = tippedBasketPoint(cart, index, count, release / CART_TIP_DURATION, basis);
  const flight = cartFlightFrames(icon, cart, index, count, start);
  // Match the basket pose at release, then keep the original playful curved flight.
  const initialRotation = cartTiltAt(release / CART_TIP_DURATION, Math.atan2(basis.b, basis.a) * 180 / Math.PI);
  const angle = (index % 2 ? -1 : 1) * (12 + index % 3 * 3);
  for (const frame of flight) {
    if (frame.offset <= .78) {
      const t = 1 - (1 - frame.offset / .78) ** 2;
      const rotation = initialRotation * (1 - t) + Math.sin(Math.PI * t) * angle;
      frame.transform = frame.transform.replace(/rotate\([^)]+\)/, 'rotate(' + rotation.toFixed(4) + 'deg)');
      frame.opacity = 1;
    }
    frame.offset = (release + frame.offset * CART_FLIGHT_DURATION) / total;
  }
  return [...held.slice(0, -1), ...flight];
}

export function stickerFrames(rect, index, viewportWidth = Infinity) {
  // Profiles follow the reference's independent cutout directions (DOM order).
  const [entryX, entryY, angle] = [
    [.10, -.46, -12], // polish: from above
    [-.52, -.18, -14], // headphones: from the left
    [-.40, .30, 12], // weights: from lower left
    [.24, -.46, 13], // boba: from upper right
    [.12, .48, -11], // cat: from below
  ][index % 5];
  const fitX = (desired, rotation, scale) => {
    const radians = Math.abs(rotation) * Math.PI / 180;
    const extent = scale * (rect.width * Math.cos(radians) + rect.height * Math.sin(radians)) / 2;
    const center = (rect.left || 0) + rect.width / 2;
    return Math.max(extent - center, Math.min(viewportWidth - center - extent, desired));
  };
  // The video uses quick, held cutout poses rather than a continuous spring.
  // A single hard reveal introduces the solid sticker; there is no opacity fade
  // and no scale animation. Small counter-turns settle to the native artwork.
  const poses = [
    [0, entryX, entryY, angle, 0],
    [.075, entryX, entryY, angle, 1],
    [.24, entryX * .68, entryY * .60, angle * .58, 1],
    [.43, entryX * .22, entryY * .22, -angle * .24, 1],
    [.60, -entryX * .09, -.015, angle * .20, 1],
    [.76, entryX * .035, .008, -angle * .09, 1],
    [.87, -entryX * .008, -.002, -angle * .03, 1],
  ];
  return [...poses.map(([offset, x, y, rotation, opacity]) => ({ offset,
    transform: transform(fitX(rect.width * x, rotation, 1), rect.height * y, rotation), opacity,
    easing: offset === 0 ? 'steps(1, end)' : 'steps(1, end)' })),
    { offset: 1, transform: IDENTITY, opacity: 1 }];
}


export function revealFrames(rect, distance = .02, scale = .985) {
  return [
    { offset: 0, transform: transform(0, rect.height * distance, 0, scale), opacity: 0 },
    { offset: 1, transform: IDENTITY, opacity: 1 },
  ];
}

export function handwritingFrames() {
  // Mask the connected script as one run: no per-character spans or lost ligatures.
  return [
    { offset: 0, clipPath: 'inset(-35% 100% -45% -8%)', transform: IDENTITY, opacity: 0 },
    { offset: .08, clipPath: 'inset(-35% 94% -45% -8%)', transform: IDENTITY, opacity: 1 },
    { offset: .28, clipPath: 'inset(-35% 71% -45% -8%)', transform: IDENTITY, opacity: 1 },
    { offset: .53, clipPath: 'inset(-35% 43% -45% -8%)', transform: IDENTITY, opacity: 1 },
    { offset: .77, clipPath: 'inset(-35% 18% -45% -8%)', transform: IDENTITY, opacity: 1 },
    { offset: 1, clipPath: 'inset(-35% -15% -45% -8%)', transform: IDENTITY, opacity: 1 },
  ];
}
