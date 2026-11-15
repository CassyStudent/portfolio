# Cassy Laurent — Portfolio

A frontend-only, responsive portfolio recreated from Cassy's supplied designs. Sections: introduction, about me, skills, projects and contact, plus separate Boba Planet, Pandora Create, LibraryLove and Adiatelier case studies. Built with semantic HTML5, CSS3, vanilla ES modules and Vite. No backend or animation library.

## Local setup

Use Node.js 22.12 or newer (a current supported LTS release is recommended) and npm. Open this folder in VS Code.

1. The site includes Source Sans 3 and Hurricane with their SIL Open Font Licenses. The original personal-use Breathing files remain local and are not used by the publishable site.
2. Run npm ci.
3. Run npm run dev and open the Local URL printed in the terminal.

Commands:

| Command | Purpose |
| --- | --- |
| npm run dev | Local development with hot reload |
| npm test | Verify measured animation paths, scaling and reduced motion |
| npm run check | Verify assets, exact palette and privacy constraints |
| npm run build | Create the production site in dist/ |
| npm run preview | Preview the production build locally |

## Structure and editing

- index.html: semantic section content and contact links.
- projects/boba-planet.html: Boba Planet's project story, process, visuals and live-site links.
- projects/library-love.html: LibraryLove’s app design, moodboard, logo development, six screen designs and Figma link.
- src/library-page.js and src/styles/library-love.css: the LibraryLove page entry and composition.
- public/project-media/library-love/: original screen and identity exports from the supplied PDF.
- src/styles/design-preview.css: shared accessible full-size preview styling.
- projects/pandora-create.html: Pandora Create's design concept, identity, app screens and Figma link.
- src/project-scrapbook.js and src/styles/project-scrapbook.css: shared pink/white paper, original dots and tape, and once-only paper-placement motion.
- src/project-page.js and src/styles/project-page.css: the case study entry and responsive layout.
- src/pandora-page.js, src/design-preview.js and src/styles/pandora-create.css: Pandora-specific composition and accessible image previews.
- public/project-media/pandora-create/: original-resolution, lossless WebP exports from the supplied presentation; public paths support native full-size image links.
- src/styles/base.css: exact approved palette variables and font faces.
- src/styles/sections.css: desktop composition.
- src/styles/responsive.css: tablet/mobile adaptations.
- src/styles/motion.css: intro layer geometry and project interaction styles.
- src/assets/: organized working copies, including SVG artwork and fonts.
- src/section-motion.js: viewport triggers, once-only lifecycle and resize handling.
- src/motion-geometry.js: measured cart trajectories and sticker keyframes.
- Original design folders: unchanged reference material.
- IMPLEMENTATION_PLAN.md: scope, order and implementation strategy.
- docs/: future deployment template and font notes.

The original SVG exports include embedded raster images; working copies remove page-sized white canvas paths so images can overlap correctly. The vector pink is normalized to the approved #D95F8F. Originals remain unchanged. Prepared WOFF2 fonts retain all glyphs and reduce browser font downloads; below-the-fold images use native lazy loading. Embedded image data in working SVGs is converted to lossless WebP where smaller (about 2.8 MB saved). Contact icons are cropped from the supplied icon artwork. Source Sans 3 is from google/fonts (ofl/sourcesans3), under the included SIL Open Font License. No replacement artwork is generated. All twelve tool icons are included, including Photoshop, GitHub and Adobe After Effects.

Typography scales with the desktop reference composition; small laptops use a larger notebook to keep body copy around 14px, and tablets use 13–14px. Mobile keeps its existing 14px body copy. The approved palette is defined once in :root. Intro layers, About Me stickers, the project heading, cart icons and contact artwork use once-only viewport entrances. The signature types once and remains complete; the footer cycles now/later/soon. Project titles have hover, keyboard-focus and touch feedback. Reduced motion retains the static design and instantaneous color feedback. See docs/animations.md and docs/ANIMATION_IMPLEMENTATION_PLAN.md.

## Contact and project behavior

LinkedIn opens the approved profile in a new tab. Email opens the visitor's mail application. At the user's explicit request on 6 November 2026, the CV link was replaced by the phone number from the supplied CV, using a callable `tel:` link. The public PDF copy was removed; the original supplied CV remains unchanged outside the project. Boba Planet, Pandora Create and LibraryLove link to their internal case studies, with the approved live-project or Figma destinations. Safeli and its project row were removed at the user’s request. See docs/project-case-studies.md for the structure and content sources.

## Git workflow

The source repository is https://github.com/CassyStudent/portfolio on main. Review files with git status and git diff. To create a local snapshot, use git add . followed by git commit -m "Describe the change". No commit identity is fabricated by this setup.

When you explicitly authorize GitHub setup, create the repository, add its HTTPS or SSH remote and push main. Never put authentication tokens in a remote URL, source file or .env committed to Git. A public frontend cannot keep API keys secret. Dependencies, dist/, local environment files and private font binaries are ignored.

## Future GitHub Pages deployment

See docs/github-pages-deployment.md. Vite uses base './' and explicit multi-page inputs, so index.html and all four case-study pages work under a root or repository URL. A post-build check verifies the relative links and assets in all five generated pages. The GitHub Pages workflow is prepared in .github/workflows/pages.yml. It builds and publishes when main is pushed, or when manually run. Publication is configured for https://cassystudent.github.io/portfolio/. The publishable site uses the openly licensed Hurricane font.

## Latest content

Adiatelier records Cassy’s lead developer role and credits her classmate with the original concept and design. Visuals, repository and live links are pending. The skill cart includes twelve tools, including Photoshop. The Pandora profile photograph has a clipped SVG blur; interface text stays sharp.

## Live portfolio

https://cassystudent.github.io/portfolio/

Edit the source in this Git checkout, run npm test and npm run build, commit and push main. The Pages workflow publishes successful builds automatically.
