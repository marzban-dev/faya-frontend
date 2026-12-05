# Site flow

The whole visitor journey. Status: ✅ built · 🟡 agreed, not built · ⏸ postponed · ❓ open.

## 1. Intro (seen once per device)

| # | Step | Status |
| - | ---- | ------ |
| 1 | Logo animation plays while assets load; then an **Enter** button (plays with sound). | ✅ |
| 2 | After Enter everything plays by itself (no scrolling): the camera glides into the logo's eye and the intro video opens out of the pupil and plays. | ✅ |
| 3 | At the video's end the camera dives into the woman's eye → "time tunnel" through space, works flying past fast, into the black hole. | ✅ (Faya's posters, graded to the space) |
| 4 | Tunnel ends at the **hub**: the 4 categories floating in space. A **Skip** button goes there directly. | ✅ |

**Intro seen** is recorded (cookie `faya_intro_seen`) only when the visitor reaches the hub. `/?intro` replays it. Leaving midway means the
intro plays again next time. After that, the site opens directly on the hub.

## 2. Hub (the real home)

- Navbar appears from here on: **Gallery · About · Contact · Pricing**. ✅ (pages not built)
- Background: black + stars (+ film grain). ✅
- **Hover** a category → a low-opacity video for that field fades in behind everything (Lab: `lab-bg-video.mp4`; Film, Design, Commercial: gray `?` placeholder until `*-bg-video` arrives).
  Mouse out → back to black and stars. ✅
- **Floating frames** show each field's `*-picture` (Film, Commercial, Lab) or a gray `?` placeholder where missing (Design). ✅
- **Click** → the rest of the hub fades, the frame grows into the field's first card and
  the page opens at `/film`, `/design`, `/commercial` or `/lab`. **Close** (or the browser's
  back button) shrinks the current card back into its hub frame. ✅
- **Touch devices:** first tap opens the category (no hover preview). ✅

## 3. Category page

- The eye blinks into the field (black lids close over the hub and open on the field's first
  slide). Then the steps of doing that kind of work, revealed with scroll, like
  `steps-of-work.mov`: one full slide per step (for now the field's 5 services) on a strip
  that pages slide by slide (one wheel flick, swipe or arrow key = one slide, carried by a
  spring); the slide in view becomes current and its text animates in. Paging up from the first
  slide returns to the hub, and so does the breadcrumb's **"← All fields"** next to the logo
  (`← ALL FIELDS / FILM / PRE-PRODUCTION`). The page is framed like a viewfinder: progressive
  edge blurs top and bottom, corner marks, Tehran's local time and the step number. ✅ (placeholder
  copy; Film, Design, and Commercial use real assets, missing slots use gray `?` placeholders)
- Ends with black stripes closing like blinds, then a **"Let's work together" CTA button**
  that opens **Contact** with the field (`/contact?field=film`). ✅
- Under it, **"Next · Design →"** blinks into the next field (Film → Design → Commercial → Lab →
  Film), so visitors can move through all four without going back to the hub. ✅
- A shared link opens the page directly, without the blink. Closing it then goes to `/`,
  which plays the intro if the visitor hasn't seen it.

## 4. Request flow ⏸

See [requests-and-pricing.md](requests-and-pricing.md). Postponed until there is a backend
and pricing is final.

## 5. Other pages

- **Gallery** — curated portfolio of all works with **Exhibition** (featured spotlight + asymmetric editorial wall) and **Index** (catalog table with floating hover preview) views, filterable via top bar or scroll-activated floating glass dock (`/gallery?field=film`); clicking a work expands into a screening-room viewer with ambient room glow, filmstrip rail, poster zoom, and full sound playback (`?work=<id>`). ✅ (19 real works: 7 Film, 8 Design, 4 Commercial; Lab shows a gray `?` placeholder)
- **Contact** — a simple page: heading, and email, phone and Instagram (placeholders until
  the team sends the real ones); names the field when opened from a field's CTA. ✅
- **About**, **Pricing** — not designed yet. ❓
- **Hidden gift** — [hidden-gift.md](hidden-gift.md). ⏸

## Language

Bilingual (English + Persian) in the end. **English only for now.**
