# Alyssa Thompson · Portfolio

Single-page personal site. Plain HTML, CSS and JS with GSAP ScrollTrigger and Lenis, no build step.

- `index.html` – all page content
- `css/site.css` – styles
- `js/main.js` – animations, reels grid (`REELS` list at the top), contact form
- `img/`, `video/`, `assets/brand/` – photos, clips, logo files

Deployed on Vercel from the `main` branch.

## Updating CSS or JS

CSS and JS are cached for a year. After editing either file, update the `?v=` tag on its link in `index.html` (any new value works, e.g. the first 8 characters of `shasum css/site.css`).
