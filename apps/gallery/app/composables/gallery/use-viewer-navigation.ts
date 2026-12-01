// imports

import type { MaybeRefOrGetter } from "vue";

export const useViewerNavigation = (
    active: MaybeRefOrGetter<boolean>,
    onStep: (offset: number) => void,
) => {
    // states

    const { dir } = useAppLocale();
    const swipeStart = ref<{ x: number; y: number } | null>(null);
    const SWIPE_DISTANCE = 50;

    // methods

    const within = (target: EventTarget | null, selector: string) =>
        target instanceof HTMLElement && !!target.closest(selector);

    const onKeydown = (event: KeyboardEvent) => {
        if (!toValue(active) || within(event.target, "input")) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const forward = event.key === "ArrowRight" ? 1 : -1;
        onStep(dir.value === "rtl" ? -forward : forward);
    };

    const onPointerDown = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && !within(event.target, "input, button")) {
            swipeStart.value = { x: event.clientX, y: event.clientY };
        }
    };

    const onPointerUp = (event: PointerEvent) => {
        const start = swipeStart.value;
        swipeStart.value = null;
        if (!start) return;
        const dx = event.clientX - start.x;
        if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
        const forward = dx < 0 ? 1 : -1;
        onStep(dir.value === "rtl" ? -forward : forward);
    };

    const resetSwipe = () => {
        swipeStart.value = null;
    };

    // lifecycle

    onMounted(() => document.addEventListener("keydown", onKeydown));
    onBeforeUnmount(() => document.removeEventListener("keydown", onKeydown));

    return { onPointerDown, onPointerUp, resetSwipe };
};
