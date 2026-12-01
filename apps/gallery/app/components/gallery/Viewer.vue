<script setup lang="ts">
// imports

import { useViewerNavigation } from "../../composables/gallery/use-viewer-navigation";

const props = defineProps<{
    // The works the visitor is browsing (the current filter), in order.
    works: GalleryWork[];
    work: GalleryWork | null;
    origin?: DOMRect | null;
}>();

const emit = defineEmits<{
    close: [];
    show: [work: GalleryWork];
}>();

// states

const { t } = useI18n();
const { baseURL } = useRuntimeConfig().app;
// The last work shown, so the picture stays while the viewer fades out.
const shown = shallowRef<GalleryWork | null>(props.work);
const mediaFrame = ref<HTMLElement | null>(null);
const zoomed = ref(false);
const zoomOrigin = ref({ x: 50, y: 50 });

// computed

const index = computed(() => props.works.findIndex((work) => work.id === shown.value?.id));
const position = computed(() =>
    t("gallery.viewer.position", {
        current: String(index.value + 1).padStart(2, "0"),
        total: String(props.works.length).padStart(2, "0"),
    }),
);
const title = computed(() => (shown.value ? t(`gallery.works.${shown.value.id}`) : ""));

const media = computed(() => {
    const work = shown.value;
    if (!work) return null;
    return {
        still: galleryMediaUrl(baseURL, work.still),
        video: work.video ? galleryMediaUrl(baseURL, work.video) : null,
        format: GalleryWork.formatLabel(work),
        duration: GalleryWork.durationLabel(work.duration),
        // As large as the screen allows, leaving room for the bars above and below.
        frameStyle: {
            width: `min(100%, calc(var(--viewer-media-height) * ${GalleryWork.aspect(work)}))`,
            aspectRatio: `${work.width} / ${work.height}`,
        },
    };
});

// methods

const select = (next: GalleryWork) => {
    zoomed.value = false;
    shown.value = next;
    emit("show", next);
};

const step = (offset: number) => {
    const count = props.works.length;
    if (!count || index.value < 0) return;
    const next = props.works[(index.value + offset + count) % count];
    if (next) select(next);
};

const { onPointerDown, onPointerUp, resetSwipe } = useViewerNavigation(() => !!props.work, step);

