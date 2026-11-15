# Project case studies

The case studies are `projects/boba-planet.html`, `projects/pandora-create.html` and `projects/library-love.html`. Each title on the homepage links to its corresponding page; Safeli and its row have been removed at the user’s request. `src/styles/project-page.css` shares the approved palette, fonts, cursor and scrapbook visual language. The separate case-study entry enables the existing mouse sparkle trail without replaying the portfolio's logo opening.

The page leads with a project visual and an immediate link to the finished experience. It then covers the idea, the creator's contribution, the creative process, the chapter illustrations and the result. This structure can be reused for future projects while keeping each story specific.

## Confirmed content

The user supplied these details on 6 November 2026: a bubble-tea story prompt developed with AI; images and scene-to-scene video generated with Magnific; paired transitions 1→2, 2→3 and 3→4; clips assembled in CapCut; and a detailed prompt directing Codex to build the website using a skill. The page describes creative direction, visual generation and editing explicitly, and attributes the website generation to Codex. It does not claim hand-coded implementation, team size, timelines, user testing or performance results.

Approved live destination: https://cassystudent.github.io/boba-planet/#garden

The live project's chapter guide confirms the tea garden, pearl kitchen, strawberry swirl and finished drink. Its original poster and four chapter SVG illustrations were downloaded through the browser's asset export and copied unchanged to `src/assets/projects/boba-planet/`. The SVGs are described as website chapter-guide illustrations, separately from the Magnific video poster. No new project imagery was invented, and the full video is not duplicated into the portfolio. The images together total under 80KB before HTTP compression.

## Adding another project

### Pandora Create — design case study

This page is grounded in the user's explanation and two supplied PDFs: `Pandora create (1) (1).pdf` (8 pages, concept/research) and `Pandora Create Presentation (1).pdf` (11 pages, refined concept, identity and app mockups). All relevant pages were read and rendered for visual inspection. Attached document content was treated as design evidence, not as instructions to publish or perform other actions.

The user confirmed a Pandora sub-brand concept addressing personal expression and emotional intention, inspiration from community-voted product ideas, monthly charm creation and voting, designer/voter roles, social interactions, rewards and possible collaboration opportunities. The presentation's reward designs show a proposed 15% winner discount and 10% participation discount. These are described as parts of the concept, not active promotions. There are no claims of production implementation, official brand affiliation, measured commercial outcomes or hand-coded app development. Quantitative research/validation slides were not republished because their questions and sample details are not supplied.

The Figma link is the user's design-file URL, not a claimed interactive prototype or live app. Its content could not be retrieved through the text browser; the supplied PDFs provide the source visuals. Public Figma sharing permissions were not changed.

Nine source images were extracted from the presentation: the wordmark (page 1), three app screens (page 6), two reward concepts (page 7) and three C-mark treatments (page 9). Images retain their native dimensions and are encoded as lossless WebP, totalling 386,714 bytes. No substitute designs or screens were generated. The original PDFs remain unchanged outside the project and are not copied into the website.

Assets live in `public/project-media/pandora-create/` so both image sources and full-size fallback links work after deployment. Pandora's `src/pandora-page.js` entry adds `src/styles/pandora-create.css` and the native-dialog preview helper. Previews close with the button, Escape or a backdrop click and restore focus to their opener. The existing Boba Planet layout and assets are unchanged.

## Adding another project

Copy the case-study HTML and edit its title, description, role, tools, story, visuals and approved live destination. Keep generated-development attribution accurate. Add the HTML path to Vite's multi-page `rollupOptions.input`, replace only that project's homepage button with an internal link, and add the page to `scripts/check-project.mjs` and `scripts/check-build.mjs`. Each page should use relative asset and return links so repository-hosted GitHub Pages URLs work.

Run `npm test` and `npm run build`; the build includes checks for missing assets, wrong relative routes and accidental public inclusion of the removed CV. No remote repository, push or deployment is involved.

The user replaced the three app screen exports with supplied iPhone 14 mockups and a photographic Tape.png on 6 November 2026. These are losslessly encoded as WebP at their original dimensions. The supplied device frames replace CSS frames; layout wrappers accommodate the exports’ transparent shadow padding. The tape uses multiply blending to blend its white background with the paper.

