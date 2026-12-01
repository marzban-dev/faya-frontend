<script setup lang="ts">
// imports

const props = defineProps<{
    works: GalleryWork[];
    field: GalleryField | null;
}>();

const emit = defineEmits<{
    open: [work: GalleryWork, origin: DOMRect | null];
}>();

// states

const PREVIEW_EASE = 10;

const hovered = shallowRef<GalleryWork | null>(null);
const previewBox = ref<HTMLElement | null>(null);
const previewVideo = ref<HTMLVideoElement | null>(null);
const thumbRefs = new Map<string, HTMLElement>();
const finePointer = ref(false);
const { baseURL } = useRuntimeConfig().app;

let target = { x: 0, y: 0 };
let current = { x: 0, y: 0 };
let lastTime = 0;
let animationFrame = 0;

// computed

const previewStill = computed(() => (hovered.value ? galleryMediaUrl(baseURL, hovered.value.still) : null));
const previewClip = computed(() => (hovered.value?.preview ? galleryMediaUrl(baseURL, hovered.value.preview) : null));
const previewStyle = computed(() => {
    const work = hovered.value;
    if (!work) return {};
    const wide = GalleryWork.isWide(work);
    return {
        width: wide ? "22rem" : "13.5rem",
        aspectRatio: `${work.width} / ${work.height}`,
    };
});

// methods

const clampTarget = (clientX: number, clientY: number) => {
    const margin = 24;
    const x = Math.min(window.innerWidth - 380, Math.max(margin, clientX + 28));
    const y = Math.min(window.innerHeight - 260, Math.max(margin, clientY - 90));
    return { x, y };
};

const tick = (time: number) => {
    const delta = lastTime ? Math.min(time - lastTime, 100) / 1000 : 0;
    lastTime = time;
    const ease = 1 - Math.exp(-delta * PREVIEW_EASE);
    current = { x: current.x + (target.x - current.x) * ease, y: current.y + (target.y - current.y) * ease };
    if (previewBox.value) previewBox.value.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
    if (!hovered.value && Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5) {
        animationFrame = 0;
        return;
    }
    animationFrame = requestAnimationFrame(tick);
};

const onPointerMove = (event: PointerEvent) => {
    if (!finePointer.value || event.pointerType !== "mouse") return;
    target = clampTarget(event.clientX, event.clientY);
};

const onEnter = (work: GalleryWork, event: PointerEvent) => {
    if (!finePointer.value || event.pointerType !== "mouse") return;
    target = clampTarget(event.clientX, event.clientY);
    if (!hovered.value) current = { ...target };
    hovered.value = work;
    if (!animationFrame) {
        lastTime = 0;
        animationFrame = requestAnimationFrame(tick);
    }
    nextTick(() => previewVideo.value?.play().catch(() => undefined));
};

const onLeave = (work: GalleryWork) => {
    if (hovered.value?.id === work.id) hovered.value = null;
};

const setThumbRef = (id: string, element: unknown) => {
    if (element instanceof HTMLElement) thumbRefs.set(id, element);
    else thumbRefs.delete(id);
};

const openWork = (work: GalleryWork) => {
    const previewRect = hovered.value?.id === work.id ? previewBox.value?.getBoundingClientRect() : null;
    const origin = previewRect ?? thumbRefs.get(work.id)?.getBoundingClientRect() ?? null;
    emit("open", work, origin);
};

// lifecycle

onMounted(() => {
    finePointer.value = matchMedia("(hover: hover) and (pointer: fine)").matches;
});

onBeforeUnmount(() => {
    cancelAnimationFrame(animationFrame);
});
</script>

