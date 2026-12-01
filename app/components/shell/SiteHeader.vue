<script setup lang="ts">
// imports

import type { RouteLocationRaw } from "vue-router";
import logo from "~/assets/images/faya-logo.webp";

defineOptions({ inheritAttrs: false });

defineProps<{
    // A labelled way back next to the logo (the field pages: back to all fields). `short` is
    // the link's visible text, `label` its full accessible name.
    back?: { to: RouteLocationRaw; label: string; short: string };
    // Where the visitor is, after the way back: the field, then the step. Each later part
    // only shows once the screen is wide enough for it.
    trail?: string[];
}>();

// states

const links = [
    { key: "gallery", to: "/gallery" },
    { key: "about", to: "/about" },
    { key: "contact", to: "/contact" },
    { key: "pricing", to: "/pricing" },
] as const;

const TRAIL_SHOWN_FROM = ["hidden md:flex", "hidden lg:flex"];

// A progressive blur at both vertical edges, heaviest at the screen edge and easing to sharp:
// each layer steps up smoothly and covers its own overlapping band, so the steps don't show.
const BLUR_RADII = [0.5, 1, 2, 4, 8, 14, 24];
const BLUR_STEP = 100 / (BLUR_RADII.length + 1);
const blurBand = (index: number) => `${Math.min(100, index * BLUR_STEP)}%`;
const blurLayers = (direction: "to top" | "to bottom") =>
    BLUR_RADII.map((radius, index) => {
        const edge = index === BLUR_RADII.length - 1 ? "black 100%" : `black ${blurBand(index + 2)}, transparent ${blurBand(index + 3)}`;
        const mask = `linear-gradient(${direction}, transparent ${blurBand(index)}, black ${blurBand(index + 1)}, ${edge})`;
        return { "--blur": `${radius}px`, "--blur-mask": mask };
    });

const TOP_BLUR_LAYERS = blurLayers("to top");
const BOTTOM_BLUR_LAYERS = blurLayers("to bottom");
</script>

<template>
    <!-- Kept outside <header> so <nav>'s mix-blend-difference doesn't isolate <header> into a
         backdrop root and kill the backdrop-filter blur. Gradient sits after the blur layers so
         they blur the page rather than compounding the dark tint. -->
    <div class="site-edge-shade site-edge-shade-top" aria-hidden="true" v-bind="$attrs">
        <div v-for="(layer, index) in TOP_BLUR_LAYERS" :key="index" class="site-edge-blur" :style="layer" />
        <div class="site-edge-gradient site-edge-gradient-top" />
    </div>
    <div class="site-edge-shade site-edge-shade-bottom" aria-hidden="true" v-bind="$attrs">
        <div v-for="(layer, index) in BOTTOM_BLUR_LAYERS" :key="index" class="site-edge-blur" :style="layer" />
        <div class="site-edge-gradient site-edge-gradient-bottom" />
    </div>
    <header class="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 md:px-10 md:py-7" v-bind="$attrs">
        <div class="relative flex items-center gap-2 sm:gap-4 md:gap-7">
            <NuxtLink to="/" class="pointer-events-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                <img :src="logo" :alt="$t('shell.header.home')" width="800" height="459" class="h-7 w-auto md:h-9" />
            </NuxtLink>

            <nav
                v-if="back"
                :aria-label="$t('shell.header.trail')"
                class="order-first sm:order-0"
            >
                <ol class="flex items-center gap-2.5 font-label text-[0.68rem] tracking-[0.14em] text-white uppercase md:text-xs">
                    <li>
                        <NuxtLink
                            :to="back.to"
                            :aria-label="back.label"
                            class="site-header-link pointer-events-auto flex items-center gap-2 rounded-sm py-1 opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                        >
                            <span class="rtl:-scale-x-100" aria-hidden="true">←</span>
                            <span class="hidden sm:inline" aria-hidden="true">{{ back.short }}</span>
                        </NuxtLink>
                    </li>
                    <li
                        v-for="(part, index) in trail"
                        :key="index"
                        class="items-center gap-2.5 whitespace-nowrap"
                        :class="TRAIL_SHOWN_FROM[index] ?? 'hidden'"
                        :aria-current="index === (trail?.length ?? 0) - 1 ? 'page' : undefined"
                    >
                        <span class="opacity-35" aria-hidden="true">/</span>
                        <Transition name="site-header-crumb" mode="out-in">
                            <span :key="part" :class="index === (trail?.length ?? 0) - 1 ? 'opacity-100' : 'opacity-70'">{{ part }}</span>
                        </Transition>
                    </li>
                </ol>
            </nav>
        </div>

        <nav :aria-label="$t('shell.header.label')" class="pointer-events-auto relative text-white mix-blend-difference">
            <ul class="flex gap-3 font-label text-[0.68rem] tracking-[0.14em] uppercase sm:gap-7 md:gap-10 md:text-xs">
                <li v-for="link in links" :key="link.key">
                    <NuxtLink
                        :to="link.to"
                        class="site-header-link rounded-sm py-1 opacity-70 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                    >
                        {{ $t(`shell.header.nav.${link.key}`) }}
                    </NuxtLink>
                </li>
            </ul>
        </nav>
    </header>
