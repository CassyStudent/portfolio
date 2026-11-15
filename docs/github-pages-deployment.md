# GitHub Pages deployment

The user authorized creation of a new public GitHub repository on 15 November 2026. Repository: https://github.com/CassyStudent/portfolio. Expected live URL: https://cassystudent.github.io/portfolio/.

The project is initialized locally on main. Its production build includes the homepage and four case-study pages. Vite base './' and relative page links support a repository subdirectory and a root site. Source and build checks verify those paths.

The workflow .github/workflows/pages.yml installs lockfile dependencies, runs tests, builds the site, uploads only dist/ and deploys through the github-pages environment. It triggers on pushes to main and manual dispatch.

GitHub Pages uses GitHub Actions as the publishing source. Future pushes to main run the checks, build the site and publish the resulting artifact. Verify the Actions run and live site after each update.

Both runtime fonts have included SIL Open Font Licenses. The original personal-use Breathing binaries remain local, ignored and unused. The public phone, email and LinkedIn were explicitly approved earlier. Environment files, credentials, original design folders and the separate Adiatelier source tree are ignored.

GitHub documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
