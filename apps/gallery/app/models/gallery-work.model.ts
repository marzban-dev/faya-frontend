export type GalleryField = "film" | "design" | "commercial" | "lab";

export type GalleryViewMode = "exhibition" | "index";

export type GalleryWork = {
    id: string;
    field: GalleryField;
    year?: number;
    duration?: number;
    // The picture's own size, so its frame keeps the work's shape.
    width: number;
    height: number;
    still: string;
    // A short silent loop shown while hovering; its first frame is `still`.
    preview?: string;
    // The full film (with sound), played in the viewer.
    video?: string;
};

// functions

export const GalleryField = {
    all: ["film", "design", "commercial", "lab"] as GalleryField[],
    from: (value: unknown): GalleryField | null =>
        typeof value === "string" && (GalleryField.all as string[]).includes(value) ? (value as GalleryField) : null,
};

export const GalleryWork = {
    aspect: (work: GalleryWork) => work.width / work.height,
    isWide: (work: GalleryWork) => work.width >= work.height,
    formatLabel: (work: GalleryWork) => {
        const ratio = work.width / work.height;
        if (Math.abs(ratio - 16 / 9) < 0.03) return "16:9";
        if (Math.abs(ratio - 4 / 3) < 0.03) return "4:3";
        if (Math.abs(ratio - 3 / 4) < 0.03) return "3:4";
        return `${ratio.toFixed(2)}:1`;
    },
    durationLabel: (seconds?: number) => {
        if (!seconds) return null;
        const whole = Math.max(0, Math.round(seconds));
        return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
    },
};
