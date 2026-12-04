// The steps shown on each field's page: for now its five services, in the order of
// docs/product/services.md. Text lives in i18n under `landing.category.steps.<field>.<step>`.

export type CategoryStepMedia =
    | { kind: "video"; src: string; poster: string }
    | {
          kind: "image";
          src: string;
          // Set for posters: the picture is shown whole over this pre-blurred copy of itself
          // instead of being cropped to fill the slide.
          backdrop?: string;
      }
    | { kind: "missing" };

export type CategoryStep = { id: string; media: CategoryStepMedia };

export const CATEGORY_IDS: HubCategoryId[] = ["film", "design", "commercial", "lab"];

const STEP_IDS: Record<HubCategoryId, string[]> = {
    film: ["development", "pre_production", "production", "post_production", "distribution"],
    design: ["film_graphics", "poster_design", "visual_identity", "brand_strategy", "brand_storytelling"],
    commercial: ["advertising_films", "social_content", "campaign_production", "ai_production", "photography"],
    lab: ["ai_research", "visual_experiments", "new_media", "creative_rnd", "original_concepts"],
};

const image = (src: string, backdrop?: string): CategoryStepMedia => ({ kind: "image", src, backdrop });
const missing = (): CategoryStepMedia => ({ kind: "missing" });

const filmStill = (name: string) => image(`/works/films/${name}.webp`);
const commercialStill = (name: string) => image(`/works/commercial/${name}.webp`);
const poster = (name: string) => image(`/works/posters/${name}.webp`, `/works/posters/backdrops/${name}.webp`);

// Steps 2–5 of each field, using real works where present and `?` placeholders where missing.
const LATER_STEP_MEDIA: Record<HubCategoryId, CategoryStepMedia[]> = {
    film: [filmStill("faya-film-1"), filmStill("faya-film-2"), filmStill("faya-film-3"), filmStill("faya-film-5")],
    design: [poster("aysan"), poster("newtons-fourth-law"), poster("cold-stove"), poster("the-exact-narrative")],
    commercial: [
        commercialStill("faya-commercial-1"),
        commercialStill("faya-commercial-2"),
        commercialStill("faya-commercial-3"),
        commercialStill("faya-commercial-4"),
    ],
    lab: [missing(), missing(), missing(), missing()],
};

const firstStepMedia = (category: HubCategory): CategoryStepMedia => {
    if (category.video) return { kind: "video", src: category.video, poster: category.still ?? "/works/categories/lab-bg-video.webp" };
    if (category.still) return image(category.still);
    return missing();
};

export const isCategoryId = (value: unknown): value is HubCategoryId =>
    typeof value === "string" && (CATEGORY_IDS as string[]).includes(value);

// The first step opens on the field's own hub asset (or `?` placeholder if missing).
export const categorySteps = (category: HubCategory): CategoryStep[] =>
    STEP_IDS[category.id].map((id, index) => ({
        id,
        media: index === 0 ? firstStepMedia(category) : LATER_STEP_MEDIA[category.id][index - 1]!,
    }));
