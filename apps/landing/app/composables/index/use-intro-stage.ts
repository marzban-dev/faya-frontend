// imports

import type { Ref } from "vue";
import { useLogoLoop } from "./use-logo-loop";

type IntroElements = {
    stage: Ref<HTMLElement | null>;
    logo: Readonly<Ref<SVGSVGElement | null>>;
    logoShade: Ref<HTMLElement | null>;
    introCanvas: Ref<HTMLCanvasElement | null>;
    video: Ref<HTMLVideoElement | null>;
    hint: Ref<HTMLElement | null>;
    letterbox: Ref<HTMLElement | null>;
    tunnel: Ref<{ setProgress: (progress: number) => void; loadWorks: () => Promise<void> } | null>;
};

type IntroStep = "loading" | "waiting" | "zoom" | "video" | "dive" | "tunnel" | "done";

const MAX_PIXEL_RATIO = 2;
// Loading fills the progress up to this share (IntroLoadingProgress.vue's CSS uses it too); the rest fills over the logo's last cycle,
// so it reaches 100% when the logo holds and Enter shows, not seconds before.
const LOADING_SHARE = 0.9;
const PROGRESS_EASE_RATE = 8;
// Shares of the video: the letterbox closes in after its first moments and opens again at its end.
const LETTERBOX_IN = [0.03, 0.1] as const;
const LETTERBOX_OUT = [0.9, 1] as const;
// A video that still hasn't started this long after it should have is skipped: the camera dives
// straight on from its first frame, which is a pupil too.
const STALLED_VIDEO_S = 2;
// Longest step of the clock, so a frame after a hidden tab or a hitch doesn't jump ahead.
const MAX_STEP_S = 0.05;

