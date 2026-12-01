<script setup lang="ts">
// imports

const props = defineProps<{
    work: GalleryWork;
}>();

const emit = defineEmits<{
    open: [work: GalleryWork, origin: DOMRect | null];
}>();

// states

const frame = ref<HTMLElement | null>(null);
const video = ref<HTMLVideoElement | null>(null);
const { baseURL } = useRuntimeConfig().app;

// computed

const still = computed(() => galleryMediaUrl(baseURL, props.work.still));
const previewSrc = computed(() => (props.work.preview ? galleryMediaUrl(baseURL, props.work.preview) : null));
const number = computed(() => galleryWorkNumber(props.work));
const format = computed(() => GalleryWork.formatLabel(props.work));
const duration = computed(() => GalleryWork.durationLabel(props.work.duration));
const frameStyle = computed(() => ({ aspectRatio: `${props.work.width} / ${props.work.height}` }));

// methods

const preview = (playing: boolean) => {
    const element = video.value;
    if (!element) return;
    if (playing) element.play().catch(() => undefined);
    else element.pause();
};

const onOpen = () => {
    emit("open", props.work, frame.value?.getBoundingClientRect() ?? null);
};
</script>

<template>
    <li>
        <button
            type="button"
            class="work-tile-button group relative block w-full text-start focus-visible:outline-none"
            :data-cursor-label="$t('gallery.view')"
            @click="onOpen"
            @pointerenter="(event) => event.pointerType === 'mouse' && preview(true)"
            @pointerleave="preview(false)"
            @focus="preview(true)"
            @blur="preview(false)"
        >
            <span class="relative block">
                <span
                    ref="frame"
                    class="relative block w-full overflow-hidden rounded-sm bg-neutral-950 ring-1 ring-white/8 transition-shadow duration-500 group-hover:ring-white/25 group-focus-visible:ring-2 group-focus-visible:ring-primary"
                    :style="frameStyle"
                >
                    <img
                        :src="still"
                        alt=""
                        :width="work.width"
                        :height="work.height"
                        loading="lazy"
                        decoding="async"
                        class="work-tile-media size-full object-cover brightness-95 transition-[filter,scale] duration-700 group-hover:brightness-100"
                    />
                    <video
                        v-if="previewSrc"
                        ref="video"
                        :src="previewSrc"
                        class="work-tile-media work-tile-video absolute inset-0 size-full object-cover"
                        muted
                        loop
                        playsinline
                        disablepictureinpicture
                        preload="none"
                    />
                    <span
                        class="pointer-events-none absolute end-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/65 px-2 py-0.5 font-label text-[0.56rem] tracking-[0.14em] text-neutral-200 uppercase ring-1 ring-white/10 backdrop-blur-md tabular-nums"
                    >
                        <span v-if="work.video" class="size-1 rounded-full bg-primary" aria-hidden="true" />
                        <span>{{ duration ?? format }}</span>
                    </span>
                </span>
                <span class="work-tile-corners" aria-hidden="true" />
            </span>

            <span class="mt-3.5 flex items-baseline gap-3 md:mt-4 md:gap-4">
                <span class="font-label text-[0.65rem] tracking-[0.14em] text-neutral-500 tabular-nums">{{ number }}</span>
                <span class="min-w-0 flex-1">
                    <span class="block truncate font-display text-xl leading-tight tracking-[-0.02em] text-neutral-100 transition-colors duration-500 group-hover:text-primary sm:text-2xl lg:text-[1.75rem]">
                        {{ $t(`gallery.works.${work.id}`) }}
                    </span>
                    <span class="mt-1 flex flex-wrap items-center gap-x-2 font-label text-[0.64rem] tracking-[0.14em] text-neutral-500 uppercase tabular-nums">
                        <span>{{ $t(`gallery.fields.${work.field}`) }}</span>
                        <span class="text-neutral-700" aria-hidden="true">·</span>
                        <span>{{ format }}</span>
                        <template v-if="duration">
                            <span class="text-neutral-700" aria-hidden="true">·</span>
                            <span>{{ duration }}</span>
                        </template>
                        <template v-if="work.year">
                            <span class="text-neutral-700" aria-hidden="true">·</span>
                            <span>{{ work.year }}</span>
                        </template>
                    </span>
                </span>
            </span>
        </button>
    </li>
</template>

<style scoped>
.work-tile-media {
    transition:
        scale 1.2s cubic-bezier(0.16, 1, 0.3, 1),
        filter 600ms ease;
}

.group:hover .work-tile-media {
    scale: 1.035;
}

/* The still stays underneath and the video fades in over it while it plays. */
.work-tile-video {
    opacity: 0;
    transition:
        opacity 600ms ease,
        scale 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.group:hover .work-tile-video,
.group:focus-visible .work-tile-video {
    opacity: 1;
}

.work-tile-corners {
    --mark: var(--ui-primary);
    --length: 12px;
    --thickness: 1px;
    position: absolute;
    inset: -12px;
    opacity: 0;
    pointer-events: none;
    background:
        linear-gradient(var(--mark), var(--mark)) top left / var(--length) var(--thickness),
        linear-gradient(var(--mark), var(--mark)) top left / var(--thickness) var(--length),
        linear-gradient(var(--mark), var(--mark)) top right / var(--length) var(--thickness),
        linear-gradient(var(--mark), var(--mark)) top right / var(--thickness) var(--length),
        linear-gradient(var(--mark), var(--mark)) bottom left / var(--length) var(--thickness),
        linear-gradient(var(--mark), var(--mark)) bottom left / var(--thickness) var(--length),
        linear-gradient(var(--mark), var(--mark)) bottom right / var(--length) var(--thickness),
        linear-gradient(var(--mark), var(--mark)) bottom right / var(--thickness) var(--length);
    background-repeat: no-repeat;
    transition:
        opacity 350ms ease-out,
        inset 500ms cubic-bezier(0.2, 0.7, 0.1, 1);
}

.work-tile-button:hover .work-tile-corners,
.work-tile-button:focus-visible .work-tile-corners {
    opacity: 1;
    inset: -7px;
}

@media (prefers-reduced-motion: reduce) {
    .work-tile-media {
        transition: none;
    }

    .group:hover .work-tile-media {
        scale: none;
    }
}
</style>
