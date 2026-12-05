# Decisions log

Newest first. Each entry: date, decision, and why if it isn't obvious.

## 2026-12-05

- **The intro tour is faster and has no linear motion:** zoom into the logo 2.4 → 1.8 s (eased
  from rest), tunnel 5.8 → 4.4 s (accelerating into the black hole instead of a steady speed),
  hub fade from the darkness 1.8 → 1.2 s (ease-out); tap to hub about 13.5 s instead of 16. The video plays at
  its natural speed (1.1× was offered and turned down: a sped-up film looks slightly off).
- **The intro plays by itself; scrolling no longer drives it** (reverses the scroll-driven intro).
  After loading, an **Enter** button (the tap lets the video play with sound); then the camera
  glides into the logo's eye, the **new intro video** (`Faya/new-intro-video.mp4`, 6.9 s) plays
  out of the pupil, the camera dives into the woman's eye at its end, flies through the tunnel
  into the black hole and reaches the hub: about 15 s from the tap. A small **Skip** goes
  straight to the hub. The video is played as a video (the 241-frame WebP sequences and their
  build script are gone, 15 MB less to load). Phones held upright show it cropped to the centre
  until a portrait version arrives; a higher-resolution file is on its way.

## 2026-12-04

- **Returning visitors on the prebuilt site (GitHub Pages) get the hub after the page mounts.** The
  prebuilt page holds the intro for everyone; hydrating the hub straight onto it left the four fields
  inside the intro's 12-screen-tall section. The intro stays hidden until the switch.
- **The loading screen also waits for the tunnel's posters** (they used to load after it, too late for
  a quick scroll). The tunnel uses its own 480px copies in `public/works/posters/tunnel/` (175 KB for
  all eight). The hub's pictures load next, before the remaining film frames.

- **Field pages: poster backdrops are pre-blurred images, not live CSS filters.** On iPad the
  Design page went black and its slides stayed blank for about a second while paging, because the
  browser recomputed a 48px blur and a drop shadow for every poster slide. Drawing a slide now takes
  about a fifth of the time, with the same look. Each poster used in a slide needs its copy in
  `public/works/posters/backdrops/` under the same file name: 640px wide, blurred (sigma 27px),
  brightness 0.45, saturation 1.2.
- **The intro no longer reacts to browser toolbars.** iPads resize the page as the toolbars collapse
  mid-scroll; each resize painted one black frame and shifted the film. The film and tunnel now redraw
  in the same frame as a resize, and on touch screens the scroll length is fixed and the stage only
  grows (until the width changes).
- **The stars behind the logo are removed from memory under the film and tunnel**, where they can't be
  seen (about 230 MB less in the tunnel, measured in WebKit on a Mac).
  Tried and dropped: decoding only the film frames near the scroll position; WebKit already discards
  decoded frames, so it saved nothing.

## 2026-12-01

- **Gallery luxury redesign ("Exhibition / Index" + Screening Room viewer).**
  - **Exhibition mode:** Featured asymmetric spotlight at the top (`GallerySpotlight`), staggered 12-column motion rhythm (`7/5` alternating rows), and a staggered 3-column print wall for posters (`Print archive`), driven by Lenis smooth scroll (`useSmoothScroll` shared via `app/composables/`).
  - **Cinema focus:** Hovering a work triggers brand-orange viewfinder corner brackets, plays its silent loop, and shows format/duration telemetry (`2.39:1`, `16:9`, `4:3`, `3:4`, `00:38`).
  - **Index mode:** Toggleable catalog table (`GalleryIndexList`) with a damped floating cursor preview on desktop.
  - **Floating dock:** Scrolling past the top filter bar reveals a frosted glass bottom pill (`Filter.vue` `variant="dock"`) for field filtering and view switching anywhere on the page.
  - **Screening room viewer:** Shared-element expansion from the clicked tile's bounding rect, ambient color room wash from the work's still frame, `1.85×` pointer-panned print zoom for posters, bottom filmstrip rail, `Space`/`M`/`←`/`→`/`Esc` shortcuts, and an `Inquire →` link to Contact.