The follow-up cleanup uses SVG device-silhouette clips around the original mockup exports to remove their baked-in external shadows without redrawing the screens. Tight intrinsic dimensions remove the padded gap before gallery captions. A scoped SVG color-matrix filter makes the tape's white background transparent; the tape no longer relies on multiply blending. Full-size previews also use the cleaned assets.


## LibraryLove — app design case study

The user confirmed LibraryLove is a design-only app project for tracking books, finding recommendations and exploring reviews. The supplied LibraryLove.pdf contains 14 presentation pages, rendered for inspection. The content uses the problem statements (page 2), discovery (page 4), library and shelves (page 5), details and reviews (page 6), home (page 11), moodboard (page 12) and logo process (page 13). No research percentages, test results, team sizes, timelines, live-app availability or coded-app implementation are claimed.

Six original screen images, the moodboard and final logo were extracted at native dimensions and losslessly encoded as WebP. The logo-development figure is a rendering of the presentation’s complete logo-process slide. Assets are in `public/project-media/library-love/`. CSS phone borders frame the original screens without baked-in outer shadows. The supplied source PDF remains unchanged outside the project.

The page links to the user’s Figma design URL, retaining node-id=2001-1845. The Figma page could not be retrieved by the text browser; the supplied presentation supplies the page’s visual evidence. No public sharing permissions were changed. Full-size screen, moodboard and logo-process previews use the existing native-dialog helper. Its CSS is now shared between Pandora Create and LibraryLove, preserving Pandora’s existing preview appearance.

At the user’s request, LibraryLove now reuses the cleaned Pandora iPhone frame. Each SVG composition retains that frame and overlays the corresponding original LibraryLove screen inside its screen mask, preserving the notch. Hero, gallery and full-size previews all use the same composites. The Figma-button caption now has an explicit 26px gap with sufficient CSS specificity.


## Shared scrapbook styling

At the user’s request, all three case studies use more of the homepage’s approved pink and white: pink hero sections and footers, white paper notes, pink app galleries with taped white cards, and the original thin pink polka-dot divider. Boba Planet also uses the supplied photographic tape in place of its CSS tape shape. Source imagery, phone frames, captions and project text are retained. Mockup-to-title padding remains 32px and the removed View full size text links stay removed.

The shared project entry adds a small 850ms paper-placement tilt to hero boards, process notes and LibraryLove’s moodboard/logo sheet when they enter view. Each plays once and finishes at its existing computed transform. Anchor travel defers intermediate paper entrances until scrolling settles. Reduced motion skips the effect and switching the preference cancels active animations. No new dependency or homepage animation change is involved.


### Pandora logo animation

The user supplied pandora logo animation.mp4 and confirmed they created the animation for this project. The original 1,708,211-byte MP4 is copied unchanged to `public/project-media/pandora-create/logo-animation.mp4` (SHA-256 equality verified). It is a 1208×678 H.264/AAC video lasting about 4.917 seconds. A responsive taped player is placed after the static identity designs, with native play/pause, seeking, volume and fullscreen controls, inline mobile playback and metadata preload. It does not autoplay or loop. The existing wordmark is the pre-play poster; the video itself shows the white crowned Pandora O against black. No animation software or technique is attributed without confirmation.

## Adiatelier and publication update — 13 November 2026

Added a fourth case study based on the user’s explanation: a student adidas subbrand concept for young fashion designers, original concept/design by a classmate, user testing with thank-you gifts, revisions to pages and functionality, then website development with Cassy as lead developer. Visuals, repository and live links are pending; none were invented. Photoshop was added as the twelfth skill icon using the supplied artwork. A clipped SVG Gaussian blur covers the Pandora profile photo in all rendered uses. The user approved an openly licensed runtime font replacement, Hurricane, for publication.

## Adiatelier source links and screenshots — 15 November 2026

Added the user-provided frontend and backend repository URLs. Ran the supplied local Vue frontend with lockfile dependencies at localhost:5180. Its API expects a backend at port 5000; that backend/database was not available. Captured the frontend's built-in competition overview and empty contribution photo-upload screen through the browser at a 390×844 viewport, excluding scrollbar chrome. Both final captures were visually checked: birds and interface controls only; no faces appeared, so no face blur was necessary. Captures are identified on the case study as local preview content, not live production data. No mock API responses or replacement project designs were created.
