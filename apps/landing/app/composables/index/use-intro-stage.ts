// imports

import type { Ref } from "vue";
import { useLogoLoop } from "./use-logo-loop";

type IntroElements = {
    section: Ref<HTMLElement | null>;
    stage: Ref<HTMLElement | null>;
    logo: Readonly<Ref<SVGSVGElement | null>>;
    logoShade: Ref<HTMLElement | null>;
    introCanvas: Ref<HTMLCanvasElement | null>;
    hint: Ref<HTMLElement | null>;
    letterbox: Ref<HTMLElement | null>;
    tunnel: Ref<{ setProgress: (progress: number) => void; loadWorks: () => Promise<void> } | null>;
};

const MAX_PIXEL_RATIO = 2;
// Loading fills the progress up to this share (IntroLoadingProgress.vue's CSS uses it too); the rest fills over the logo's last cycle,
// so it reaches 100% when the logo holds and scrolling unlocks, not seconds before.
const LOADING_SHARE = 0.9;
const PROGRESS_EASE_RATE = 8;
// Shares of the intro frames: the letterbox closes in after the first few and opens again
// before the tunnel.
const LETTERBOX_IN = [0.03, 0.1] as const;
const LETTERBOX_OUT = [0.9, 1] as const;

// Drives the landing intro: the logo loops while the page loads, then scroll zooms into its
// eye, scrubs through the intro frames and flies through the tunnel. Everything is drawn
// from the scroll position on each animation frame, so scrolling back up plays it in
// reverse — until the tunnel's end, where `onArrive` hands over to the hub once.
export const useIntroStage = (elements: IntroElements, onArrive: () => void) => {
    // states

    const ready = ref(false);
    const progress = ref(0);
    const logoVisible = ref(true);
    const smoothScroll = useSmoothScroll();
    const logoLoop = useLogoLoop(elements.logo);
    const { baseURL } = useRuntimeConfig().app;
    let variant: IntroVariant | null = null;
    let sequence: FrameSequence | null = null;
    let worksLoaded: Promise<void> | undefined;
    let hubPictures: Promise<unknown> | undefined;
    let layout: IntroLayout | null = null;
    let introContext: CanvasRenderingContext2D | null = null;
    let pixelRatio = 1;
    let sectionTop = 0;
    let distance = 1;
    let heldWidth = 0;
    let heldDistance = 0;
    let arrived = false;
    let scrollY = 0;
    let dirty = true;
    let drawnVersion = -1;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let shownProgress = 0;
    let finishStart = 0;
    let finishDuration = -1;
    let lastTime = 0;

    // methods

    // The pictures the hub opens with, so its frames aren't empty when the tunnel ends.
    const loadHubPictures = () => {
        hubPictures ??= Promise.allSettled(
            HUB_CATEGORIES.flatMap(({ still }) => {
                if (!still) return [];
                const image = new Image();
                image.src = withBaseUrl(baseURL, still);
                return [image.decode()];
            }),
        );
        return hubPictures;
    };

    const selectVariant = (next: IntroVariant) => {
        if (next === variant && sequence) return sequence;
        variant = next;
        sequence?.dispose();
        const frames = INTRO_FRAMES[next];
        const created = createFrameSequence({
            ...frames,
            url: (index) => withBaseUrl(baseURL, frames.url(index)),
            beforeRest: loadHubPictures,
        });
        sequence = created;
        worksLoaded ??= elements.tunnel.value?.loadWorks();
        Promise.all([created.ready, worksLoaded]).then(() => {
            if (created !== sequence) return;
            if (finishDuration < 0) {
                finishStart = performance.now();
                finishDuration = logoLoop.cycleRemaining() * 1000;
            }
            logoLoop.allowHold();
        });
        return created;
    };

    // iPads resize the page as the toolbars collapse mid-scroll, which would shift the whole
    // timeline. On touch screens the scroll length is fixed and the stage only ever grows, until
    // the width changes. The spare length covers the taller stage; arrival comes before its end.
    const holdScreen = (section: HTMLElement, stage: HTMLElement) => {
        if (!matchMedia("(pointer: coarse)").matches) return;
        if (stage.clientWidth !== heldWidth) {
            section.style.removeProperty("--intro-section-height");
            stage.style.removeProperty("--intro-min-height");
            heldWidth = stage.clientWidth;
            heldDistance = Math.max(1, section.offsetHeight - stage.clientHeight);
            section.style.setProperty("--intro-section-height", `${section.offsetHeight + BROWSER_TOOLBAR_MAX}px`);
        }
        stage.style.setProperty("--intro-min-height", `${stage.clientHeight}px`);
    };

    // A height change too big for a toolbar is a real resize (a smaller window on an iPad).
    const onWindowResize = () => {
        const stage = elements.stage.value;
        if (!heldWidth || !stage || stage.clientHeight - window.innerHeight <= BROWSER_TOOLBAR_MAX) return;
        heldWidth = 0;
        measure();
    };

    const measure = () => {
        const stage = elements.stage.value;
        const section = elements.section.value;
        if (!stage || !section) return;

        holdScreen(section, stage);
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        const next = width < height ? "mobile" : "desktop";
        selectVariant(next);
        layout = layoutIntro(width, height, INTRO_FRAMES[next]);

        pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        const canvas = elements.introCanvas.value;
        const canvasWidth = Math.round(width * pixelRatio);
        const canvasHeight = Math.round(height * pixelRatio);
        if (canvas && (canvas.width !== canvasWidth || canvas.height !== canvasHeight)) {
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
        }

        sectionTop = section.getBoundingClientRect().top + window.scrollY;
        distance = heldDistance || Math.max(1, section.offsetHeight - height);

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

    const drawIntro = (current: IntroLayout, zoom: IntroZoom, progress: number) => {
        const canvas = elements.introCanvas.value;
        if (!canvas || !introContext || !sequence) return;
        const reveal = revealAt(current, zoom);
        canvas.style.visibility = reveal ? "visible" : "hidden";
        if (!reveal) return;

        const pupil = current.introPupil;
        const frames = reveal.complete
            ? introFramesAt(progress, sequence.count)
            : { from: 0, to: 0, mix: 0 };
        const image = sequence.nearest(frames.from);
        introContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        introContext.clearRect(0, 0, current.width, current.height);
        if (!image) return;

        const rect = scaleRectAround(current.intro, pupil, pupil, reveal.scale);
        introContext.drawImage(image, rect.x, rect.y, rect.width, rect.height);
        const next = frames.mix > 0.02 ? sequence.nearest(frames.to) : null;
        if (next && next !== image) {
            introContext.globalAlpha = frames.mix;
            introContext.drawImage(next, rect.x, rect.y, rect.width, rect.height);
            introContext.globalAlpha = 1;
        }
        if (!reveal.complete) maskToReveal(introContext, pupil, reveal);
    };

    const easeBetween = (from: number, to: number, value: number) => {
        const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
        return t * t * (3 - 2 * t);
    };

    const letterboxAt = (frames: number) =>
        easeBetween(LETTERBOX_IN[0], LETTERBOX_IN[1], frames) * (1 - easeBetween(LETTERBOX_OUT[0], LETTERBOX_OUT[1], frames));

    // Share of the bytes the intro waits for that have arrived, as tracked from the page's
    // <head> by server/plugins/intro-load-progress.ts; the frames' own count if that's missing.
    const loadedShare = () => {
        const tracked = Number(document.getElementById("intro-load")?.dataset.value);
        return Number.isFinite(tracked) ? tracked : (sequence?.readyProgress() ?? 0);
    };

    const updateProgress = (time: number) => {
        const delta = lastTime ? Math.min(time - lastTime, 100) / 1000 : 0;
        lastTime = time;
        const finishing = finishDuration < 0 ? 0 : Math.min(1, (time - finishStart) / Math.max(1, finishDuration));
        const loading = finishDuration < 0 ? loadedShare() : 1;
        const target = LOADING_SHARE * loading + (1 - LOADING_SHARE) * finishing;
        shownProgress += (target - shownProgress) * (1 - Math.exp(-delta * PROGRESS_EASE_RATE));
        const percent = Math.floor(shownProgress * 100);
        if (percent > progress.value) progress.value = percent;
    };

    const draw = () => {
        if (!layout) return;
        dirty = false;
        drawnVersion = sequence?.version() ?? 0;

        const timeline = introTimelineAt(scrollY - sectionTop, distance);
        const zoom = zoomAt(layout, timeline.zoom);
        drawLogo(layout, zoom);
        drawIntro(layout, zoom, timeline.frames);
        elements.tunnel.value?.setProgress(Math.min(1, Math.max(0, timeline.tunnel)));
        if (!arrived && timeline.tunnel >= INTRO_ARRIVE_AT) {
            arrived = true;
            onArrive();
        }

        const letterbox = elements.letterbox.value;
        if (letterbox) letterbox.style.setProperty("--intro-letterbox", letterboxAt(timeline.frames).toFixed(4));

        const hint = elements.hint.value;
        if (hint) hint.style.opacity = `${hintOpacityAt(zoom)}`;
    };

    const render = (time: number) => {
        animationFrame = requestAnimationFrame(render);
        if (!ready.value) updateProgress(time);
        if (dirty || (sequence?.version() ?? 0) !== drawnVersion) draw();
    };

    // watches

    watch(logoLoop.held, (held) => {
        if (!held) return;
        progress.value = 100;
        ready.value = true;
        smoothScroll.unlock();
    });

    // lifecycle

    onMounted(() => {
        // The intro starts at the top of the page, so a reload never lands halfway through it.
        history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
        smoothScroll.lock();
        smoothScroll.onScroll((y) => {
            scrollY = y;
            dirty = true;
        });

        shownProgress = LOADING_SHARE * loadedShare();
        progress.value = Math.floor(shownProgress * 100);
        introContext = elements.introCanvas.value?.getContext("2d") ?? null;
        measure();
        resizeObserver = new ResizeObserver(measure);
        if (elements.stage.value) resizeObserver.observe(elements.stage.value);
        window.addEventListener("resize", onWindowResize);

        logoLoop.start();
        animationFrame = requestAnimationFrame(render);
    });

    onBeforeUnmount(() => {
        cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        window.removeEventListener("resize", onWindowResize);
        sequence?.dispose();
        history.scrollRestoration = "auto";
    });

    return { ready, progress, played: logoLoop.played, logoVisible };
};
