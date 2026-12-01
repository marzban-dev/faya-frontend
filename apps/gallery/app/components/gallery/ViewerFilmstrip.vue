<script setup lang="ts">
// imports

const props = defineProps<{
    works: GalleryWork[];
    activeId?: string;
}>();

const emit = defineEmits<{
    select: [work: GalleryWork];
}>();

// states

const { baseURL } = useRuntimeConfig().app;
const track = ref<HTMLElement | null>(null);
const itemRefs = new Map<string, HTMLElement>();
const hasOverflowLeft = ref(false);
const hasOverflowRight = ref(false);

let resizeObserver: ResizeObserver | undefined;

// computed

const trackMaskStyle = computed(() => {
    if (!hasOverflowLeft.value && !hasOverflowRight.value) return undefined;
    const leftStop = hasOverflowLeft.value ? "transparent 0%, black 3rem" : "black 0%";
    const rightStop = hasOverflowRight.value ? "black calc(100% - 3rem), transparent 100%" : "black 100%";
    const mask = `linear-gradient(to right, ${leftStop}, ${rightStop})`;
    return { maskImage: mask, webkitMaskImage: mask };
});

// methods

const setItemRef = (id: string, element: unknown) => {
    if (element instanceof HTMLElement) itemRefs.set(id, element);
    else itemRefs.delete(id);
};

// Compare rendered bounding boxes rather than scrollLeft signs so LTR and RTL behave identically.
const updateOverflow = () => {
    const element = track.value;
    if (!element) {
        hasOverflowLeft.value = false;
        hasOverflowRight.value = false;
        return;
    }
    const items = Array.from(itemRefs.values());
    if (!items.length) {
        hasOverflowLeft.value = false;
        hasOverflowRight.value = false;
        return;
    }
    const trackRect = element.getBoundingClientRect();
    let minLeft = Infinity;
    let maxRight = -Infinity;
    for (const item of items) {
        const rect = item.getBoundingClientRect();
        if (rect.left < minLeft) minLeft = rect.left;
        if (rect.right > maxRight) maxRight = rect.right;
    }
    const tolerance = 2;
    hasOverflowLeft.value = minLeft < trackRect.left - tolerance;
    hasOverflowRight.value = maxRight > trackRect.right + tolerance;
};

const scrollBehavior = (): ScrollBehavior =>
    import.meta.client && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const scrollByDirection = (direction: -1 | 1) => {
    const element = track.value;
    if (!element) return;
    element.scrollBy({
        left: direction * Math.max(120, element.clientWidth * 0.6),
        behavior: scrollBehavior(),
    });
};

const centerActive = async () => {
    await nextTick();
    const element = track.value;
    const active = props.activeId ? itemRefs.get(props.activeId) : undefined;
    if (!element || !active) {
        updateOverflow();
        return;
    }
    const trackRect = element.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const delta = activeRect.left + activeRect.width / 2 - (trackRect.left + trackRect.width / 2);
    if (Math.abs(delta) > 2) {
        element.scrollBy({ left: delta, behavior: scrollBehavior() });
    }
    updateOverflow();
};

const onWheel = (event: WheelEvent) => {
    const element = track.value;
    if (!element || (!hasOverflowLeft.value && !hasOverflowRight.value)) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    element.scrollLeft += event.deltaY;
};

// watches

watch(
    () => [props.activeId, props.works.length] as const,
    () => {
        centerActive();
    },
    { flush: "post" },
);

// lifecycle

onMounted(() => {
    const element = track.value;
    if (!element) return;
    resizeObserver = new ResizeObserver(updateOverflow);
    resizeObserver.observe(element);
    centerActive();
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    resizeObserver = undefined;
});
</script>

<template>
    <div
        class="relative hidden max-w-[52vw] items-center rounded-full bg-black/50 ring-1 ring-white/10 backdrop-blur-md lg:flex"
        role="region"
        :aria-label="$t('gallery.viewer.strip')"
    >
        <div
            ref="track"
            class="hide-scrollbar filmstrip-track flex min-w-0 items-center gap-2 overflow-x-auto px-3 py-1.5"
            :style="trackMaskStyle"
            @scroll.passive="updateOverflow"
            @wheel="onWheel"
        >
            <button
                v-for="item in works"
                :key="item.id"
                :ref="(el) => setItemRef(item.id, el)"
                type="button"
                class="h-9 shrink-0 scroll-mx-10 overflow-hidden rounded-[2px] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-primary"
                :class="activeId === item.id ? 'opacity-100 ring-1 ring-primary' : 'opacity-45 hover:opacity-85'"
                :style="{ aspectRatio: `${item.width} / ${item.height}` }"
                :aria-label="$t(`gallery.works.${item.id}`)"
                @click="emit('select', item)"
            >
                <img :src="galleryMediaUrl(baseURL, item.still)" alt="" class="size-full object-cover" loading="lazy" />
            </button>
        </div>

        <button
            type="button"
            tabindex="-1"
            aria-hidden="true"
            class="absolute top-1/2 left-1.5 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-950/85 text-neutral-200 ring-1 ring-white/20 backdrop-blur-sm transition-all duration-300 hover:bg-neutral-900 hover:text-white hover:ring-white/40"
            :class="hasOverflowLeft ? 'opacity-100' : 'pointer-events-none opacity-0'"
            @click="scrollByDirection(-1)"
        >
            <UIcon name="i-lucide-chevron-left" class="size-3.5" aria-hidden="true" />
        </button>

        <button
            type="button"
            tabindex="-1"
            aria-hidden="true"
            class="absolute top-1/2 right-1.5 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-950/85 text-neutral-200 ring-1 ring-white/20 backdrop-blur-sm transition-all duration-300 hover:bg-neutral-900 hover:text-white hover:ring-white/40"
            :class="hasOverflowRight ? 'opacity-100' : 'pointer-events-none opacity-0'"
            @click="scrollByDirection(1)"
        >
            <UIcon name="i-lucide-chevron-right" class="size-3.5" aria-hidden="true" />
        </button>
    </div>
</template>

<style scoped>
.filmstrip-track::-webkit-scrollbar {
    display: none;
}
</style>