- **Category pictures, hover background videos, and new Film/Commercial works from `works-list/` + gray `?` placeholders for missing assets.**
  - `works-list/` assets follow three roles per category: numbered works (`faya-<cat>-N`), floating hub picture (`faya-<cat>-picture`), and desktop hover background video (`faya-<cat>-bg-video`).
  - **Hub floating pictures:** Film (`film-picture.webp`), Commercial (`commercial-picture.webp`), and Lab (`lab-picture.webp`) use their real pictures; Design shows a gray `?` placeholder (`CommonMissingAsset`) because `faya-design-picture` is missing (replaces the generated `poster-drift`).
  - **Hub desktop hover background videos:** Lab plays `lab-bg-video.mp4` (transcoded from HEVC to H.264); Film, Design, and Commercial show a muted gray `?` backdrop because their `*-bg-video` files are missing.
  - **Field pages:** Sintel samples (`public/samples/`) are removed. Film, Design, and Commercial steps show real works and category pictures; missing slots (Design Step 1, Lab Steps 2–5, Design "Next" thumbnail) show the gray `?` placeholder. `CinemaFrame` drops the solid black top/bottom widescreen bars so slides glide cleanly behind `SiteHeader`'s progressive Gaussian edge blurs.
  - **Gallery:** Expanded from 10 to 19 works (7 Film, 8 Design posters, 4 Commercial), with baked-in letterbox bars cropped on the new web encodes. Lab remains at 0 works and stays visible in the filter (`LAB 0`), showing a gray `?` placeholder tile when selected.

## 2026-11-18

- **The header has a progressive blur on every page** (like Framer's): seven stacked backdrop
  blurs (1 → 64px, each doubling, each masked to its own overlapping band), heaviest at the top
  edge and easing to sharp about 4rem below the header, so content smears out instead of
  fogging over. A light black gradient (45% → 0) sits under it. The layers take their blur and mask
  through CSS custom properties (so the server-rendered HTML carries the `-webkit-` versions
  Safari needs) and sit in front of the header's box, not behind it, because Safari skips
  backdrop blur on `z-index: -1` layers. Replaces a single blur faded by
  a mask, which read as a frosted veil. Over the hub's space it's barely visible; the field
  pages keep their solid widescreen bar.
- **Gallery layout: films row + poster wall** (replaces the shared 5:4 cells, which left wide
  films and tall posters floating with uneven gaps). Wide works get their own row, two side by
  side (one on phones); tall works form an even wall, four per row on desktop, three on tablets,
  two on phones. Grouped by shape, not field, so future phone-shaped or square works slot in.
  Numbers follow reading order (films 01–02, posters 03–10).
- **Tunnel: posters only**, the 8 posters repeated over the 23 panels (no trailer stills), and
  **graded in the panel shader to belong to the space** (medium strength): lit by the nebula's
  warm amber light instead of white, a little desaturated and darker, shadows leaning to petrol
  blue, highlights to amber, amber edge light, and far panels sinking into the umber haze until
  they come close. Source: `PANEL_FRAGMENT` in `tunnel-object-shaders.util.ts`.
- **Real works replace the samples** (from the team's `works-list/` folder: 8 film posters and
  the trailers of *Freedom of Breath* and *White Silence*). They live in `public/works/`
  (shared by the landing and the Gallery) and are used:
  - **Tunnel:** *(now posters only, see above)* the 8 posters and 15 trailer stills.
  - **Hub:** Film shows a *Freedom of Breath* still and plays a silent 8 s loop of the same shot
    (starting on that frame). Design shows **a slow drift along the posters** (a seamless 40 s
    loop rendered from them, opening on *Aysan*).
  - **Field pages:** Film opens on that loop, then trailer stills; Design opens on the poster
    drift, then four posters, each shown **whole** over a blurred copy of itself (poster at the
    end side on desktop, in the upper part on phones), never cropped.
  - **Gallery:** **only real works** (10): the 2 trailers under Film, the 8 posters under Design.
    Fields with no works (Commercial, Lab) are hidden from the filter. A trailer plays its
    silent loop on hover and, in the viewer, **the full trailer with sound** and minimal
    controls (play/pause, a hairline timeline, time, mute) that fade while it plays.
  - Commercial and Lab keep their Sintel samples until Faya has work there.
- **Media preparation:** the posters were cut out of the team's mockups (clips, shadow and white
  background removed, 702×936). Trailers re-encoded at their own size and frame rate with sound
  (78 MB → 16 MB, 35 MB → 11 MB); loops are silent and about 1.5 MB. `works/` is kept out of
  the PWA precache.