<template>
    <div class="relative" @pointermove="onPointerMove">
        <div
            class="hidden grid-cols-12 gap-4 border-b border-neutral-800 pb-3 font-label text-[0.62rem] tracking-[0.16em] text-neutral-500 uppercase md:grid"
        >
            <span class="col-span-1">{{ $t("gallery.index.number") }}</span>
            <span class="col-span-5">{{ $t("gallery.index.title") }}</span>
            <span class="col-span-2">{{ $t("gallery.specs.field") }}</span>
            <span class="col-span-2">{{ $t("gallery.specs.format") }}</span>
            <span class="col-span-2 text-end">{{ $t("gallery.index.detail") }}</span>
        </div>

        <ul v-if="works.length" class="divide-y divide-neutral-900">
            <li v-for="work in works" :key="work.id">
                <button
                    type="button"
                    class="group flex w-full items-center gap-3.5 py-4 text-start transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:grid md:grid-cols-12 md:gap-4 md:py-5"
                    :class="hovered && hovered.id !== work.id ? 'opacity-40' : 'opacity-100'"
                    :data-cursor-label="$t('gallery.view')"
                    @click="openWork(work)"
                    @pointerenter="onEnter(work, $event)"
                    @pointerleave="onLeave(work)"
                >
                    <span class="w-6 shrink-0 font-label text-[0.68rem] tracking-[0.14em] text-neutral-500 tabular-nums transition-colors group-hover:text-primary md:col-span-1 md:w-auto">
                        {{ galleryWorkNumber(work) }}
                    </span>

                    <span class="flex min-w-0 flex-1 items-center gap-3.5 md:col-span-5 md:gap-5">
                        <span
                            :ref="(el) => setThumbRef(work.id, el)"
                            class="block h-10 w-14 shrink-0 overflow-hidden rounded-[2px] bg-neutral-900 ring-1 ring-white/10 transition-colors duration-300 group-hover:ring-primary/50 md:h-12 md:w-20"
                        >
                            <img
                                :src="galleryMediaUrl(baseURL, work.still)"
                                alt=""
                                class="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                                loading="lazy"
                            />
                        </span>
                        <span class="min-w-0 truncate font-display text-2xl leading-none tracking-[-0.02em] text-neutral-100 transition-colors duration-300 group-hover:text-primary md:text-3xl">
                            {{ $t(`gallery.works.${work.id}`) }}
                        </span>
                    </span>

                    <span class="shrink-0 text-end font-label text-[0.65rem] tracking-[0.14em] text-neutral-400 uppercase md:col-span-2 md:text-start">
                        {{ $t(`gallery.fields.${work.field}`) }}
                    </span>

                    <span class="hidden font-label text-[0.65rem] tracking-[0.14em] text-neutral-500 uppercase tabular-nums md:col-span-2 md:block">
                        {{ GalleryWork.formatLabel(work) }}
                    </span>

                    <span class="hidden items-center justify-end gap-3 font-label text-[0.65rem] tracking-[0.14em] text-neutral-400 uppercase tabular-nums md:col-span-2 md:flex">
                        <span>{{ GalleryWork.durationLabel(work.duration) ?? work.year ?? "—" }}</span>
                        <span class="text-neutral-600 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary rtl:-scale-x-100" aria-hidden="true">→</span>
                    </span>
                </button>
            </li>
        </ul>

        <div v-else-if="field" class="flex items-center gap-3.5 border-b border-neutral-900 py-5 md:grid md:grid-cols-12 md:gap-4">
            <span class="w-6 shrink-0 font-label text-[0.68rem] tracking-[0.14em] text-neutral-500 tabular-nums md:col-span-1 md:w-auto">00</span>
            <span class="flex min-w-0 flex-1 items-center gap-3.5 md:col-span-5 md:gap-5">
                <span class="block h-10 w-14 shrink-0 overflow-hidden rounded-[2px] md:h-12 md:w-20">
                    <CommonMissingAsset size="xs" />
                </span>
                <span class="min-w-0 truncate font-display text-2xl text-neutral-400 md:text-3xl">
                    {{ $t("gallery.missing_work") }}
                </span>
            </span>
            <span class="shrink-0 text-end font-label text-[0.65rem] tracking-[0.14em] text-neutral-500 uppercase md:col-span-2 md:text-start">
                {{ $t(`gallery.fields.${field}`) }}
            </span>
        </div>

        <div
            v-if="finePointer"
            ref="previewBox"
            class="pointer-events-none fixed top-0 left-0 z-20 hidden overflow-hidden rounded-sm bg-neutral-950 shadow-2xl shadow-black/90 ring-1 ring-white/15 transition-opacity duration-300 md:block"
            :class="hovered ? 'opacity-100' : 'opacity-0'"
            :style="previewStyle"
            aria-hidden="true"
        >
            <img v-if="previewStill" :src="previewStill" alt="" class="size-full object-cover" />
            <video
                v-if="previewClip"
                ref="previewVideo"
                :key="previewClip"
                :src="previewClip"
                class="absolute inset-0 size-full object-cover"
                muted
                loop
                playsinline
                disablepictureinpicture
                autoplay
            />
        </div>
    </div>
</template>
