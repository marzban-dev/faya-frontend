# The intro (as built)

Landing page: `apps/landing/app/pages/index.vue` renders `<LandingIndexIntro>`.

## Pieces

| File | Role |
| ---- | ---- |
| `components/index/Intro.vue` | One full screen, no scrolling: logo, the video's canvas, letterbox, tunnel, loading progress, Enter and Skip. |
| `composables/index/use-intro-stage.ts` | Runs the sequence on a clock (steps `loading → waiting → zoom → video → dive → tunnel`), draws each frame, and redraws in the same frame as a resize. |
| `utils/intro-timeline.util.ts` | **Single source of the pacing**: seconds for the zoom, dive and tunnel, their easing, and where arrival fires. Change pacing only here. |
| `utils/intro-assets.util.ts` | The video (`public/intro/intro.mp4`, 848×432) and its pupil in the first and last frame, where the two eye transitions line up. |
| `components/index/IntroLogo.vue` + `utils/intro-logo-shapes.util.ts` | The logo animation, an SVG/CSS recreation traced from the original raster frames. |
| `composables/index/use-logo-loop.ts` | Loops the logo while loading; holds it once everything is loaded. |
| `components/index/IntroStarfield.vue` | Canvas starfield (3 layers, twinkle, mouse parallax); hidden (and freed) under the video and tunnel. |
| `components/index/HubNebula.vue` (also behind the logo) | Deep-space gas behind the logo's stars (the hub's nebula, same gas and palette as the tunnel) on a black stage. Fades in with the starfield once the logo has played a cycle, so the loader stays light; `active` pauses it once the logo has zoomed away (`logoVisible` from `useIntroStage`), so it costs nothing during the film and tunnel. |
| `components/index/IntroLoadingProgress.vue`, `IntroEnter.vue` | Loading %, then the Enter button. |
| `utils/intro-geometry.util.ts` | Layout + zoom + reveal maths. |
| `server/plugins/intro-load-progress.ts` | Tracks real byte progress (app code, video, tunnel posters) from the page `<head>`. |

## Sequence

1. The logo loops at least one full cycle while the video (downloaded whole, played from a blob
   URL, because iOS ignores `preload`) and the tunnel's posters load; progress, then **Enter**.
2. **Enter** is the gesture that lets the video play with sound: the tap starts and pauses it,
   which unlocks the later `play()`. A refused play falls back to muted; a video that never
   starts is skipped, so the intro never freezes.
3. Zoom (1.8 s, easing in from rest) into the logo's pupil via the SVG `viewBox` (stays sharp), darkening; the video
   opens out of the pupil (radial mask) and starts playing as it opens, so its own pull-back
   from the eye carries the movement on.
4. The video plays (6.9 s), timed by its own clock; letterbox bars close in on landscape screens.
5. Dive (0.3 s): the last frame rushes into the woman's eye, picking up the video's own push in,
   while the tunnel's black fades in. Then the tunnel (4.4 s): the camera leaves at the dive's
   speed and keeps accelerating (about twice as fast by the end) into the black hole, and the hub
   comes out of its darkness (1.2 s). No stretch of the tour moves at a constant, linear speed.
6. **Skip** (bottom corner, after Enter) goes straight to the hub. Reduced motion: Enter plays
   the video only, then the hub.

## Rules that came from the team

- Keep every frame of the video; reduce size via quality, never frame rate.
- Fidelity to the original artwork beats hand-made approximations (the eye/hand are traced
  flipbooks; approximated circles/fades were rejected).
- The video is wide: phones held upright show it cropped to the centre until a portrait version arrives.

## Tunnel and hub (added 2026-11-14)

