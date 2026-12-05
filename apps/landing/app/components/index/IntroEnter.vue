<script setup lang="ts">
// imports

defineProps<{ visible: boolean }>();

const emit = defineEmits<{ enter: [] }>();
</script>

<template>
    <!-- Fixed light shades on purpose: the button always sits on the dark intro background. -->
    <button
        type="button"
        class="inline-flex items-center gap-2.5 rounded-full border border-white/30 px-6 py-2.5 font-label text-xs tracking-[0.2em] text-neutral-100 uppercase transition-[opacity,translate,border-color,background-color,color] duration-700 ease-out hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        :class="visible ? 'translate-y-0 opacity-100 delay-300' : 'pointer-events-none translate-y-3 opacity-0'"
        :aria-hidden="!visible"
        :tabindex="visible ? 0 : -1"
        :aria-label="$t('landing.intro.enter.label')"
        @click="emit('enter')"
    >
        {{ $t("landing.intro.enter.text") }}
        <UIcon name="i-lucide-volume-2" class="size-3.5" aria-hidden="true" />
    </button>
</template>
