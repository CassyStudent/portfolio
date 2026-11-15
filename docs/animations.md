# Portfolio animation maintenance

The implementation plan is in ANIMATION_IMPLEMENTATION_PLAN.md. Native Web Animations and IntersectionObserver provide the approved effects; no new runtime dependency is required.

## Intro and signature

The original intro.svg is preserved. Four derived SVGs contain its existing rear lettering, portrait, foreground outlines and arrow in the original paint order, with the same viewBox, coordinates, masks and image data. Their wrapper has the original image aspect ratio and existing desktop/mobile positioning. Short staggered opacity/transform entrances start at 25% visibility. An offline raster comparison found a mean channel difference of 0.039/255, limited to edge compositing, between the original and combined layers.

The signature uses the same character-by-character typing/erasing engine as the footer, typing the single phrase By Cassy Laurent once and leaving it complete. Its caret disappears at completion and section re-entry does not replay it. The footer retains 110ms typing, 70ms erasing and a 3-second hold. The previous clip reveal is no longer scheduled. A hidden full-name spacer reserves the original signature bounds, while the visible text and caret sit in the same position and Breathing font. Pending typing pauses offscreen or in hidden tabs; reduced motion keeps complete static text. No user-facing animation pause control is added. Font readiness gates startup.

## About Me

The section must be at least 25% visible and the intro must have left the viewport. Each decorative sticker then waits for its own 25% visibility. The local 7.47-second Canva reference video informed independent entry directions and short held cutout poses. Durations are 840-1000ms; polish, boba, headphones, cat and weights are released at 0/140/280/420/560ms after their visibility gate opens. A hard reveal introduces each solid sticker, then stepped translation/rotation poses settle with tiny counter-turns. There is no interpolated opacity fade or scaling. Its rotated entry/bounce bounds are clamped to the viewport, and its final transform is exactly native CSS. The notebook stays hidden on mobile. Nothing scrolls or locks the page.

## Projects

The heading artwork has a small once-only entrance. Each project name retains its heading and contains an unstyled native button with the same inherited font/line metrics. Desktop hover and keyboard focus change to dark pink and lift 5px over 300ms; mouse leave and blur return to native styling. Touch clicks have a brief lift-and-return pulse. Keyboard activation does not duplicate focus motion. Project detail navigation remains deferred. No existing destination is replaced.

## Cart

The actual cart reaching 25% visibility triggers an 880ms grounded tip from an absolute CSS rotation of -20 degrees toward its captured native transform. The entire cart SVG pivots near its left wheel (18% 80%); it has no vertical lift or scaling. The native computed matrix supplies the final angle rather than assuming zero. The tip has a small 3-degree overshoot and 0.7-degree recoil before settling. Eleven 850ms curved flights release at 100ms plus 70ms per icon, while the cart is still rotating. Until release, each icon follows its basket point through the same measured rotation. The cart remains still afterward. Rendered tool-parent rectangles provide final targets. A proportional quadrilateral identifies the basket within the supplied illustration; its measured rendered rectangle supplies starting points. Flight distance, starting scale, curve bend and landing bounce derive from measured dimensions, never viewport-specific pixel offsets. Icons are visibly in the basket before launch.

ResizeObserver and window resize events update pending/running keyframes on the existing Animation objects, preserving clocks and delays. Finished effects are excluded and do not replay. Transform effects are canceled at completion, never committed to absolute coordinates, so native CSS remains the source of final placement and rotation.

## Contact and accessibility

Artwork and links have subtle staggered entrances at 25% footer visibility. Desktop/mobile SVG selection is unchanged. Keyboard focus reveals contact content immediately so an invisible link can never receive focus. LinkedIn and email destinations are unchanged.

Reduced motion skips all entrances and signature movement; project feedback uses color without movement. Toggling reduction cancels pending/running effects to native final states. A small startup guard hides only motion targets while JavaScript prepares their first frames, preventing flashes of scattered icons. It is inactive for reduced motion and absent when JavaScript is disabled. Module-error/load fallbacks restore visibility, and initialization errors cancel temporary effects. No essential content depends on successful animation.

## Verification

npm test verifies measured geometry, curved trajectories, identity endpoints, dimension scaling, edge containment, reduced-motion initialization and touch/keyboard feedback. npm run build validates source/asset references and builds the production bundle. Browser QA covers viewport gates, once-only completion, section re-entry, mid-flight resize, original final positions, focus/hover return and overflow at desktop/mobile widths. Resource URLs are also checked under /portfolio-check/.

The browser connector exposes viewport sizing but no preference or touch-device emulation. Reduced-motion and touch-event behavior are exercised by focused tests; OS preferences were not modified. No remote repository, push or deployment is part of this work.

## Contact typing words

The original black let's-connect lettering is removed only from derived heading-typed SVGs. Original exports remain intact, including the desktop arrow and arrow-free mobile variant. HTML Breathing text occupies the same reserved canvas. src/contact-typing.js cycles now/later/soon, holding each complete word for CONTACT_HOLD_MS (3000), typing at 110ms and erasing at 70ms per letter. Change the exported constants to adjust pacing. The loop pauses offscreen or in a hidden tab. Reduced motion shows static now and hides the caret. A stable accessible heading avoids repeated screen-reader announcements; approved contact links are unchanged.
