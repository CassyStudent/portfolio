# Sparkle cursor trail

Reference: the supplied 8.17-second glitter effect.mp4 screen recording. Frame contact sheets and close-ups informed this implementation before any project edits. The reference combines fine white/pale-pink dust with occasional concave four-point glints, brief brightening and gentle falling/shrinking fades. The normal cursor is retained. On the portfolio's lighter backgrounds the glints have a subtle dark-pink edge to keep their shape visible.

Implementation is additive: src/sparkle-trail.js and src/styles/sparkle.css, imported at the end of src/main.js. No runtime dependency or sparkle image download is needed. Existing styles, index markup, SVGs, fonts and other animation modules are unchanged.

- One fixed aria-hidden canvas covers the viewport, with pointer-events:none and no keyboard focus or cursor override.
- Passive pointer events accept mouse input only. MatchMedia enables the effect only for a fine primary pointer with hover, and disables it for prefers-reduced-motion. Touch events are ignored even on hybrid computers.
- Glints are 18–28 CSS pixels; dust is approximately 2–4 pixels. Sizes and pink-edge contrast were increased on request to make the trail more noticeable. Lifetimes are approximately 540–960ms, with a short reveal, gentle downward drift and a shrinking fade.
- Samples require 14px movement and at least 35ms; at most two samples are emitted per event. The particle array is capped at 64.
- Two small cached sprites avoid rebuilding glow geometry per frame. Canvas device pixel ratio is capped at 1.5. RequestAnimationFrame runs only while live particles remain.
- Finished particles are removed. Scroll, resize, leaving the window, blur and tab hiding clear the trail. Preference/device changes remove the canvas and active pointer listeners when disabled.

Verification: production build/source checks and all 21 Node tests pass. Five new tests cover emission density, reference motion/lifetime, disabled touch/reduced settings, particle cap/idle shutdown, preference changes, scroll and hidden-tab cleanup. Browser desktop checks covered all five sections. Native pointer movement produced visible white/pink glints; About Me text remained selectable, project buttons received focus and contact-link keyboard navigation worked. Canvas computed pointer-events:none, tabIndex:-1 and unchanged cursor:auto. Browser warnings/errors: none observed. Existing 49 layout, animation and asset file hashes match their pre-change values.

The browser connector does not provide touch/reduced-motion preference emulation; those paths were exercised with browser-interface test fixtures, not by changing the user's OS settings. No publication or remote operation was performed.