// Shared-element expansion from the clicked card into the screening room stage.
const animateFromOrigin = async (origin: DOMRect | null | undefined) => {
    if (!import.meta.client || !origin || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    await nextTick();
    const element = mediaFrame.value;
    if (!element) return;
    const target = element.getBoundingClientRect();
    if (!target.width || !target.height) return;
    const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
    const dy = origin.top + origin.height / 2 - (target.top + target.height / 2);
    const sx = origin.width / target.width;
    const sy = origin.height / target.height;
    element.animate(
        [
            { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.7 },
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
        ],
        { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
};

const toggleZoom = () => {
    if (!media.value || media.value.video) return;
    zoomed.value = !zoomed.value;
    if (!zoomed.value) zoomOrigin.value = { x: 50, y: 50 };
};

const onInspectMove = (event: PointerEvent) => {
    if (!zoomed.value || !(event.currentTarget instanceof HTMLElement)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    zoomOrigin.value = {
        x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
        y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    };
};

const onOpenChange = (open: boolean) => {
    if (!open) emit("close");
};

// watches

watch(
    () => props.work,
    (work, previous) => {
        if (!work) return;
        zoomed.value = false;
        shown.value = work;
        if (!previous && props.origin) animateFromOrigin(props.origin);
    },
    { flush: "post" },
);

// lifecycle

onMounted(() => {
    if (props.work && props.origin) animateFromOrigin(props.origin);
});
</script>

<template>
    <UModal
        :open="!!work"
        fullscreen
        :close="false"
        :content="{ onOpenAutoFocus: (event: Event) => event.preventDefault() }"
        :title="title"
        :description="position"
        :ui="{
            overlay: 'bg-black data-[state=open]:animate-[fade-in_450ms_var(--ease-out)] data-[state=closed]:animate-[fade-out_320ms_var(--ease-out)]',
            content: 'divide-none bg-transparent text-neutral-100 data-[state=open]:animate-[fade-in_450ms_var(--ease-out)] data-[state=closed]:animate-[fade-out_320ms_var(--ease-out)]',
        }"
        @update:open="onOpenChange"
    >
        <template #content>
            <div class="viewer relative flex h-full flex-col overflow-hidden px-5 py-5 md:px-10 md:py-7">
                <!-- Ambient room wash sampled from the work's own still frame. -->
                <Transition name="viewer-ambient">
                    <img
                        v-if="media"
                        :key="media.still"
                        :src="media.still"
                        alt=""
                        class="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-20 blur-[96px] saturate-125"
                        aria-hidden="true"
                    />
                </Transition>

                <div class="relative z-10 flex items-center justify-between font-label text-[0.68rem] tracking-[0.14em] uppercase md:text-xs">
                    <span class="text-neutral-300 tabular-nums">{{ position }}</span>

                    <div class="flex items-center gap-5">
                        <button
                            v-if="media && !media.video"
                            type="button"
                            class="rounded-full border border-white/15 px-3 py-1 text-[0.62rem] text-neutral-300 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            @click="toggleZoom"
                        >
                            {{ zoomed ? $t("gallery.viewer.reset_zoom") : $t("gallery.viewer.inspect") }}
                        </button>
                        <button
                            type="button"
                            class="flex items-center gap-2 rounded-sm py-1 text-neutral-300 transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                            @click="emit('close')"
                        >
                            {{ $t("gallery.viewer.close") }}
                            <span class="hidden text-neutral-500 md:inline" aria-hidden="true">esc</span>
                        </button>
                    </div>
                </div>

                <!-- Stage inset matches half the chevron width (20px / 24px), so max-width media lands halfway under the controls. -->
                <div
                    class="relative z-10 flex min-h-0 flex-1 touch-pan-y items-center justify-center px-5 py-4 md:px-6 md:py-6"
                    @pointerdown="onPointerDown"
                    @pointerup="onPointerUp"
                    @pointercancel="resetSwipe"
                >
                    <button
                        v-if="works.length > 1"
                        type="button"
                        class="absolute start-0 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-neutral-300 ring-1 ring-white/15 backdrop-blur-md transition-all duration-300 hover:bg-white/12 hover:text-white hover:ring-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:size-12"
                        :aria-label="$t('gallery.viewer.previous')"
                        @click="step(-1)"
                    >
                        <UIcon name="i-lucide-chevron-left" class="size-5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>

                    <Transition name="viewer-media" mode="out-in">
                        <div
                            v-if="media && shown"
                            ref="mediaFrame"
                            :key="shown.id"
                            class="relative overflow-hidden rounded-sm bg-neutral-950 shadow-2xl shadow-black/90 ring-1 ring-white/12"
                            :style="media.frameStyle"
                            @pointermove="onInspectMove"
                            @click="!media.video && toggleZoom()"
                        >
                            <GalleryGalleryPlayer v-if="media.video" :src="media.video" />
                            <img
                                v-else
                                :src="media.still"
                                alt=""
                                class="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                :class="{ 'scale-[1.85]': zoomed }"
                                :style="zoomed ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` } : undefined"
                            />
                        </div>
                    </Transition>

                    <button
                        v-if="works.length > 1"
                        type="button"
                        class="absolute end-0 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-neutral-300 ring-1 ring-white/15 backdrop-blur-md transition-all duration-300 hover:bg-white/12 hover:text-white hover:ring-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:size-12"
                        :aria-label="$t('gallery.viewer.next')"
                        @click="step(1)"
                    >
                        <UIcon name="i-lucide-chevron-right" class="size-5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                </div>

                <div class="relative z-10 flex items-end justify-between gap-6">
                    <Transition name="viewer-caption" mode="out-in">
                        <div v-if="shown && media" :key="shown.id" class="min-w-0">
                            <p class="truncate font-display text-[clamp(1.6rem,3.6vw,3rem)] leading-none tracking-[-0.03em] text-neutral-50">{{ title }}</p>
                            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-[0.64rem] tracking-[0.14em] text-neutral-400 uppercase tabular-nums">
                                <span>{{ $t(`gallery.fields.${shown.field}`) }}</span>
                                <span class="text-neutral-700" aria-hidden="true">·</span>
                                <span>{{ media.format }}</span>
                                <template v-if="media.duration">
                                    <span class="text-neutral-700" aria-hidden="true">·</span>
                                    <span>{{ media.duration }}</span>
                                </template>
                                <template v-if="shown.year">
                                    <span class="text-neutral-700" aria-hidden="true">·</span>
                                    <span>{{ shown.year }}</span>
                                </template>
                                <span class="text-neutral-700" aria-hidden="true">·</span>
                                <NuxtLink
                                    :to="{ path: '/contact', query: { field: shown.field } }"
                                    class="text-primary transition-colors hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    {{ $t("gallery.viewer.inquire") }} →
                                </NuxtLink>
                            </div>
                        </div>
                    </Transition>

                    <GalleryGalleryViewerFilmstrip v-if="works.length > 1" :works="works" :active-id="shown?.id" class="ms-auto shrink-0" @select="select" />
                </div>
            </div>
        </template>
    </UModal>
</template>

<style scoped>
/* Screen height left for the picture once the bars and padding are taken away. */
.viewer {
    --viewer-media-height: calc(100dvh - 13rem);
}

@media (min-width: 768px) {
    .viewer {
        --viewer-media-height: calc(100dvh - 16rem);
    }
}

.viewer-ambient-enter-active,
.viewer-ambient-leave-active {
    transition: opacity 600ms ease;
}

.viewer-ambient-enter-from,
.viewer-ambient-leave-to {
    opacity: 0;
}

.viewer-media-enter-active,
.viewer-caption-enter-active {
    transition:
        opacity 450ms cubic-bezier(0.16, 1, 0.3, 1),
        translate 650ms cubic-bezier(0.16, 1, 0.3, 1);
}

.viewer-media-leave-active,
.viewer-caption-leave-active {
    transition: opacity 180ms ease;
}

.viewer-media-enter-from {
    opacity: 0;
    translate: 0 0.75rem;
}

.viewer-caption-enter-from {
    opacity: 0;
    translate: 0 0.4rem;
}

.viewer-media-leave-to,
.viewer-caption-leave-to {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .viewer-media-enter-active,
    .viewer-caption-enter-active {
        transition: opacity 200ms ease;
    }

    .viewer-media-enter-from,
    .viewer-caption-enter-from {
        translate: none;
    }
}
</style>
