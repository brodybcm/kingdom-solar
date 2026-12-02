# Kingdom Solar, LLC — Redesigned Website Mockup

Responsive single-page website mockup for **Kingdom Solar, LLC** (owned by Blake Justice in Valdosta, GA), preserving the section structure of [mission-kingdomsolar.com](https://mission-kingdomsolar.com/) while improving mobile usability, accessibility, conversion flow, and local trust.

## Business Information
- **Company**: Kingdom Solar, LLC
- **Address**: 2904 N Oak St, Valdosta, GA
- **Phone**: (229) 585-3112
- **Email**: `info@kingdom-solar.com`
- **Hours**: Mon–Fri 9:00 AM–7:00 PM | Sat 8:00 AM–5:00 PM | Sun Closed
- **Facebook**: [Kingdom Solar on Facebook](https://www.facebook.com/KSKingdomSolar/)
- **Sister Company**: [Cornerstone Construction & Restoration LLC](https://www.facebook.com/p/Cornerstone-Construction-Restoration-LLC-61590097280262/) (handles reroofing work)

## Sections & Features
- **Top Bar & Sticky Header**: Discount callout (Veteran/Military, First Responder, Teacher), click-to-call, and keyboard-accessible mobile drawer.
- **Hero & Trust Strip**: Residential solar hero with HomeAdvisor Screened & Approved, Google Reviews, and GoodLeap financing indicators.
- **About / Mission**: Company background and founder story (Blake Justice) with quick contact card.
- **5 Solar Services**: Touch-friendly cards (replacing hover-flip cards) for Roof Mount, Ground Mount, Pool Solar, Battery Storage, and Reroofing for Solar (linking to Cornerstone Construction & Restoration).
- **How Going Solar Works**: 4-step homeowner process replacing the off-topic solar sales recruiting articles.
- **Why Solar & Quick Bill Estimator**: Accessible ARIA tabs plus an interactive monthly bill/rate calculator that sends ballpark specs directly into the estimate form.
- **Discounts, Financing, Gallery & Reviews**: GoodLeap / Sunlight Financial / Mosaic financing info, 8-photo lightbox gallery, and verbatim Google/HomeAdvisor client reviews.
- **Areas We Serve, FAQs & Estimate Form**: 8-city service map, native `<details>` FAQ accordion, and client-side validated estimate form.
  - **Note**: This mockup has no backend form handler; submitting the form prepares an inline demo confirmation with a prefilled `mailto:info@kingdom-solar.com` link.

## How to Run Locally
- Open `index.html` directly in a browser, or serve locally:
  - `python -m http.server 8080` (or Node HTTP server) and open `http://localhost:8080`.