</template>

<style scoped>
/* Keeps the header links and bottom screen edge legible over scrolling pictures: progressive
   blur layers under a light black gradient, easing out smoothly past each edge. Top shade
   sits at z-40 (not -1, which Safari skips for backdrop blur) before <header> in DOM order;
   bottom shade sits at z-20 so floating docks and fixed hub/viewfinder UI (z-30) stay sharp. */
.site-edge-shade {
    position: fixed;
    inset-inline: 0;
    pointer-events: none;
}

.site-edge-shade-top {
    top: 0;
    z-index: 40;
    height: calc(4.25rem + 1.25rem);
}

.site-edge-shade-bottom {
    bottom: 0;
    z-index: 20;
    height: 4.5rem;
}

@media (min-width: 768px) {
    .site-edge-shade-top {
        height: calc(5.75rem + 1.5rem);
    }

    .site-edge-shade-bottom {
        height: 5.75rem;
    }
}

.site-edge-gradient {
    position: absolute;
    inset: 0;
}

.site-edge-gradient-top {
    background: linear-gradient(
        to bottom,
        rgb(0 0 0 / 0.36) 0%,
        rgb(0 0 0 / 0.22) 38%,
        rgb(0 0 0 / 0.08) 70%,
        rgb(0 0 0 / 0) 100%
    );
}

.site-edge-gradient-bottom {
    background: linear-gradient(
        to top,
        rgb(0 0 0 / 0.36) 0%,
        rgb(0 0 0 / 0.22) 38%,
        rgb(0 0 0 / 0.08) 70%,
        rgb(0 0 0 / 0) 100%
    );
}

/* Values come in as custom properties so the server writes the prefixed (Safari) versions too. */
.site-edge-blur {
    position: absolute;
    inset: 0;
    -webkit-backdrop-filter: blur(var(--blur));
    backdrop-filter: blur(var(--blur));
    -webkit-mask-image: var(--blur-mask);
    mask-image: var(--blur-mask);
}

.site-header-link {
    background: linear-gradient(currentColor, currentColor) left bottom / 0 1px no-repeat;
    transition:
        opacity 300ms ease,
        background-size 450ms cubic-bezier(0.2, 0.7, 0.1, 1);
}

.site-header-link:hover {
    background-size: 100% 1px;
}

.site-header-crumb-enter-active,
.site-header-crumb-leave-active {
    transition:
        opacity 220ms ease,
        translate 320ms cubic-bezier(0.2, 0.7, 0.1, 1);
}

.site-header-crumb-enter-from {
    opacity: 0;
    translate: 0 0.4em;
}

.site-header-crumb-leave-to {
    opacity: 0;
    translate: 0 -0.4em;
}
</style>
