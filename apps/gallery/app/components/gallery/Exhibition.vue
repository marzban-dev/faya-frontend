<script setup lang="ts">
// imports

const props = defineProps<{
    works: GalleryWork[];
    field: GalleryField | null;
}>();

const emit = defineEmits<{
    open: [work: GalleryWork, origin: DOMRect | null];
}>();

// computed

const spotlight = computed(() => props.works[0] ?? null);
const wideWorks = computed(() => props.works.filter((work) => GalleryWork.isWide(work) && work.id !== spotlight.value?.id));
const tallWorks = computed(() => props.works.filter((work) => !GalleryWork.isWide(work) && work.id !== spotlight.value?.id));

// methods

const wideSpanClass = (index: number) => {
    const step = index % 4;
    return step === 0 || step === 3 ? "md:col-span-7" : "md:col-span-5 md:mt-16";
};
</script>

<template>
    <div class="flex flex-col gap-24 lg:gap-32">
        <template v-if="works.length">
            <GalleryGallerySpotlight v-if="spotlight" :work="spotlight" @open="(work, origin) => emit('open', work, origin)" />

            <ul v-if="wideWorks.length" class="grid items-start gap-x-6 gap-y-20 md:grid-cols-12 md:gap-x-8 md:gap-y-24 lg:gap-x-12">
                <GalleryGalleryWorkTile
                    v-for="(work, index) in wideWorks"
                    :key="work.id"
                    :work="work"
                    :class="wideSpanClass(index)"
                    @open="(work, origin) => emit('open', work, origin)"
                />
            </ul>

            <section v-if="tallWorks.length" :aria-label="$t('gallery.print_section')">
                <div class="mb-10 flex items-center justify-between border-t border-neutral-900 pt-8 font-label text-[0.62rem] tracking-[0.16em] text-neutral-500 uppercase tabular-nums md:mb-14">
                    <span>{{ $t("gallery.print_section") }}</span>
                    <span>{{ String(tallWorks.length).padStart(2, "0") }}</span>
                </div>
                <ul class="exhibition-poster-wall grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-3 md:gap-x-10 md:gap-y-24 lg:gap-x-12">
                    <GalleryGalleryWorkTile
                        v-for="work in tallWorks"
                        :key="work.id"
                        :work="work"
                        @open="(work, origin) => emit('open', work, origin)"
                    />
                </ul>
            </section>
        </template>

        <div v-else-if="field" class="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div class="relative aspect-square w-full max-w-xl overflow-hidden rounded-sm ring-1 ring-white/10 lg:col-span-6">
                <CommonMissingAsset size="lg" />
            </div>
            <div class="lg:col-span-6 lg:pb-2">
                <p class="font-label text-[0.65rem] tracking-[0.16em] text-primary uppercase tabular-nums">00</p>
                <p class="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none tracking-[-0.03em] text-neutral-300">
                    {{ $t("gallery.missing_work") }}
                </p>
                <p class="mt-4 font-label text-[0.65rem] tracking-[0.14em] text-neutral-500 uppercase">
                    {{ $t(`gallery.fields.${field}`) }}
                </p>
            </div>
        </div>
    </div>
</template>

<style scoped>
@media (min-width: 768px) {
    .exhibition-poster-wall > :deep(li:nth-child(3n + 2)) {
        margin-top: 3.5rem;
    }
}
</style>
