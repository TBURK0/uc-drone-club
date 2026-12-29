# UC Drone Club

Static University of Cincinnati Drone Club website for GitHub Pages.

Live site: [https://tburk0.github.io/uc-drone-club/](https://tburk0.github.io/uc-drone-club/)

## Pages

- `/` — Home (Bodoni / Archivo design, Oxblood `#7A0C14`)
- `/events` — Spring 2027 events
- `/hackathon` — Drone Sim Hackathon attendance signup (Feb 26–28, 2027)
- `/sponsors` — Sponsorship tiers
- `/timeline` — Project timeline
- `404.html` — Not found

## Design system

- Fonts: Bodoni Moda (display), Archivo (body)
- Accent: Oxblood `#7A0C14`, soft `#ecd3d5`, tag `#bd9296`
- Shared chrome: `assets/site.css`, `assets/site.js`
- Home motion: `assets/home.js`
- Dither poster art: `assets/dither/*.webp`

Keep the inline base-path script at the top of each HTML `<head>` so the same files work under `/uc-drone-club/` and at a domain root. `.nojekyll` is required so GitHub Pages serves the `__l5e` folder.

## Forms

- Hackathon attendance and email subscribe use FormSubmit AJAX: `https://formsubmit.co/ajax/ucdroneclub@gmail.com`
- Hackathon `_subject`: `New hackathon signup`
- Subscribe `_subject`: `New email subscriber`
- First submission to a new FormSubmit address requires inbox activation

## Socials

- Discord: https://discord.gg/J2ZNQ5EWn
- Instagram: https://www.instagram.com/ucdroneclub
- X: https://x.com/UCDroneClub
- YouTube: https://www.youtube.com/@UCDroneClub
- Campus Link: https://getinvolved.uc.edu/organization/ucdc
- Email: ucdroneclub@gmail.com

## Redeploy

Push to `main`. `.github/workflows/pages.yml` publishes the repository to GitHub Pages.