- Years are only shown where the material states one (*White Silence*, 2017). The second *Aysan*
  poster is titled "Aysan (alternate poster)".

- **Gallery built** (`/gallery`, its own `apps/gallery` domain), as a plain **editorial grid**
  (chosen over a light table and an index list): three columns on desktop, two on tablets, one
  on phones. From two columns up, every cell has the same 5:4 shape and the work sits at its own
  shape inside it (scope, poster, phone, square), bottom-aligned so the captions line up. Under
  each: a mono number, the title in the display serif, and `FIELD · YEAR`. Hovering a work that
  has a video plays it over the still.
- **Filter:** one minimal row, `ALL 27 · FILM 8 · DESIGN 6 · COMMERCIAL 7 · LAB 6`, kept in the
  URL (`/gallery?field=film`) so a filtered view can be shared and is rendered on the server.
- **Viewer:** clicking a work opens it full screen on black (`?work=<id>`, so the link is
  shareable): the work as large as fits, `07 / 27` and **Close** at the top, title and field at
  the bottom with **← Prev / Next →**. Arrow keys and swipes move through the works of the current
  filter; Esc, Close or the browser's back button close it.
- *(Replaced the same day by the real works, see above.)* Sample content: the 23 Sintel stills
  and the 4 field videos, with made-up titles and years.

## 2026-11-15

- **Opening a field: the eye blinks (replaces the hub frame growing into the first slide).**
  Faya's logo is an eye, so clicking a field closes two almond-edged black lids (about 0.4 s,
  critically damped), the field loads behind them and its first video gets ready (at most
  0.7 s), then the eye opens on it (about 0.8 s). Paging waits while the lids move. Going back
  to the hub keeps the slide shrinking into its hub frame. No blink under reduced motion.
- **Field pages are framed like a camera's viewfinder:**
  - **widescreen bars**: a solid black bar behind the header and a thin one at the bottom (the
    next slide still peeks above it); slides are cut cleanly by the bars as they page. This
    **replaces the frosted header** on these pages;
  - **viewfinder corners**: thin marks at the screen's four corners; bottom left the studio's
    local time (`TEH 14:32`, Tehran), bottom right the step (`02 / 05`). The right edge keeps
    only its thin fill line (the numbers moved to the corner);
  - **a breadcrumb** in the header, `← ALL FIELDS / FILM / PRE-PRODUCTION`, the step updating as
    you page (the root says "All fields", not "Faya", so it reads as the way back). The field
    shows from tablet width, the step from laptop width; phones keep just the arrow;
  - **next field at the end**: under "Let's work together", `NEXT · DESIGN →` with that field's
    still; the eye blinks into it (Film → Design → Commercial → Lab → Film).
