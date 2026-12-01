<script setup lang="ts">
// imports

const props = defineProps<{
    src: string;
}>();

// states

const video = ref<HTMLVideoElement | null>(null);
const ready = ref(false);
const playing = ref(false);
const muted = ref(false);
const current = ref(0);
const duration = ref(0);
const idle = ref(false);
let idleTimer: ReturnType<typeof setTimeout> | undefined;

const IDLE_MS = 2200;

// computed

const controlsHidden = computed(() => playing.value && idle.value);
const progress = computed(() => (duration.value ? current.value / duration.value : 0));

// methods

const clock = (seconds: number) => {
    const whole = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
};

const wake = () => {
    idle.value = false;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => (idle.value = true), IDLE_MS);
};

const toggle = () => {
    const element = video.value;
    if (!element) return;
    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
    wake();
};

const toggleMute = () => {
    const element = video.value;
    if (!element) return;
    element.muted = !element.muted;
    muted.value = element.muted;
    wake();
};

const seek = (event: Event) => {
    const element = video.value;
    if (!element || !(event.target instanceof HTMLInputElement)) return;
    element.currentTime = Number(event.target.value) * (element.duration || 0);
    wake();
};

const onKeydown = (event: KeyboardEvent) => {
    if (event.target instanceof HTMLElement && event.target.closest("input, button, a")) return;
    if (event.code === "Space" || event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
    } else if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        toggleMute();
    }
};

// Opening a film is a click, so most browsers allow sound; where they don't, it starts muted.
const start = async () => {
    const element = video.value;
    if (!element) return;
    ready.value = element.readyState >= 2;
    try {
        await element.play();
    } catch {
        element.muted = true;
        muted.value = true;
        await element.play().catch(() => undefined);
    }
};

// watches

watch(
    () => props.src,
    () => {
        ready.value = false;
        nextTick(start);
    },
);

// lifecycle

onMounted(() => {
    start();
    wake();
    document.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
    clearTimeout(idleTimer);
    document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
    <div class="player absolute inset-0 bg-black" :class="{ 'is-idle': controlsHidden }" @pointermove="wake">
        <video
            ref="video"
            :src="src"
            class="size-full bg-black object-cover transition-opacity duration-300 ease-out"
            :class="ready ? 'opacity-100' : 'opacity-0'"
            playsinline
            disablepictureinpicture
            preload="auto"
            @click="toggle"
            @loadstart="ready = false"
            @loadeddata="ready = true"
            @canplay="ready = true"
            @play="playing = true"
            @pause="playing = false"
            @ended="playing = false"
            @timeupdate="current = video?.currentTime ?? 0"
            @loadedmetadata="duration = video?.duration ?? 0"
            @volumechange="muted = video?.muted ?? false"
        />

        <div
            class="player-controls absolute inset-x-3 bottom-3 flex items-center gap-3.5 rounded-full bg-black/60 px-4 py-1.5 font-label text-[0.65rem] tracking-[0.14em] text-neutral-200 uppercase ring-1 ring-white/10 backdrop-blur-md md:inset-x-5 md:bottom-4 md:gap-4 md:px-5"
        >
            <button
                type="button"
                class="w-11 shrink-0 rounded-sm py-1 text-start transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                @click="toggle"
            >
                {{ playing ? $t("gallery.player.pause") : $t("gallery.player.play") }}
            </button>

            <input
                type="range"
                min="0"
                max="1"
                step="0.001"
                :value="progress"
                :aria-label="$t('gallery.player.seek')"
                :aria-valuetext="`${clock(current)} / ${clock(duration)}`"
                class="player-timeline min-w-0 flex-1"
                :style="{ '--player-progress': progress }"
                @input="seek"
            />

            <span class="shrink-0 text-neutral-400 tabular-nums" dir="ltr">{{ clock(current) }} / {{ clock(duration) }}</span>

            <button
                type="button"
                class="w-12 shrink-0 rounded-sm py-1 text-end transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                @click="toggleMute"
            >
                {{ muted ? $t("gallery.player.unmute") : $t("gallery.player.mute") }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.player-controls {
    transition: opacity 500ms ease;
}

.player.is-idle .player-controls {
    opacity: 0;
}

.player-controls:focus-within {
    opacity: 1 !important;
}

/* A hairline that fills with the brand colour as the film plays. */
.player-timeline {
    appearance: none;
    height: 1rem;
    background: transparent;
    cursor: pointer;
}

.player-timeline::-webkit-slider-runnable-track {
    height: 1px;
    background: linear-gradient(to right, var(--ui-primary) calc(var(--player-progress) * 100%), rgb(255 255 255 / 0.3) 0);
}

.player-timeline::-moz-range-track {
    height: 1px;
    background: linear-gradient(to right, var(--ui-primary) calc(var(--player-progress) * 100%), rgb(255 255 255 / 0.3) 0);
}

.player-timeline::-webkit-slider-thumb {
    appearance: none;
    width: 9px;
    height: 9px;
    margin-top: -4px;
    border-radius: 9999px;
    background: white;
}

.player-timeline::-moz-range-thumb {
    width: 9px;
    height: 9px;
    border: 0;
    border-radius: 9999px;
    background: white;
}

[dir="rtl"] .player-timeline {
    direction: ltr;
}
</style>