// Drives the landing intro. The logo loops while the page loads; then the visitor taps Enter
// (which lets the video play with sound) and the intro plays by itself: the camera glides into
// the logo's eye, the video opens out of its pupil and plays, the camera dives into the eye at
// its end, flies through the tunnel into the black hole, and `onArrive` hands over to the hub.
export const useIntroStage = (elements: IntroElements, onArrive: () => void) => {
    // states

    const ready = ref(false);
    const started = ref(false);
    const progress = ref(0);
    const logoVisible = ref(true);
    const logoLoop = useLogoLoop(elements.logo);
    const { baseURL } = useRuntimeConfig().app;
    let step: IntroStep = "loading";
    let stepTime = 0;
    let layout: IntroLayout | null = null;
    let introContext: CanvasRenderingContext2D | null = null;
    let pixelRatio = 1;
    let reducedMotion = false;
    let arrived = false;
    let videoStarted = false;
    let videoUrl: string | null = null;
    let loads = 0;
    let loaded = 0;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let shownProgress = 0;
    let finishStart = 0;
    let finishDuration = -1;
    let lastTime = 0;

    // methods

    const settled = <T>(promise: Promise<T>) => {
        loads++;
        return promise.finally(() => loaded++);
    };

    // The video is downloaded whole before the intro can start (iOS ignores `preload`), so it
    // never waits on the network once playing.
    const loadVideo = async () => {
        const video = elements.video.value;
        if (!video) return;
        const response = await fetch(withBaseUrl(baseURL, INTRO_VIDEO.src));
        if (!response.ok) throw new Error(`Intro video: ${response.status}`);
        videoUrl = URL.createObjectURL(await response.blob());
        video.src = videoUrl;
    };

    // The pictures the hub opens with, so its frames aren't empty when the tunnel ends.
    const loadHubPictures = () => {
        for (const { still } of HUB_CATEGORIES) {
            if (!still) continue;
            const image = new Image();
            image.src = withBaseUrl(baseURL, still);
            image.decode().catch(() => undefined);
        }
    };

    const load = () => {
        const assets = [settled(loadVideo()), settled(elements.tunnel.value?.loadWorks() ?? Promise.resolve())];
        Promise.allSettled(assets).then(() => {
            finishStart = performance.now();
            finishDuration = logoLoop.cycleRemaining() * 1000;
            logoLoop.allowHold();
            loadHubPictures();
        });
    };

    const measure = () => {
        const stage = elements.stage.value;
        if (!stage) return;

        const width = stage.clientWidth;
        const height = stage.clientHeight;
        layout = layoutIntro(width, height, INTRO_VIDEO);

        pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        const canvas = elements.introCanvas.value;
        const canvasWidth = Math.round(width * pixelRatio);
        const canvasHeight = Math.round(height * pixelRatio);
        if (canvas && (canvas.width !== canvasWidth || canvas.height !== canvasHeight)) {
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
        }

        const hint = elements.hint.value;
        if (hint) hint.style.top = `${layout.logo.y + layout.logo.height * INTRO_LOGO.contentBottom}px`;
        // Resizing clears the canvas, and the next animation frame would come after this one is
        // painted: without drawing now, the screen flashes black.
        draw();
    };

    // The SVG keeps its CSS box (the logo's resting place) and zooms by narrowing its
    // viewBox, so the vector stays sharp at any scale; overflow shows what spills past it.
    const drawLogo = (current: IntroLayout, zoom: IntroZoom) => {
        const svg = elements.logo.value;
        const shade = elements.logoShade.value;
        if (!svg || !shade) return;
        const visible = zoom.progress < 1;
        if (logoVisible.value !== visible) logoVisible.value = visible;
        svg.style.visibility = visible ? "visible" : "hidden";
        shade.style.opacity = `${visible ? zoom.darken : 0}`;
        if (!visible) return;

        const rect = scaleRectAround(current.logo, current.logoPupil, zoom.focus, zoom.scale);
        const width = INTRO_LOGO.width / zoom.scale;
        const height = INTRO_LOGO.height / zoom.scale;
        const x = ((current.logo.x - rect.x) * width) / current.logo.width;
        const y = ((current.logo.y - rect.y) * height) / current.logo.height;
        svg.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
    };

    const maskToReveal = (context: CanvasRenderingContext2D, center: IntroCircle, reveal: IntroReveal) => {
        const { x, y } = center;
        const outer = reveal.radius + reveal.feather;
        const gradient = context.createRadialGradient(x, y, 0, x, y, outer);
        const visible = `rgb(0 0 0 / ${reveal.alpha})`;
        gradient.addColorStop(0, visible);
        gradient.addColorStop(reveal.radius / outer, visible);
        gradient.addColorStop(1, "rgb(0 0 0 / 0)");
        context.globalCompositeOperation = "destination-in";
        context.fillStyle = gradient;
        context.fillRect(0, 0, context.canvas.width, context.canvas.height);
        context.globalCompositeOperation = "source-over";
    };

    // Where the video is drawn: opening out of the logo's pupil, at rest, or diving into the
    // eye of its last frame (its pupil drifting to the screen's centre, where the tunnel leads).
    const videoRect = (current: IntroLayout, reveal: IntroReveal | null) => {
        if (step === "dive") {
            const scale = current.intro.width / INTRO_VIDEO.width;
            const pupil = { x: current.intro.x + INTRO_VIDEO.endPupil.x * scale, y: current.intro.y + INTRO_VIDEO.endPupil.y * scale };
            const drift = Math.min(1, stepTime / INTRO_TIMING.dive);
            const focus = { x: pupil.x + (current.width / 2 - pupil.x) * drift, y: pupil.y + (current.height / 2 - pupil.y) * drift };
            return scaleRectAround(current.intro, pupil, focus, diveScaleAt(stepTime));
        }
        if (reveal && !reveal.complete) return scaleRectAround(current.intro, current.introPupil, current.introPupil, reveal.scale);
        return current.intro;
    };

    const drawVideo = (current: IntroLayout, reveal: IntroReveal | null) => {
        const canvas = elements.introCanvas.value;
        const video = elements.video.value;
        if (!canvas || !introContext || !video) return;
        const shown = (step === "zoom" && reveal !== null) || step === "video" || step === "dive";
        canvas.style.visibility = shown ? "visible" : "hidden";
        if (!shown) return;

        introContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        introContext.clearRect(0, 0, current.width, current.height);
        if (video.readyState < 2) return;
        const rect = videoRect(current, reveal);
        introContext.drawImage(video, rect.x, rect.y, rect.width, rect.height);
        if (step === "zoom" && reveal && !reveal.complete) maskToReveal(introContext, current.introPupil, reveal);
    };

    const easeBetween = (from: number, to: number, value: number) => {
        const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
        return t * t * (3 - 2 * t);
    };

    const letterboxAt = (share: number) =>
        easeBetween(LETTERBOX_IN[0], LETTERBOX_IN[1], share) * (1 - easeBetween(LETTERBOX_OUT[0], LETTERBOX_OUT[1], share));

    const videoShare = () => {
        const video = elements.video.value;
        if (step === "dive" || step === "tunnel") return 1;
        if (step !== "video" || !video || !video.duration) return 0;
        return video.currentTime / video.duration;
    };

    const tunnelProgress = () => {
        if (step === "dive") return diveCoverAt(stepTime);
        if (step === "tunnel") return tunnelProgressAt(stepTime);
        return 0;
    };

    const draw = () => {
        if (!layout) return;
        const zoomed = step === "loading" || step === "waiting" ? 0 : step === "zoom" ? zoomProgressAt(stepTime) : 1;
        const zoom = zoomAt(layout, zoomed);
        drawLogo(layout, zoom);
        const reveal = step === "zoom" ? revealAt(layout, zoom) : null;
        drawVideo(layout, reveal);
        elements.tunnel.value?.setProgress(tunnelProgress());
        elements.letterbox.value?.style.setProperty("--intro-letterbox", letterboxAt(videoShare()).toFixed(4));
    };

    const arrive = () => {
        if (arrived) return;
        arrived = true;
        step = "done";
        elements.video.value?.pause();
        onArrive();
    };

    const goTo = (next: IntroStep) => {
        step = next;
        stepTime = 0;
    };

    // A refused play (Low Power Mode, a browser that wants another tap) falls back to muted, and
    // a video that never plays is skipped (STALLED_VIDEO_S): the intro never freezes.
    const playVideo = () => {
        const video = elements.video.value;
        videoStarted = true;
        video?.play().catch(() => {
            if (!video) return;
            video.muted = true;
            video.play().catch(() => undefined);
        });
    };

    const advance = (seconds: number) => {
        const video = elements.video.value;
        stepTime += seconds;
        if (step === "zoom") {
            // The video starts as it opens out of the pupil: its first moments pull back from
            // the eye, carrying on the zoom's movement.
            if (!videoStarted && layout && revealAt(layout, zoomAt(layout, zoomProgressAt(stepTime)))) playVideo();
            if (stepTime >= INTRO_TIMING.zoom) goTo("video");
        } else if (step === "video") {
            const stalled = !video || (video.currentTime === 0 && stepTime > STALLED_VIDEO_S);
            const ended = video && (video.ended || (video.duration > 0 && video.currentTime >= video.duration - 0.02));
            if (stalled || ended) {
                if (reducedMotion) arrive();
                else goTo("dive");
            }
        } else if (step === "dive") {
            if (stepTime >= INTRO_TIMING.dive) {
                step = "tunnel";
                stepTime -= INTRO_TIMING.dive;
            }
        } else if (step === "tunnel") {
            if (tunnelProgress() >= INTRO_ARRIVE_AT) arrive();
        }
    };

    // Share of the bytes the intro waits for that have arrived, as tracked from the page's
    // <head> by server/plugins/intro-load-progress.ts; the share of loaded assets if that's missing.
    const loadedShare = () => {
        const tracked = Number(document.getElementById("intro-load")?.dataset.value);
        return Number.isFinite(tracked) ? tracked : loads ? loaded / loads : 0;
    };

    const updateProgress = (time: number, delta: number) => {
        const finishing = finishDuration < 0 ? 0 : Math.min(1, (time - finishStart) / Math.max(1, finishDuration));
        const loading = finishDuration < 0 ? loadedShare() : 1;
        const target = LOADING_SHARE * loading + (1 - LOADING_SHARE) * finishing;
        shownProgress += (target - shownProgress) * (1 - Math.exp(-delta * PROGRESS_EASE_RATE));
        const percent = Math.floor(shownProgress * 100);
        if (percent > progress.value) progress.value = percent;
    };

    const render = (time: number) => {
        animationFrame = requestAnimationFrame(render);
        const delta = lastTime ? Math.min(time - lastTime, MAX_STEP_S * 1000) / 1000 : 0;
        lastTime = time;
        if (!ready.value) updateProgress(time, delta);
        if (arrived) return;
        if (started.value) advance(delta);
        if (!arrived) draw();
    };

    // On the tap itself: browsers let a video play with sound only from a user's gesture. Starting
    // and pausing it here unlocks it for the play that comes a moment later, as the eye opens.
    const enter = () => {
        if (step !== "waiting") return;
        const video = elements.video.value;
        if (video) {
            video.muted = false;
            video.play().catch(() => undefined);
            video.pause();
            video.currentTime = 0;
        }
        started.value = true;
        if (reducedMotion) {
            goTo("video");
            playVideo();
        } else {
            goTo("zoom");
        }
    };

    const skip = () => {
        if (started.value) arrive();
    };

    // iOS pauses a video in a hidden tab; it carries on when the visitor returns.
    const onVisibilityChange = () => {
        const video = elements.video.value;
        if (!document.hidden && step === "video" && video?.paused && !video.ended) playVideo();
    };

    // watches

    watch(logoLoop.held, (held) => {
        if (!held) return;
        progress.value = 100;
        ready.value = true;
        if (step === "loading") step = "waiting";
    });

    // lifecycle

    onMounted(() => {
        reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        // The intro doesn't scroll: nothing should drag or bounce the stage.
        document.documentElement.style.overflow = "hidden";
        document.documentElement.style.overscrollBehavior = "none";
        window.scrollTo(0, 0);

        shownProgress = LOADING_SHARE * loadedShare();
        progress.value = Math.floor(shownProgress * 100);
        introContext = elements.introCanvas.value?.getContext("2d") ?? null;
        measure();
        resizeObserver = new ResizeObserver(measure);
        if (elements.stage.value) resizeObserver.observe(elements.stage.value);
        document.addEventListener("visibilitychange", onVisibilityChange);

        logoLoop.start();
        load();
        animationFrame = requestAnimationFrame(render);
    });

    onBeforeUnmount(() => {
        cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        document.documentElement.style.overflow = "";
        document.documentElement.style.overscrollBehavior = "";
        elements.video.value?.pause();
        if (videoUrl) URL.revokeObjectURL(videoUrl);
    });

    return { ready, started, progress, played: logoLoop.played, logoVisible, enter, skip };
};