- **Field pages page slide by slide (reverses "scrolls freely" below).** One wheel gesture,
  swipe or arrow/Page key moves exactly one stop (each slide, then the finale fully closed); a
  hand-written **heavy, critically damped spring** (stiffness 70, no bounce or overshoot, about
  0.85 s per page; the team asked for "massive, not bouncy") carries the page there and keeps its speed if a new gesture lands mid-flight. On touch the strip follows the
  finger 1:1 and the spring takes over from the release speed. Native scrolling is off on these
  pages (Lenis isn't used there any more); reduced motion jumps straight to the slide. The team
  had rejected one-slide-per-gesture paging earlier; asked for again with a spring.
- **The round × on the field pages is gone:** visitors didn't understand it. In its place, a
  labelled **"← Back to all fields"** link *(now the breadcrumb's first part, see above)* next to the logo in the header (on phones just the arrow, placed before
  the logo: the header has no room for the words, and next to "Gallery" it read as part of it).
- *(Later replaced by the widescreen bars, see above.)* **The header frosts on the field pages** (backdrop blur under a black gradient, 55% at the top fading to nothing; the blur fades with it, so no hard edge) once the
  page has moved off the first slide, so slides passing under it don't fight the links.
- **Field pages kept light (performance pass):** scroll effects write transforms straight onto
  the few moving elements (only when a value changes, on their own GPU layers), never CSS
  variables on whole slides (that made the browser restyle everything inside them every frame:
  600 ms of style work per 3 s of scrolling, now 40 ms). The custom cursor's loop sleeps when the
  mouse is still; the film grain layer is 16% larger than the screen instead of twice its size;
  scroll smoothing on the field pages is lighter (Lenis lerp 0.12) than the intro's (0.07).
- **Phase 2 built: field pages.** Each field has its own page (`/film`, `/design`, `/commercial`,
  `/lab`) so it can be linked and indexed. The team chose:
  - **steps = the field's 5 services** (placeholder copy until the team writes the real steps);
  - **slides that follow `steps-of-work.mov` closely**, after several rounds (rejected: a
    scroll-linked stack, a 3D drum roll, one-slide-per-gesture paging, letters flipping/fading
    in and out, tall "TV" corners, a cream "now showing" box, a labelled step rail): the page
    **scrolls freely** (Lenis-smoothed); the slides are **flat** on one vertical strip with
    plain rounded corners, the next one's top edge peeking from below; the picture lags behind
    its slide and **the text has strong parallax, so the slide's edges visibly cut it** as it
    comes and goes. The right edge is **minimal**: current step number, a thin line that fills
    as you scroll, the total; a small round × (back to the hub) at top right *(later replaced, see above)*;
  - **scrolling up at the very top goes back to the hub at once** (the slide shrinks into its
    frame, no pause);
  - scrolling on past the last slide: **black stripes close like blinds** (with the scroll), then **"Let's work
    together"**, which opens **Contact** (forms are still postponed).
- **The hub frame morphs into the page, fast:** the frame lives in a layer shared by the hub and
  the field pages (the `landing` layout), so it starts moving the moment you click and keeps
  moving while the page changes underneath (about 0.7 s). Closing does the same in reverse from
  the current slide. No morph under reduced motion.
- **Contact is its own domain** (`apps/contact`), with placeholder details.
- **The black hole is alive:** its disc is arcs and clumps of gas that keep orbiting with time
  (inner edge about once every 5 s, inner rings faster than outer); only the orbit, no gas churn or
  pulsing (tried and removed). The first version wound the gas into fine rings that looked still and
  pixelated, so the disc now uses flow noise (two gas copies taking turns, neither winding up), and
  the scene is drawn sharper (85% of screen size, up from 60%) once the hole shows. This
  is the one part of the tunnel that moves with time as well as scroll; scroll still drives the
  approach and the fall. Held still under reduced motion.
- **Hub sky has the tunnel's galaxy fog**, kept subtle (thinner in the centre, where the frames sit).
  It's the same WebGL gas and palette as the tunnel, drifting slowly with time and the pointer, and
  held still under reduced motion. Without WebGL the hub has no fog.
- **Cinematic letterbox bars on the intro video:** black bars at the top and bottom (a 2.1:1 frame,
  at least 5% of the height each) close in a few frames into the video and open again before the
  tunnel. They follow the scroll. **Landscape screens only** (changed 2026-11-17): on portrait
  screens (phones) the portrait video plays full screen with no bars.
- **Deep space behind the opening logo** (2026-11-17): the logo's flat dark-grey stage is now
  black with the hub's nebula (the tunnel's gas) behind the stars, so the site opens in the same
  space the tunnel flies through.
- **The tunnel starts a little brighter:** gas and stars are 30% brighter as it opens, easing back to
  normal by about 45% of the way through.
