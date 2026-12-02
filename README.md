# Kingdom Solar, LLC — Multi-Page Website Mockup

Responsive multi-page website mockup for **Kingdom Solar, LLC** (owned by Blake Justice in Valdosta, GA), matching the navigation structure and page split of [mission-kingdomsolar.com](https://mission-kingdomsolar.com/) while improving mobile usability, accessibility, conversion flow, and local trust.

## Business Information
- **Company**: Kingdom Solar, LLC
- **Address**: 2904 N Oak St, Valdosta, GA
- **Phone**: (229) 585-3112
- **Email**: `info@kingdom-solar.com`
- **Hours**: Mon–Fri 9:00 AM–7:00 PM | Sat 8:00 AM–5:00 PM | Sun Closed
- **Facebook**: [Kingdom Solar on Facebook](https://www.facebook.com/KSKingdomSolar/)
- **Sister Company**: [Cornerstone Construction & Restoration LLC](https://www.facebook.com/p/Cornerstone-Construction-Restoration-LLC-61590097280262/) (handles reroofing work)

## Pages Built (`22` HTML files in root)
- `index.html` — Home (hero, trust strip, About summary, 5 services overview, How Going Solar Works, Why Solar tabs + Quick Bill Estimator, discount band, reviews, financing teaser, areas teaser, estimate form)
- `about.html` — About Us & Founder story (Blake Justice)
- `mission-x.html` — Mission X overview
- `services.html` — Services overview + 4-step process
- Service detail pages: `roof-mount-solar.html`, `ground-mount-solar.html`, `pool-solar.html`, `battery-storage.html`, `reroofing-for-solar.html`
- `areas.html` — Service map & city directory
- City pages: `valdosta-ga.html`, `macon-ga.html`, `savannah-ga.html`, `albany-ga.html`, `columbus-ga.html`, `warner-robins-ga.html`, `columbus-oh.html`, `cincinnati-oh.html`
- `gallery.html` — 8-photo solar & roofing showcase with accessible lightbox
- `faqs.html` — Solar homeowner FAQs
- `financing.html` — Sunlight Financial, Mosaic & GoodLeap financing options
- `contact.html` — Contact cards & estimate form

*(Note: Merch was omitted because the original page had no store URL linked on its "Shop Now" button. The estimate form is demo-only with no backend server and prepares a prefilled `mailto:info@kingdom-solar.com` summary.)*

## Editing & Building
Edit shared partials (`src/partials/`), pages (`src/pages/`), or the city template (`src/templates/city.html`), then regenerate the root HTML files:

```bash
node tools/build.js
node tools/check-links.js
```
