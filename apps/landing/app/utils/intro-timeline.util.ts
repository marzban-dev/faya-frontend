// The intro plays by itself once the visitor taps Enter: the camera glides into the logo's eye,
// the video plays, the camera dives into the eye at its end and flies through the tunnel into
// the black hole. Lengths in seconds; the video sets its own. Change the pacing only here.
export const INTRO_TIMING = {
    zoom: 1.8,
    dive: 0.3,
    tunnel: 4.4,
} as const;

// Share of the tunnel after which the hub takes over, in the black hole's darkness.
export const INTRO_ARRIVE_AT = 0.97;

// The zoom eases in from rest (moving from the first frame, since the eye's scale compounds it)
// and is still moving when the video opens, so the two read as one move.
export const zoomProgressAt = (seconds: number) => {
    const t = Math.min(1, Math.max(0, seconds / INTRO_TIMING.zoom));
    return 2 * t * t - t * t * t;
};

// The dive keeps the speed the video's own push into the eye ends with, and gains on it:
// how many times larger the picture is, `seconds` into the dive.
export const diveScaleAt = (seconds: number) => Math.exp(5 * seconds + 14 * seconds * seconds);

// The tunnel's black cover fades in over the dive, as the pupil fills the screen; from there
// the camera leaves with the dive's speed and keeps gaining, pulled ever harder into the black
// hole (twice its starting speed by the end), `seconds` after the dive.
const TUNNEL_START_SPEED = 0.75;

export const tunnelProgressAt = (seconds: number) => {
    const t = Math.min(1, Math.max(0, seconds / INTRO_TIMING.tunnel));
    const travel = TUNNEL_START_SPEED * t + (1 - TUNNEL_START_SPEED) * t ** 3;
    return TUNNEL_COVER_UNTIL + (1 - TUNNEL_COVER_UNTIL) * travel;
};

export const diveCoverAt = (seconds: number) => TUNNEL_COVER_UNTIL * Math.min(1, Math.max(0, seconds / INTRO_TIMING.dive));
