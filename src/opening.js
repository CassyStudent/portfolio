import openingLogo from './assets/branding/cassy-logo.jpg';

// A brief logo greeting; no scroll lock, focus trap or stored visit tracking.
export function initializeOpening() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || (location.hash && location.hash !== '#top') ||
      !Element.prototype.animate || document.hidden) return Promise.resolve();
  return new Promise(resolve => {
    const screen = document.createElement('div');
    screen.className = 'opening-screen';
    screen.setAttribute('aria-hidden', 'true');
    screen.innerHTML = `<div class="opening-greeting" aria-hidden="true">
      <img class="opening-logo" src="${openingLogo}" width="2000" height="2000" alt="" decoding="async">
      <span class="opening-name handwritten">Cassy Laurent</span>
      <span class="opening-twinkle opening-twinkle-one"></span>
      <span class="opening-twinkle opening-twinkle-two"></span>
      <span class="opening-twinkle opening-twinkle-three"></span>
    </div>`;
    document.body.append(screen);
    let done = false;
    const timers = [];
    const animations = [];
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      animations.forEach(animation => animation.cancel());
      screen.remove();
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchstart', finish);
      document.removeEventListener('visibilitychange', hidden);
      preference.removeEventListener('change', finish);
      resolve();
    }
    function key(event) {
      if (event.key === 'Escape' || event.key === 'Tab') finish();
    }
    function hidden() { if (document.hidden) finish(); }
    screen.addEventListener('pointerdown', finish, { once: true });
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', finish, { passive: true });
    window.addEventListener('touchstart', finish, { passive: true });
    document.addEventListener('visibilitychange', hidden);
    preference.addEventListener('change', finish);
    animations.push(screen.querySelector('.opening-logo').animate([
      { opacity: 0, transform: 'translate(-22px, 35px) rotate(-16deg) scale(.75)' },
      { opacity: 1, transform: 'translate(0, -18px) rotate(8deg) scale(1.04)', offset: .22 },
      { opacity: 1, transform: 'translate(0, 0) rotate(-4deg) scale(.99)', offset: .38 },
      { opacity: 1, transform: 'translate(0, -4px) rotate(0) scale(1)', offset: .5 },
      { opacity: 1, transform: 'translate(-6px, -12px) rotate(-7deg) scale(1.02)', offset: .63 },
      { opacity: 1, transform: 'translate(7px, -10px) rotate(7deg) scale(1.02)', offset: .77 },
      { opacity: 1, transform: 'translate(0, 3px) rotate(-2deg) scale(.99)', offset: .9 },
      { opacity: 1, transform: 'translateY(0) rotate(0) scale(1)' },
    ], { duration: 2100, fill: 'both', easing: 'cubic-bezier(.2,.65,.3,1)' }));
    animations.push(screen.querySelector('.opening-name').animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 500, delay: 350, fill: 'both', easing: 'ease-out' }));
    screen.querySelectorAll('.opening-twinkle').forEach((twinkle, index) => {
      animations.push(twinkle.animate([
        { opacity: 0, transform: 'translateY(5px) rotate(-20deg) scale(0)' },
        { opacity: .85, transform: 'translateY(0) rotate(0) scale(1)', offset: .4 },
        { opacity: 0, transform: 'translateY(-9px) rotate(20deg) scale(.25)' },
      ], { duration: 800, delay: 550 + index * 500, fill: 'both', easing: 'ease-out' }));
    });
    timers.push(setTimeout(() => {
      if (done) return;
      const reveal = screen.animate([
        { opacity: 1 },
        { opacity: 0 },
      ], { duration: 450, fill: 'forwards', easing: 'ease-out' });
      animations.push(reveal);
      reveal.finished.then(finish).catch(finish);
    }, 2600));
    // Always release the page even when an animation is cancelled externally.
    timers.push(setTimeout(finish, 3500));
  });
}
