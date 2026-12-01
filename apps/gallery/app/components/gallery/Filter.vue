<script setup lang="ts">
// imports

const props = withDefaults(
    defineProps<{
        counts: Record<GalleryField | "all", number>;
        variant?: "inline" | "dock";
    }>(),
    {
        variant: "inline",
    },
);

const field = defineModel<GalleryField | null>("field", { required: true });
const view = defineModel<GalleryViewMode>("view", { required: true });

// computed

const options = computed<(GalleryField | null)[]>(() => [null, ...GalleryField.all]);
const views: GalleryViewMode[] = ["exhibition", "index"];
</script>

<template>
    <div
        class="flex flex-wrap items-center justify-between gap-4"
        :class="
            variant === 'dock'
                ? 'gap-3 rounded-full bg-neutral-950/85 px-4 py-2 shadow-2xl shadow-black/80 ring-1 ring-white/10 backdrop-blur-xl sm:px-5'
                : 'w-full gap-y-5'
        "
    >
        <nav :aria-label="$t('gallery.filter.label')">
            <ul
                class="flex flex-wrap items-center font-label uppercase"
                :class="
                    variant === 'dock'
                        ? 'gap-x-1 gap-y-1 text-[0.62rem] tracking-[0.14em] sm:gap-x-2'
                        : 'gap-x-5 gap-y-2.5 text-[0.68rem] tracking-[0.14em] md:gap-x-8 md:text-xs'
                "
            >
                <li v-for="option in options" :key="option ?? 'all'">
                    <button
                        type="button"
                        class="gallery-filter-option flex items-baseline gap-1.5 rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        :class="[
                            variant === 'dock' ? 'px-2.5 py-1.5 sm:px-3' : 'py-1',
                            field === option
                                ? variant === 'dock'
                                    ? 'bg-white/10 text-neutral-50'
                                    : 'is-current text-neutral-50'
                                : 'text-neutral-500 hover:text-neutral-200',
                        ]"
                        :aria-pressed="field === option"
                        @click="field = option"
                    >
                        <span>{{ option ? $t(`gallery.fields.${option}`) : $t("gallery.filter.all") }}</span>
                        <span
                            class="text-[0.58rem] tabular-nums"
                            :class="[
                                field === option ? 'text-primary' : 'text-neutral-600',
                                variant === 'dock' ? 'hidden sm:inline' : '',
                            ]"
                        >
                            {{ counts[option ?? "all"] }}
                        </span>
                    </button>
                </li>
            </ul>
        </nav>

        <div
            class="flex items-center gap-1 rounded-full bg-neutral-900/90 p-1 ring-1 ring-white/8"
            role="group"
            :aria-label="$t('gallery.view_mode.label')"
        >
            <button
                v-for="mode in views"
                :key="mode"
                type="button"
                class="rounded-full px-3 py-1 font-label text-[0.6rem] tracking-[0.14em] uppercase transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                :class="view === mode ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-400 hover:text-neutral-100'"
                :aria-pressed="view === mode"
                @click="view = mode"
            >
                {{ $t(`gallery.view_mode.${mode}`) }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.gallery-filter-option.is-current {
    background-image: linear-gradient(currentColor, currentColor);
    background-position: left bottom;
    background-size: 100% 1px;
    background-repeat: no-repeat;
}

[dir="rtl"] .gallery-filter-option.is-current {
    background-position: right bottom;
}
</style>
