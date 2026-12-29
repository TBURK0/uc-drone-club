# UC Drone Club

Static copy of the University of Cincinnati Drone Club website for GitHub Pages.

Live site: [https://tburk0.github.io/uc-drone-club/](https://tburk0.github.io/uc-drone-club/)

## Pages

- `/` — Research drone home
- `/timeline` — Project timeline
- `/events` — Spring 2027 events
- `/sponsors` — Sponsorship tiers and PDF
- `/hackathon` — Drone Sim Hackathon attendance signup

## Edit the site

The published files live at the repository root:

- Page HTML: `index.html`, `timeline/index.html`, `events/index.html`, `sponsors/index.html`, `hackathon/index.html`, `404.html`
- Hackathon page assets: `hackathon/hackathon.css`, `hackathon/hackathon.js`
- Styles: `assets/styles-B5rjKe_m.css`
- App scripts: `assets/*.js`
- Media: `__l5e/assets-v1/` (logo, drone photos, bench-test video and poster, sponsor sheet PDF)
- Favicon: `favicon.png`
- Social preview: `og-image.png`

Keep the inline base-path script at the top of each HTML `<head>`. It lets the same files work under `/uc-drone-club/` and at a domain root if a custom domain is added later. `.nojekyll` is required so GitHub Pages serves the `__l5e` folder.

## Redeploy

Push to `main`. The workflow in `.github/workflows/pages.yml` publishes the repository to GitHub Pages.

GitHub Pages for this repository is already set to use GitHub Actions as the source.

## Join and sponsor forms

On the original Lovable site, the Join and Sponsor/partner modal forms posted to Lovable server functions at `/_serverFn/...`:

- Join form handler: `e0f3a91b796c7ec7c4c9ab655423ba84eb23d44fb11400079672df3f2addb304`
- Partner/sponsor form handler: `88a824207449123fe0fd7c7236a015491c8b3a5983751d931a4090870d91b93f`

GitHub Pages is static hosting, so those `/_serverFn/...` endpoints are not available here. The forms still open and validate in the browser, but submitting them cannot save to the old Lovable backend until a new form endpoint is added.

The hackathon attendance form on `/hackathon/` posts with FormSubmit AJAX to `https://formsubmit.co/ajax/ucdroneclub@gmail.com`. The first submission to a new FormSubmit address sends an activation email to that inbox. Confirm it before relying on later signups.
