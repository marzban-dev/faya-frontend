<script setup lang="ts">
// imports

import { useIntroStage } from "../../composables/index/use-intro-stage";

const emit = defineEmits<{ arrive: [] }>();

// states

const stage = ref<HTMLElement | null>(null);
const logoComponent = ref<{ element: () => SVGSVGElement | null } | null>(null);
const logoShade = ref<HTMLElement | null>(null);
const introCanvas = ref<HTMLCanvasElement | null>(null);
const video = ref<HTMLVideoElement | null>(null);
const hint = ref<HTMLElement | null>(null);
const letterbox = ref<HTMLElement | null>(null);
const tunnel = ref<{ setProgress: (progress: number) => void; loadWorks: () => Promise<void> } | null>(null);
const logo = computed(() => logoComponent.value?.element() ?? null);

const { ready, started, progress, played, logoVisible, enter, skip } = useIntroStage(
    { stage, logo, logoShade, introCanvas, video, hint, letterbox, tunnel },
    () => emit("arrive"),
);
</script>

<template>
    <!-- Dark in both modes on purpose: the logo is drawn for a dark background. -->
    <section ref="stage" class="intro-stage relative h-lvh w-full overflow-hidden bg-black" :aria-label="$t('landing.intro.label')">
        <LandingIndexHubNebula
            class="absolute inset-0 transition-opacity duration-1500 ease-out"
            :class="played ? 'opacity-100' : 'opacity-0'"
            :active="logoVisible"
        />
        <!-- Not rendered under the film and tunnel: each is a full-screen canvas in memory. -->
        <LandingIndexIntroStarfield v-show="logoVisible" :visible="played" />
        <LandingIndexSkyEvents v-show="logoVisible" :active="played && logoVisible" />
        <div class="intro-logo-box">
            <LandingIndexIntroLogo ref="logoComponent" class="size-full" />
        </div>
        <div ref="logoShade" class="absolute inset-0 bg-black opacity-0" />
        <!-- The video is drawn into the canvas (masked, scaled); the element itself stays in the
             page, invisible, because iOS won't decode a video that isn't. -->
        <video ref="video" class="pointer-events-none absolute size-px opacity-0" playsinline preload="auto" disablepictureinpicture aria-hidden="true" />
        <canvas ref="introCanvas" class="invisible absolute inset-0 size-full" aria-hidden="true" />
        <div ref="letterbox" class="intro-letterbox pointer-events-none absolute inset-0" aria-hidden="true">
            <div class="intro-letterbox-bar intro-letterbox-top" />
            <div class="intro-letterbox-bar intro-letterbox-bottom" />
        </div>
        <LandingIndexIntroTunnel ref="tunnel" />

        <div
            ref="hint"
            class="intro-hint absolute inset-x-0 grid justify-items-center transition-opacity duration-500 *:col-start-1 *:row-start-1"
            :class="{ 'pointer-events-none opacity-0': started }"
        >
            <LandingIndexIntroLoadingProgress :percent="progress" :visible="!ready" />
            <LandingIndexIntroEnter :visible="ready && !started" @enter="enter" />
        </div>

        <!-- Fixed light shades on purpose, like the Enter button. -->
        <button
            type="button"
            class="absolute end-6 bottom-6 z-10 rounded-full px-3 py-2 font-label text-[0.68rem] tracking-[0.16em] text-neutral-300 uppercase transition-[opacity,color] duration-700 hover:text-white focus-visible:outline-2 focus-visible:outline-primary md:end-10 md:bottom-8"
            :class="started ? 'opacity-70 delay-1000' : 'pointer-events-none opacity-0'"
            :tabindex="started ? 0 : -1"
            :aria-hidden="!started"
            @click="skip"
        >
            {{ $t("landing.intro.skip") }}
        </button>
    </section>
</template>

<style scoped>
.intro-stage {
    container-type: size;
    --intro-logo-width: min(80cqw, 600px, calc(34cqh * 1280 / 660));
}

/* Must match layoutIntro() in utils/intro-geometry.util.ts, which the zoom starts from. */
.intro-logo-box {
    position: absolute;
    left: 50%;
    top: 46%;
    width: var(--intro-logo-width);
    aspect-ratio: 1280 / 660;
    translate: -50% -50%;
}

/* Crops the intro video to a 2.1:1 frame on landscape screens. useIntroStage sets
   --intro-letterbox (0–1) from the video's time. Portrait screens show the video cropped
   to fill the screen, without bars. */
.intro-letterbox {
    --intro-letterbox: 0;
}

@container (aspect-ratio < 1) {
    .intro-letterbox {
        display: none;
    }
}

.intro-letterbox-bar {
    position: absolute;
    inset-inline: 0;
    height: max(5cqh, calc((100cqh - 100cqw / 2.1) / 2));
    background: black;
}

.intro-letterbox-top {
    top: 0;
    translate: 0 calc((1 - var(--intro-letterbox)) * -100%);
}

.intro-letterbox-bottom {
    bottom: 0;
    translate: 0 calc((1 - var(--intro-letterbox)) * 100%);
}

@media (prefers-reduced-motion: reduce) {
    .intro-letterbox-top,
    .intro-letterbox-bottom {
        translate: none;
        opacity: var(--intro-letterbox);
    }
}

/* Under the logo's drawing (INTRO_LOGO.contentBottom), so the loading progress shows from
   the first paint; useIntroStage sets the same position once the app runs. */
.intro-hint {
    top: calc(46cqh + var(--intro-logo-width) * 660 / 1280 * (0.95 - 0.5));
    padding-top: clamp(2rem, 6cqh, 4rem);
}
</style>
