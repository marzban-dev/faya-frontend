// The intro video and where its pupil sits, in the video's own pixels: in its first frame, where
// the logo's pupil opens into it, and in its last, where the camera dives on into space.

export type IntroPupil = { x: number; y: number; radius: number };

export type IntroVideo = {
    src: string;
    width: number;
    height: number;
    pupil: IntroPupil;
    endPupil: IntroPupil;
};

// The animated SVG logo (components/index/IntroLogo.vue) is drawn in this frame size.
export const INTRO_LOGO = {
    width: 1280,
    height: 660,
    pupil: { x: 581, y: 422, radius: 33.5 },
    // How far the drawing reaches into the frame, as fractions of its size.
    contentBottom: 0.95,
} as const;

export const INTRO_VIDEO: IntroVideo = {
    src: "/intro/intro.mp4",
    width: 848,
    height: 432,
    pupil: { x: 422, y: 201, radius: 70 },
    endPupil: { x: 413, y: 203, radius: 90 },
};

// Public paths; under a sub-path (GitHub Pages) the browser needs baseURL in front.
export const withBaseUrl = (baseURL: string, path: string) => baseURL + path.replace(/^\//, "");

export const toPublicPath = (baseURL: string, url: string) =>
    baseURL !== "/" && url.startsWith(baseURL) ? `/${url.slice(baseURL.length)}` : url;
