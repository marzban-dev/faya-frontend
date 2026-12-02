const baseURL = process.env.NUXT_APP_BASE_URL ?? "/";
// Placeholder nav links that don't have pages yet; skip them during static crawl while keeping
// `failOnError` enabled for every real route. Include both raw and baseURL-prefixed paths
// because Nitro's link crawler resolves `<NuxtLink>` hrefs with `baseURL`.
const unbuiltRoutes = ["/about", "/pricing"];
const ignoreUnbuilt = unbuiltRoutes.flatMap((route) =>
    baseURL === "/" ? [route] : [route, baseURL.replace(/\/$/, "") + route],
);

export default defineNuxtConfig({
    compatibilityDate: "2026-11-01",

    devtools: { enabled: true },

    extends: ["./apps/landing", "./apps/contact", "./apps/gallery"],

    // Precompressed .br/.gz copies of the built files, served to browsers that accept them.
    // Server-rendered pages are compressed by server/plugins/compress-html.ts.
    nitro: {
        compressPublicAssets: true,
        prerender: {
            ignore: ignoreUnbuilt,
        },
    },

    colorMode: {
        preference: "dark",
    },

    icon: {
        clientBundle: {
            scan: true,
        },
    },
});
