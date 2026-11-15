import './styles/base.css';
import './styles/sections.css';
import './styles/responsive.css';
import './styles/motion.css';
import { initializeContactTyping, initializeSignatureTyping } from './contact-typing.js';
import { initializeSectionMotion } from './section-motion.js';
import './styles/page-navigation.css';
import './styles/opening.css';
import { initializePageNavigation } from './page-navigation.js';
import { initializeOpening } from './opening.js';

initializePageNavigation();
initializeOpening().then(() => {
try {
  initializeSectionMotion();
} catch (error) {
  // Essential artwork stays available if motion initialization is unsupported.
  document.getAnimations?.().filter(animation => animation.id.startsWith('portfolio-')).forEach(animation => animation.cancel());
  console.error('Portfolio motion could not start; static artwork is shown.', error);
} finally {
  document.documentElement.classList.remove('motion-loading');
}
// Project rows remain text until their internal detail pages are commissioned.

initializeContactTyping();

initializeSignatureTyping();
});

import './styles/sparkle.css';
import { initializeSparkleTrail } from './sparkle-trail.js';
initializeSparkleTrail();