| File | Role |
| ---- | ---- |
| `components/index/IntroTunnel.vue` + `utils/intro-tunnel.util.ts` | The tunnel's timeline and orchestration, on one WebGL canvas: black fades in over the video, then the camera flies forward past 23 works and streaking stars (the path is laid out for 24, so the last work has passed well before the black hole); the camera leans slightly with the mouse (parallax); cards have no hover effect; stars partly fade as the black hole forms (`starsFade`). Works load during the loading screen, which waits for them (`loadWorks`). |
| `utils/tunnel-space.util.ts` + `composables/index/use-tunnel-objects.ts` + `utils/tunnel-object-shaders.util.ts` | The tunnel as a **3D scene** in camera space (x right, y down, z ahead, units of half the shorter screen side; same projection as the old 2D one). Works are textured **panels**, all turned ~24° toward the axis (they only swing and lean, never roll, so they stay upright), so they show perspective as they pass; lit (soft shading, glancing-angle darkening, a sheen, a fine edge). Power-of-two textures with mipmaps (+ anisotropic filtering) keep distant works clean. Stars are additive streak quads (tail → brighter head). Drawn at full resolution after the deep space. |
| `composables/index/use-tunnel-deep-space.ts` + `utils/deep-space-shaders.util.ts` | Owns the WebGL context (canvas at CSS × DPR ≤ 2, ≤ 4.5M px). Pass 1 ray-traces the deep space into a small buffer (≈0.6× CSS, ≤ 500k px): nebula layers you fly *through*, a faint band, and from the hole onward a lensed **distant star field**. Pass 2 scales it up with a radial motion blur (14 samples + jitter; a single fetch when not stretching). Kept dim (`EXPOSURE`, `INTENSITY`). Errors log `[tunnel gl] …`. Checked in headless Chrome (ANGLE Metal, M1): no shader errors; 60 fps. |
| `funnelAt` / `funnelPoint` / `horizonFade` in `utils/tunnel-space.util.ts` | Late in the hole phase the **stars** flow into the hole: every star moves inward on screen, faster the closer it is (`d'² = d² − pull`), curling slightly (`FUNNEL_SWIRL`), and vanishes at the shadow (`blackHoleShadowRadius`); streaks capped at 90 px. Works are **not** pulled in and have **no** depth-of-field blur (both tried and removed, see decisions.md). |
| `blackHoleDistance` in `utils/intro-tunnel.util.ts` + the deep-space shader | The tunnel ends in a **ray-traced Schwarzschild black hole** (in the deep-space shader): each pixel's light ray is integrated backwards along its geodesic (Schwarzschild radius = 1, adaptive steps, up to 240), collecting light from a thin Keplerian accretion disc (3–12 r_s, hotter inward, Doppler-beamed and gravitationally redshifted, turbulence shearing as the camera flies) and bending the nebulae and distant stars behind; rays far from the hole use the weak-field deflection formula. The camera approaches from 70 r_s as the hole forms (`hole`, 0.58–0.85 of the tunnel), then falls in, accelerating, through the horizon (`fall`, 0.86–0.965) with extra radial stretch. The hub then comes out of the darkness (`fromTunnel`). Verified in headless Chrome. |
| `pages/index.vue` | Shows the intro or the hub. On arrival it sets the `faya_intro_seen` cookie and swaps to the hub (one way, no transition): the tunnel ends inside the black hole and the hub starts in the same darkness (`fromTunnel`), which fades out as the frames arrive. |
| `utils/intro-seen.util.ts` | Cookie name and lifetime. A cookie (not localStorage) so SSR renders the hub directly for returning visitors; on a prebuilt site `pages/index.vue` switches to the hub once mounted. |
| `components/index/SkyEvents.vue` | Realistic sky events on a canvas with additive light: brief meteors (every 3.5–9 s, under a second each) as thin tapering blue-white streaks with a small hot head and slight flicker, occasionally green or amber; and star flares (every 0.9–2.4 s), a distant star scintillating with a soft bloom and faint hair-thin diffraction spikes. No outlines or cartoon shapes, which the team rejected. Sparser on phones, off with reduced motion or a hidden tab. Used behind the opening logo and in the hub's sky. |
| `components/index/Hub.vue` | Fixed full-screen hub: starfield, hover-video backdrop, vignette, header, the four categories, pointer parallax. |
| `components/index/HubCategory.vue` + `utils/hub-categories.util.ts` | One field (hovering one hides the other three completely): a frame in that field's native format (Film 2.39:1, Design 4:5 poster, Commercial 9:16, Lab 1:1), viewfinder crop marks on hover/focus. Positions are constants so SSR markup matches. Phones get a staggered 2-column flow. |
| `components/index/HubBackdrop.vue` | The four hover videos. Muted, `preload="none"`; on fine-pointer devices they preload after 2.5 s. Faded to 30 % on hover, paused after fading out. |
| `app/components/shell/SiteHeader.vue` | Logo + Gallery / About / Contact / Pricing. Shown from the hub on. |
| `app/components/common/CustomCursor.vue` | Site-wide cinema/design cursor (mouse only): a printer's **registration mark** on the mouse and a trailing 16:9 **viewfinder** (corner brackets), solid white with a dark outline so it reads on any background. Over links/buttons the viewfinder snaps around the element's box (`STICK_PADDING`, slight lean `STICK_PULL`, not for targets bigger than `STICK_MAX`) and the mark fills. Over an element with `data-cursor-label="…"` the frame opens a little, the mark becomes a dot, and the label shows under the frame (hub cards: `landing.hub.enter`). Kept deliberately simple — the team rejected a busier REC/timecode version. |
| `app/components/common/FilmGrain.vue` | Site-wide film grain: an SVG noise tile on one fixed layer, jittered with `steps()`. |

- **Replay the intro:** open `/?intro`, or delete the `faya_intro_seen` cookie.
- `server/plugins/intro-load-progress.ts` skips its load-tracking script when the cookie is
  set (unless `?intro`), so returning visitors don't pay for it.
- `public/samples/**` is excluded from the PWA precache (like `public/intro/**`).
- Clicking a category does nothing yet — Phase 2 (morph → steps of work → CTA).
- Navbar links point to pages that don't exist yet.

### Sample media

`apps/landing/public/samples/` holds **placeholders** until the real works arrive: 24 work
stills (cropped to mixed formats) and 4 category stills + muted hover clips, all cut from
the trailer of the Blender Foundation open movie *Sintel* (© Blender Foundation,
durian.blender.org), licensed **CC-BY 3.0**. Only seconds 2–8 and 19–40 of the trailer are
picture; the rest is black, titles and credits — don't cut from there. Replace them with
Faya's own work before launch, or credit them if any stay.

They were cut with a throwaway AVFoundation script plus `scripts/intro-assets/video-tools.swift`
(clips re-encoded at ~1.4 Mbps, 960×540, 5–7 s, ~1 MB each). The clips keep the trailer's
letterbox bars, which disappear against the black hub.
