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
const isWide = computed(() => GalleryWork.isWide(props.work));
const format = computed(() => GalleryWork.formatLabel(props.work));
const duration = computed(() => GalleryWork.durationLabel(props.work.duration));

// methods

const preview = (playing: boolean) => {
    const element = video.value;
    if (!element) return;
    if (playing) element.play().catch(() => undefined);
    else element.pause();
};

const openWork = () => {
    emit("open", props.work, frame.value?.getBoundingClientRect() ?? null);
};
</script>

<template>
    <article class="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
        <button
            type="button"
            class="spotlight-trigger group relative block w-full text-start focus-visible:outline-none lg:col-span-8"
            :data-cursor-label="$t('gallery.view')"
            @click="openWork"
            @pointerenter="(event) => event.pointerType === 'mouse' && preview(true)"
            @pointerleave="preview(false)"
            @focus="preview(true)"
            @blur="preview(false)"
        >
            <div
                ref="frame"
                class="relative w-full overflow-hidden rounded-sm bg-neutral-950 ring-1 ring-white/10 transition-shadow duration-500 group-hover:ring-white/25 group-focus-visible:ring-2 group-focus-visible:ring-primary"
                :class="isWide ? '' : 'flex items-center justify-center py-8 sm:py-12'"
                :style="isWide ? { aspectRatio: `${work.width} / ${work.height}` } : { aspectRatio: '16 / 10' }"
            >
                <template v-if="isWide">
                    <img
                        :src="still"
                        alt=""
                        :width="work.width"
                        :height="work.height"
                        decoding="async"
                        class="spotlight-media size-full object-cover"
                    />
                    <video
                        v-if="previewSrc"
                        ref="video"
                        :src="previewSrc"
                        class="spotlight-media spotlight-video absolute inset-0 size-full object-cover"
                        muted
                        loop
                        playsinline
                        disablepictureinpicture
                        preload="metadata"
                    />
                </template>
                <template v-else>
                    <img :src="still" alt="" class="pointer-events-none absolute inset-0 size-full scale-115 object-cover opacity-25 blur-3xl saturate-125" />
                    <img
                        :src="still"
                        alt=""
                        :width="work.width"
                        :height="work.height"
                        decoding="async"
                        class="spotlight-media relative max-h-full w-auto max-w-[65%] rounded-[2px] object-contain shadow-2xl shadow-black/80"
                    />
                </template>

                <span
                    class="pointer-events-none absolute end-3.5 top-3.5 flex items-center gap-2 rounded-full bg-black/65 px-2.5 py-1 font-label text-[0.58rem] tracking-[0.14em] text-neutral-200 uppercase ring-1 ring-white/10 backdrop-blur-md tabular-nums"
                >
                    <span v-if="work.video" class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                    <span>{{ duration ?? format }}</span>
                </span>
            </div>

            <span class="spotlight-corners" aria-hidden="true" />
        </button>

        <div class="flex flex-col justify-end lg:col-span-4 lg:pb-2">
            <p class="font-label text-[0.65rem] tracking-[0.16em] text-primary uppercase tabular-nums">
                {{ $t("gallery.spotlight.eyebrow") }}
                <span class="mx-2 text-neutral-600" aria-hidden="true">·</span>
                {{ number }}
            </p>
            <h2 class="mt-3 font-display text-[clamp(2.5rem,4.5vw,4.5rem)] leading-[0.94] tracking-[-0.03em] text-neutral-50">
                {{ $t(`gallery.works.${work.id}`) }}
            </h2>

            <dl class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-label text-[0.65rem] tracking-[0.14em] text-neutral-400 uppercase tabular-nums">
                <div>
                    <dt class="sr-only">{{ $t("gallery.specs.field") }}</dt>
                    <dd class="text-neutral-200">{{ $t(`gallery.fields.${work.field}`) }}</dd>
                </div>
                <span class="text-neutral-700" aria-hidden="true">·</span>
                <div>
                    <dt class="sr-only">{{ $t("gallery.specs.format") }}</dt>
                    <dd>{{ format }}</dd>
                </div>
                <template v-if="duration">
                    <span class="text-neutral-700" aria-hidden="true">·</span>
                    <div>
                        <dt class="sr-only">{{ $t("gallery.specs.duration") }}</dt>
                        <dd>{{ duration }}</dd>
                    </div>
                </template>
                <template v-if="work.video">
                    <span class="text-neutral-700" aria-hidden="true">·</span>
                    <dd class="text-neutral-300">{{ $t("gallery.specs.sound") }}</dd>
                </template>
                <template v-if="work.year">
                    <span class="text-neutral-700" aria-hidden="true">·</span>
                    <dd>{{ work.year }}</dd>
                </template>
            </dl>

            <div class="mt-7">
                <button
                    type="button"
                    class="inline-flex items-center gap-2.5 rounded-full border border-white/25 px-5 py-2.5 font-label text-[0.68rem] tracking-[0.14em] text-neutral-100 uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    @click="openWork"
                >
                    <span>{{ work.video ? $t("gallery.spotlight.screen") : $t("gallery.spotlight.inspect") }}</span>
                    <span class="rtl:-scale-x-100" aria-hidden="true">→</span>
                </button>
            </div>
        </div>
    </article>
</template>

<style scoped>
.spotlight-media {
    transition: scale 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.spotlight-trigger:hover .spotlight-media {
    scale: 1.03;
}

.spotlight-video {
    opacity: 0;
    transition:
        opacity 600ms ease,
        scale 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.spotlight-trigger:hover .spotlight-video,
.spotlight-trigger:focus-visible .spotlight-video {
    opacity: 1;
}

.spotlight-corners {
    --mark: var(--ui-primary);
    --length: 14px;
    --thickness: 1px;
    position: absolute;
    inset: -14px;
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
        opacity 380ms ease-out,
        inset 550ms cubic-bezier(0.2, 0.7, 0.1, 1);
}

.spotlight-trigger:hover .spotlight-corners,
.spotlight-trigger:focus-visible .spotlight-corners {
    opacity: 1;
    inset: -8px;
}

@media (prefers-reduced-motion: reduce) {
    .spotlight-media {
        transition: none;
    }

    .spotlight-trigger:hover .spotlight-media {
        scale: none;
    }
}
</style>
