# One Stop Rug Clean: premium website concept

Static HTML/CSS/JS prototype with an "aquatic premium" look. There's no build step, so open `index.html` to view it.

| Page | Purpose |
|---|---|
| `index.html` | Marketing site: hero, services, process, films, live pricing calculator, mobile service, reviews (two marquees), FAQ |
| `portal.html` | In-store check-in kiosk: details, rugs, add-on checklist, terms, signature. Includes a QR code so clients can use their own phone. `portal.html#staff` lists the check-ins and exports a CSV. |

## Edit prices
All prices live in **`js/pricing.js`**. The website, quote calculator and portal all read from it.
`ADDON_PER_RUG` switches add-ons between per-rug (current) and per-order.

## Add videos
Put MP4 files here. They replace the placeholders automatically:
- `assets/videos/hero.mp4`: background behind the hero (an animated water effect shows until it loads)
- `assets/videos/film-1.mp4`, `film-2.mp4`, `film-3.mp4`: the "Our work" gallery

## Before going live
- Replace every placeholder underlined with a dashed line (`class="ph"`): phone, email, address, hours, service area, turnaround time, storage-fee days.
- Replace the **sample reviews** in `js/main.js` (`REVIEWS`) with real Google reviews.
- Have the terms & conditions in `portal.html` reviewed.
- The portal stores check-ins in the browser's `localStorage` (demo only). Connect `saveCheckin()` in `js/portal.js` to a real backend or form service.
- `assets/img/portal-qr.svg` points to `https://onestoprugclean.ca/portal.html`. Regenerate it if the URL changes.
