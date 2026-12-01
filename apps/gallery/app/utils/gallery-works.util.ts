// Faya's works, from `works-list/`. Titles live in i18n under `gallery.works.<id>`.
// Years are only set where the material states one.

const film = (name: string, width: number, height: number, duration: number) => ({
    still: `/works/films/${name}.webp`,
    preview: `/works/films/${name}-loop.mp4`,
    video: `/works/films/${name}.mp4`,
    width,
    height,
    duration,
});

const commercial = (name: string, width: number, height: number, duration: number) => ({
    still: `/works/commercial/${name}.webp`,
    preview: `/works/commercial/${name}-loop.mp4`,
    video: `/works/commercial/${name}.mp4`,
    width,
    height,
    duration,
});

// Cut from the team's mockups; the flat files can replace them at the same size.
const poster = (name: string) => ({
    still: `/works/posters/${name}.webp`,
    width: 702,
    height: 936,
});

// In page order: wide works (films and commercials) first, then tall ones (posters).
export const GALLERY_WORKS: GalleryWork[] = [
    { id: "faya_film_1", field: "film", ...film("faya-film-1", 1280, 544, 38) },
    { id: "faya_film_2", field: "film", ...film("faya-film-2", 1280, 544, 80) },
    { id: "faya_film_3", field: "film", ...film("faya-film-3", 1280, 720, 44) },
    { id: "faya_film_4", field: "film", ...film("faya-film-4", 1280, 532, 105) },
    { id: "faya_film_5", field: "film", ...film("faya-film-5", 1280, 542, 84) },
    { id: "freedom_of_breath", field: "film", ...film("freedom-of-breath", 1280, 720, 64) },
    { id: "white_silence", field: "film", year: 2017, ...film("white-silence", 1280, 720, 70) },
    { id: "faya_commercial_1", field: "commercial", ...commercial("faya-commercial-1", 960, 720, 34) },
    { id: "faya_commercial_2", field: "commercial", ...commercial("faya-commercial-2", 1280, 594, 7) },
    { id: "faya_commercial_3", field: "commercial", ...commercial("faya-commercial-3", 1280, 532, 91) },
    { id: "faya_commercial_4", field: "commercial", ...commercial("faya-commercial-4", 1280, 720, 41) },
    { id: "aysan", field: "design", ...poster("aysan") },
    { id: "cold_stove", field: "design", ...poster("cold-stove") },
    { id: "newtons_fourth_law", field: "design", ...poster("newtons-fourth-law") },
    { id: "white_silence_poster", field: "design", ...poster("white-silence") },
    { id: "c_section", field: "design", ...poster("c-section") },
    { id: "no_37", field: "design", ...poster("no-37") },
    { id: "the_exact_narrative", field: "design", ...poster("the-exact-narrative") },
    { id: "aysan_alternate", field: "design", ...poster("aysan-silhouettes") },
];

export const galleryWorkNumber = (work: GalleryWork) =>
    String(GALLERY_WORKS.findIndex((entry) => entry.id === work.id) + 1).padStart(2, "0");

export const galleryMediaUrl = (baseURL: string, path: string) => baseURL + path.replace(/^\//, "");
