<script setup lang="ts">
// imports

definePageMeta({ title: "gallery.title" });

// states

const route = useRoute();
const router = useRouter();
const smoothScroll = useSmoothScroll(0.11);
const toolbar = ref<HTMLElement | null>(null);
const showDock = ref(false);
const view = ref<GalleryViewMode>("exhibition");
const originRect = shallowRef<DOMRect | null>(null);
// The viewer's code loads the first time a work is opened, then stays for its fade-out.
const viewerLoaded = ref(false);
let observer: IntersectionObserver | null = null;

// computed

const field = computed<GalleryField | null>({
    get: () => GalleryField.from(route.query.field),
    set: (value) => {
        const query = { ...route.query, field: value ?? undefined, work: undefined };
        router.replace({ query });
    },
});

const works = computed(() => (field.value ? GALLERY_WORKS.filter((work) => work.field === field.value) : GALLERY_WORKS));

const counts = computed(
    () =>
        ({
            all: GALLERY_WORKS.length,
            ...Object.fromEntries(GalleryField.all.map((id) => [id, GALLERY_WORKS.filter((work) => work.field === id).length])),
        }) as Record<GalleryField | "all", number>,
);

const current = computed(() => works.value.find((work) => work.id === route.query.work) ?? null);

// methods

// Opening pushes a history entry so the browser's back button closes the viewer; moving
// between works replaces it, so back still closes it in one step.
const open = (work: GalleryWork, origin: DOMRect | null = null) => {
    originRect.value = origin;
    viewerLoaded.value = true;
    router.push({ query: { ...route.query, work: work.id } });
};

const show = (work: GalleryWork) => {
    originRect.value = null;
    router.replace({ query: { ...route.query, work: work.id } });
};

const close = () => {
    if (window.history.state?.back && router.resolve(window.history.state.back).path === route.path) router.back();
    else router.replace({ query: { ...route.query, work: undefined } });
};

// watches

watch(
    current,
    (work) => {
        if (work) {
            viewerLoaded.value = true;
            smoothScroll.lock();
        } else {
            smoothScroll.unlock();
        }
    },
    { immediate: true },
);

// lifecycle

onMounted(() => {
    if (!toolbar.value) return;
    observer = new IntersectionObserver(
        (entries) => {
            const entry = entries[0];
            if (entry) showDock.value = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        },
        { threshold: 0 },
    );
    observer.observe(toolbar.value);
});

onBeforeUnmount(() => {
    observer?.disconnect();
});
</script>

<template>
    <!-- Dark in both modes on purpose: it continues the fields' night scene. -->
    <main class="relative min-h-lvh overflow-x-clip bg-black px-5 pt-28 pb-32 text-neutral-100 md:px-10 md:pt-36">
        <div class="gallery-atmosphere pointer-events-none fixed inset-0" aria-hidden="true" />
        <ShellSiteHeader />

        <div class="relative mx-auto w-full max-w-[96rem]">
            <div class="flex flex-wrap items-center justify-between gap-4 font-label text-[0.65rem] tracking-[0.16em] text-neutral-400 uppercase tabular-nums">
                <span>{{ $t("gallery.eyebrow") }}</span>
                <span>{{ $t("gallery.archive_count", { count: String(works.length).padStart(2, "0") }) }}</span>
            </div>

            <h1 class="mt-5 font-display text-[clamp(3.5rem,9.5vw,8.75rem)] leading-[0.88] tracking-[-0.035em] text-neutral-50">
                {{ $t("gallery.heading") }}
            </h1>

            <div ref="toolbar" class="mt-10 border-b border-neutral-800/80 pb-6 md:mt-14">
                <GalleryGalleryFilter v-model:field="field" v-model:view="view" variant="inline" :counts="counts" />
            </div>

            <Transition name="gallery-grid" mode="out-in">
                <div :key="`${field ?? 'all'}-${view}`" class="mt-12 md:mt-16">
                    <GalleryGalleryIndexList v-if="view === 'index'" :works="works" :field="field" @open="open" />
                    <GalleryGalleryExhibition v-else :works="works" :field="field" @open="open" />
                </div>
            </Transition>
        </div>

        <Transition name="gallery-dock">
            <div v-if="showDock && !current" class="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
                <div class="pointer-events-auto max-w-full overflow-x-auto">
                    <GalleryGalleryFilter v-model:field="field" v-model:view="view" variant="dock" :counts="counts" />
                </div>
            </div>
        </Transition>

        <LazyGalleryGalleryViewer v-if="viewerLoaded" :works="works" :work="current" :origin="originRect" @show="show" @close="close" />
    </main>
</template>

<style scoped>
.gallery-atmosphere {
    background: radial-gradient(ellipse 80% 45% at 50% 0%, rgb(255 107 10 / 0.055), transparent 70%);
}

.gallery-grid-enter-active {
    transition:
        opacity 500ms cubic-bezier(0.16, 1, 0.3, 1),
        translate 800ms cubic-bezier(0.16, 1, 0.3, 1);
}

.gallery-grid-leave-active {
    transition: opacity 220ms ease;
}

.gallery-grid-enter-from {
    opacity: 0;
    translate: 0 1.25rem;
}

.gallery-grid-leave-to {
    opacity: 0;
}

.gallery-dock-enter-active,
.gallery-dock-leave-active {
    transition:
        opacity 320ms ease,
        translate 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

.gallery-dock-enter-from,
.gallery-dock-leave-to {
    opacity: 0;
    translate: 0 1.25rem;
}

@media (prefers-reduced-motion: reduce) {
    .gallery-grid-enter-active,
    .gallery-dock-enter-active,
    .gallery-dock-leave-active {
        transition: opacity 200ms ease;
    }

    .gallery-grid-enter-from,
    .gallery-dock-enter-from,
    .gallery-dock-leave-to {
        translate: none;
    }
}
</style>