- **The whole tunnel is one 3D WebGL scene** (the team called the flat 2D works "trash"): works are lit
  3D panels in perspective, turned toward the tunnel's axis; stars are 3D streaks. The 2D canvas is
  gone: **without WebGL the tunnel stays black** (accepted; the console says why).
- **No works go into the black hole, and no depth-of-field blur** (both removed at the team's
  request after several versions: works orbiting the hole, many works stretched in, and the last 4
  stretched in one by one). Every work simply flies past the camera, sharp. Stars still flow into the
  hole late in the hole phase.
- Tunnel cards: **no hover effect**; all cards turned toward the axis by the **same** angle, upright
  (no random tilt, roll or sway).
- **No galaxies** in the tunnel at all (removed). The last work was removed too (23 works; the camera
  path is unchanged), so no card sits beside the black hole at the end.
- Stars dimmer, as trails.
- **Tunnel ending: a real, ray-traced 3D black hole** (the team rejected a drawn 2D one as not real): approach, lensing, accretion disc, then falling through the horizon; the hub emerges from darkness. Works now start sooner in the tunnel.
- **Deep space in the tunnel** (nebulae, galaxies) rendered with WebGL shaders, not images: images flashed when stretched and looked soft. It must stay subtle: the works are the focus.
- Cursor over cards kept **simple** (no REC/timecode/frosted box — "too complicated").
- Hovering a hub card hides the other cards completely.
- Random meteors and sparks in the opening logo's sky and the hub's sky.
- Opening logo made much smaller (max 600px wide, 80% of the screen width, 34% of its height).

## 2026-11-14

- **Custom cursor:** cinema + design themed (registration mark + viewfinder, REC/timecode monitor over cards), site-wide, mouse only. Tunnel ends in a portal of light that hands over to the hub; tunnel works and hub cards scale up a little on hover; subtle mouse parallax in the tunnel.
- **Fonts approved:** Instrument Serif (display/headlines, category names), Geist (UI/body),
  Geist Mono (small uppercase labels). Self-hosted.
- **Samples:** the team chose free stock. Picsum was down (HTTP 522) and scraping Unsplash
  was blocked, so the placeholders are cut from the Blender Foundation's *Sintel* trailer
  (CC-BY 3.0) instead: cinematic and clearly licensed. Replace before launch.
- **fa.json:** while English is the focus, new keys get the English text in `fa.json` too;
  translate everything in one pass later.
- **Phase 1 approved:** English default, fonts, film grain, fade-to-black → time tunnel →
  floating hub with hover videos, navbar, intro-seen cookie. Phase 2 (category morph →
  steps of work → CTA) comes after review.
- **English first.** Build and write everything in English for now; Persian comes later.
  The site will be bilingual in the end.
- **Fonts and look:** cinematic, grainy, "Framer-style". Main reference: antonyraphy.com
  (see [design/direction.md](design/direction.md)). The team likes Framer-made sites in general.
- **Sample media:** use sample images and videos for the works and category videos until
  the real ones arrive.
- **Postponed:** hidden gift, payment, SMS/OTP, request forms, pricing. Don't build them yet.
- **Auth (when it comes):** phone number + OTP everywhere.
- **Intro step 3 (works flying out of the eye)** will be part of a *new* intro video that
  isn't ready. Don't build it. For now the intro video fades to black and goes into the time
  tunnel; rework the transition when the new video arrives.
- **"Let's work together"** at the end of a category's steps is a real CTA button.
- **Mobile:** first tap on a category opens it (no hover-preview step on touch).
- **Gallery** = portfolio of all works, filterable by category.
- The `frontend-design` skill is installed (also `impeccable`, `emil-design-eng`,
  `design-taste-frontend`, `web-design-guidelines` in `.claude/skills/`).

## 2026-11-05

- Intro built: SVG logo loader → scroll zoom into the pupil → scroll-scrubbed intro frames.
- Starfield behind the logo, with mouse parallax.
- Keep every frame of scroll animations; reduce size via quality, never frame rate.
