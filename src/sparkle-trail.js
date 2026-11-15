// Reference: small four-point white/pink glints with fine dust, gently falling away.
export const SPARKLE_LIMIT = 64;
export const SPARKLE_INTERVAL = 35;
export const SPARKLE_SPACING = 14;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function trailSamples(from, to, elapsed) {
  if (!from || elapsed < SPARKLE_INTERVAL) return [];
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  if (distance < SPARKLE_SPACING) return [];
  const count = Math.min(2, Math.floor(distance / SPARKLE_SPACING));
  return Array.from({ length: count }, (_, index) => {
    const fraction = (index + 1) / count;
    return { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
  });
}

export function sparkleParticle(point, birth, index, random = Math.random) {
  const star = index % 3 === 0;
  return {
    x: point.x + (random() - .5) * 8, y: point.y + (random() - .5) * 8,
    birth, life: star ? 720 + random() * 240 : 540 + random() * 260,
    size: star ? 18 + random() * 10 : 1.6 + random() * 2,
    vx: (random() - .5) * 15, vy: 15 + random() * 17,
    rotation: (random() - .5) * .3, turn: (random() - .5) * .25,
    star, tint: random() < .35, opacity: star ? 1 : .75,
  };
}

export function sparklePose(particle, now) {
  const age = Math.max(0, now - particle.birth), t = age / particle.life;
  if (t >= 1) return null;
  const seconds = age / 1000;
  const appear = clamp(t / .12, 0, 1);
  const fade = Math.pow(clamp((1 - t) / .88, 0, 1), 1.35);
  const scale = t < .18 ? .25 + .75 * t / .18 : Math.max(0, 1 - (t - .18) / .82);
  return { x: particle.x + particle.vx * seconds,
    y: particle.y + particle.vy * seconds + 5 * seconds * seconds,
    alpha: particle.opacity * appear * fade, scale,
    rotation: particle.rotation + particle.turn * t };
}

export function initializeSparkleTrail({ win = window, doc = document, random = Math.random } = {}) {
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = win.matchMedia('(hover: hover) and (pointer: fine)');
  let canvas = null, context = null, sprites = null, frame = 0;
  let particles = [], last = null, lastTime = 0, serial = 0, width = 0, height = 0;

  function clear() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    particles.length = 0;
    last = null;
    lastTime = 0;
    context?.clearRect(0, 0, width, height);
  }
  function sprite(tinted, colors) {
    const buffer = doc.createElement('canvas');
    buffer.width = buffer.height = 64;
    const pen = buffer.getContext('2d');
    if (!pen) return null;
    const halo = pen.createRadialGradient(32, 32, 0, 32, 32, 27);
    halo.addColorStop(0, tinted ? 'rgba(217,95,143,.3)' : 'rgba(248,205,218,.32)');
    halo.addColorStop(1, 'rgba(248,205,218,0)');
    pen.fillStyle = halo;
    pen.fillRect(0, 0, 64, 64);
    // Concave four-point glint, slightly taller than wide as in the video.
    pen.beginPath();
    pen.moveTo(32, 5);
    pen.bezierCurveTo(34, 28, 36, 30, 55, 32);
    pen.bezierCurveTo(36, 34, 34, 36, 32, 59);
    pen.bezierCurveTo(30, 36, 28, 34, 9, 32);
    pen.bezierCurveTo(28, 30, 30, 28, 32, 5);
    pen.closePath();
    pen.fillStyle = tinted ? colors.pink : colors.white;
    pen.fill();
    pen.strokeStyle = 'rgba(217,95,143,.65)';
    pen.lineWidth = 2.2;
    pen.stroke();
    pen.fillStyle = colors.white;
    pen.beginPath(); pen.arc(32, 32, 2, 0, Math.PI * 2); pen.fill();
    return buffer;
  }
  let colors = null;
  function draw(now) {
    frame = 0;
    if (!context) return;
    context.clearRect(0, 0, width, height);
    let keep = 0;
    for (const particle of particles) {
      const pose = sparklePose(particle, now);
      if (!pose) continue;
      particles[keep++] = particle;
      context.save();
      context.globalAlpha = pose.alpha;
      if (particle.star) {
        context.translate(pose.x, pose.y);
        context.rotate(pose.rotation);
        const size = particle.size * pose.scale;
        context.drawImage(sprites[particle.tint ? 1 : 0], -size / 2, -size / 2, size, size);
      } else {
        context.fillStyle = particle.tint ? colors.darkPink : colors.white;
        context.beginPath();
        context.arc(pose.x, pose.y, Math.max(.15, particle.size * (.35 + pose.scale * .65) / 2), 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
    particles.length = keep;
    if (keep) frame = win.requestAnimationFrame(draw);
  }
  function add(point, now) {
    if (particles.length >= SPARKLE_LIMIT) particles.shift();
    particles.push(sparkleParticle(point, now, serial++, random));
    // Occasional fine dust beside the glints, rather than dense repeated bursts.
    if (serial % 2 === 0) {
      if (particles.length >= SPARKLE_LIMIT) particles.shift();
      particles.push(sparkleParticle({ x: point.x + (random() - .5) * 11, y: point.y + (random() - .5) * 11 }, now, 1, random));
    }
  }
  function move(event) {
    if (!context || event.pointerType !== 'mouse' || event.isPrimary === false || doc.hidden) return;
    const point = { x: event.clientX, y: event.clientY }, now = win.performance.now();
    if (!last) { last = point; lastTime = now; return; }
    const points = trailSamples(last, point, now - lastTime);
    if (!points.length) return;
    for (const sample of points) add(sample, now);
    last = point;
    lastTime = now;
    if (!frame) frame = win.requestAnimationFrame(draw);
  }
  function resize() {
    clear();
    if (!canvas || !context) return;
    width = win.innerWidth; height = win.innerHeight;
    const ratio = Math.min(win.devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(width * ratio); canvas.height = Math.ceil(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function deactivate() {
    clear();
    win.removeEventListener('pointermove', move);
    win.removeEventListener('resize', resize);
    win.removeEventListener('scroll', clear);
    win.removeEventListener('blur', clear);
    win.removeEventListener('pointerout', leave);
    canvas?.remove();
    canvas = context = sprites = null;
  }
  function leave(event) { if (!event.relatedTarget) clear(); }
  function visibility() { if (doc.hidden) clear(); }
  function sync() {
    if (reduced.matches || !mouse.matches) { deactivate(); return; }
    if (canvas) return;
    canvas = doc.createElement('canvas');
    canvas.className = 'sparkle-trail';
    canvas.setAttribute('aria-hidden', 'true');
    context = canvas.getContext('2d');
    if (!context) { canvas = null; return; }
    const style = win.getComputedStyle(doc.documentElement);
    colors = { white: style.getPropertyValue('--white').trim() || '#FFFFFF',
      pink: style.getPropertyValue('--light-pink').trim() || '#F8CDDA',
      darkPink: style.getPropertyValue('--dark-pink').trim() || '#D95F8F' };
    sprites = [sprite(false, colors), sprite(true, colors)];
    if (sprites.some(item => !item)) { deactivate(); return; }
    doc.body.append(canvas);
    resize();
    win.addEventListener('pointermove', move, { passive: true });
    win.addEventListener('resize', resize, { passive: true });
    win.addEventListener('scroll', clear, { passive: true });
    win.addEventListener('blur', clear);
    win.addEventListener('pointerout', leave, { passive: true });
  }
  reduced.addEventListener('change', sync);
  mouse.addEventListener('change', sync);
  doc.addEventListener('visibilitychange', visibility);
  win.addEventListener('pagehide', clear);
  sync();
  return () => {
    deactivate();
    reduced.removeEventListener('change', sync);
    mouse.removeEventListener('change', sync);
    doc.removeEventListener('visibilitychange', visibility);
    win.removeEventListener('pagehide', clear);
  };
}
