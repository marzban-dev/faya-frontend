# Open questions and things we're waiting for

## Waiting on the team

- [x] New intro video (`new-intro-video.mp4`, built in 2026-12-05).
- [ ] Portrait (phone) version of the intro video; phones show the wide one cropped until then.
- [ ] The intro video at 1920px wide or more (the current one is 848×432 and looks soft on large screens).
- [x] First real works (`works-list/`: 8 Design posters, 7 Film videos, 4 Commercial videos, Film/Commercial/Lab pictures, Lab hover video) — integrated across the site, with gray `?` placeholders for missing assets.
- [ ] Missing category assets (`works-list/`):
  - `faya-film-bg-video` (Film desktop hover background video)
  - `faya-design-picture` and `faya-design-bg-video` (Design hub picture and hover video)
  - `faya-commercial-bg-video` (Commercial desktop hover background video)
  - `faya-lab-1..N` (numbered works for Lab)
- [ ] Titles, years, and credits for `faya-film-1..5` and `faya-commercial-1..4` (using `Film 01`–`Film 05` and `Commercial 01`–`Commercial 04` until confirmed).
- [ ] The posters as **flat files** (they were cut out of mockups, so the paper folds show).
- [ ] For each work: **year** and credits. Only *White Silence* (2017) has a year. Who wrote and
  directed *شماره ۳۷* (No. 37)? Did Faya design the posters, produce the films, or both?
- [ ] Real English copy for categories, steps of work, About, Contact. The field pages use
  placeholder text written from the service names (`landing.category.steps.*`).
- [ ] Faya's real email, phone and Instagram for the Contact page (placeholders in
  `apps/contact/app/utils/contact-channels.util.ts`).
- [ ] Footage for each step of each field (Film, Design, and Commercial use real stills/posters; Lab steps 2–5 show gray `?` placeholders).
- [ ] List of fixed-price services and their prices.
- [ ] Final pricing / business plan for every service (only Brand Strategy exists).
- [ ] Logo as SVG, if one exists (the current one is traced).

## Decisions still open

- [ ] Final fonts and accent colour (proposal in [design/direction.md](design/direction.md)).
- [ ] Where the Retainer lives (proposal: Commercial + Pricing page).
- [ ] Design of About and Pricing pages.
- [ ] International payments (PayPal doesn't serve Iranian businesses) — business decision.
- [ ] OTP for foreign phone numbers.

## Tooling

- No browser tool is connected yet, so screenshots can't be checked automatically. Adding
  Claude in Chrome or a Playwright MCP would let the agent look at its own work.
