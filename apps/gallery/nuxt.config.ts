export default defineNuxtConfig({
    components: [{ path: "./components", prefix: "Gallery" }],

    imports: {
        dirs: ["models"],
    },
});
