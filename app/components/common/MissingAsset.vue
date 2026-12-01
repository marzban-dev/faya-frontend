<script setup lang="ts">
// imports

const props = withDefaults(
    defineProps<{
        size?: "xs" | "sm" | "md" | "lg";
        variant?: "frame" | "backdrop";
    }>(),
    {
        size: "md",
        variant: "frame",
    },
);

// computed

const markClass = computed(() => {
    if (props.variant === "backdrop") return "text-[clamp(6rem,18vw,14rem)] text-neutral-200";
    switch (props.size) {
        case "xs":
            return "text-base text-neutral-200";
        case "sm":
            return "text-2xl text-neutral-200";
        case "lg":
            return "text-[clamp(3.5rem,8vw,6.5rem)] text-neutral-200";
        default:
            return "text-[clamp(2rem,4vw,3.5rem)] text-neutral-200";
    }
});
</script>

<template>
    <div
        data-missing-asset
        class="flex size-full items-center justify-center select-none"
        :class="variant === 'backdrop' ? 'bg-neutral-700' : 'bg-neutral-700 ring-1 ring-inset ring-neutral-500/35'"
        aria-hidden="true"
    >
        <span class="font-sans leading-none font-medium" :class="markClass">?</span>
    </div>
</template>
