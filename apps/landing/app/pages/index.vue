<script setup lang="ts">
// imports

definePageMeta({ title: "landing.title", layout: "landing" });

// states

const route = useRoute();
const introSeen = useCookie<boolean | null>(INTRO_SEEN_COOKIE, { maxAge: INTRO_SEEN_MAX_AGE, sameSite: "lax" });
// `/?intro` plays the intro again, for reviewing it after it has been seen.
const replay = route.query.intro !== undefined;
// A prebuilt page (GitHub Pages) holds the intro for everyone. Hydrating the hub onto it would
// leave the intro's tall section around the hub, so the switch waits until the page has mounted.
// Nuxt hides the address's query until then, so the script in the <head> below decides.
const nuxtApp = useNuxtApp();
const prebuilt = import.meta.client && Boolean(nuxtApp.isHydrating && nuxtApp.payload.prerenderedAt);
const skipIntro = prebuilt ? "introSkipped" in document.documentElement.dataset : Boolean(introSeen.value) && !replay;
const screen = ref<"intro" | "hub">(skipIntro && !prebuilt ? "hub" : "intro");
const arrivedFromTunnel = ref(false);
const morph = useCategoryMorph();
// A field's page shrinks back only into the hub; when the intro plays instead, drop it.
if (screen.value === "intro") morph.value = null;

// Until that switch, the prebuilt intro stays hidden from visitors who have already seen it.
if (import.meta.server && screen.value === "intro") {
    useHead({
        style: [{ innerHTML: "[data-intro-skipped] .intro-stage,[data-intro-skipped] .intro-stage *{visibility:hidden!important}" }],
        script: [
            {
                innerHTML: `if(document.cookie.includes("${INTRO_SEEN_COOKIE}=true")&&!new URLSearchParams(location.search).has("intro"))document.documentElement.dataset.introSkipped=""`,
            },
        ],
    });
}

// methods

const arrive = () => {
    introSeen.value = true;
    arrivedFromTunnel.value = true;
    screen.value = "hub";
};

// lifecycle

onMounted(async () => {
    if (skipIntro) screen.value = "hub";
    await nextTick();
    delete document.documentElement.dataset.introSkipped;
});
</script>

<template>
    <!-- Black in both modes on purpose: the whole landing is one night scene, and a themed
         background would flash between the intro leaving and the hub arriving. -->
    <main class="bg-black">
        <h1 class="sr-only">{{ $t("landing.title") }}</h1>
        <!-- No transition: the tunnel ends inside the black hole and the hub starts in that same
             darkness. -->
        <LandingIndexIntro v-if="screen === 'intro'" @arrive="arrive" />
        <LandingIndexHub v-else :from-tunnel="arrivedFromTunnel" />
    </main>
</template>
