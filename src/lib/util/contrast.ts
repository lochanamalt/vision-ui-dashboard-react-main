// Colour contrast as WCAG 2 measures it (https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio). The numbers in the
// luminance formulas are WCAG's own and are kept as written there.

/** WCAG 1.4.11's minimum contrast for graphics, such as an icon, against what surrounds them. */
export const MIN_GRAPHIC_CONTRAST = 3;

const HEX_COLOR_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const LUMINANCE_OFFSET = 0.05;
const CHANNEL_MAX = 255;
/** Halvings of the lightness range; after this many the step is far below one hex digit. */
const LIGHTNESS_SEARCH_STEPS = 24;
/**
 * The luminance black and white stand out from equally. Backgrounds lighter than this take darker colours; darker ones
 * take lighter colours.
 */
const MID_LUMINANCE = 0.18;

type Rgb = readonly [red: number, green: number, blue: number];
type Hsl = readonly [hue: number, saturation: number, lightness: number];

/** Returns the contrast ratio between two `#rgb` or `#rrggbb` colours, from 1 (none) to 21 (black on white). */
export const calculateContrastRatio = (foreground: string, background: string): number => {
    const [lighter, darker] = [calculateRelativeLuminance(foreground), calculateRelativeLuminance(background)].sort(
        (first, second) => second - first,
    );
    return (lighter + LUMINANCE_OFFSET) / (darker + LUMINANCE_OFFSET);
};

/**
 * Returns the colour unchanged when it stands out at least 3:1 from the background. Otherwise returns the same hue
 * darkened (on a light background) or lightened (on a dark one) only as far as it takes to stand out 3:1, as `#rrggbb`.
 */
export const adjustToContrast = (color: string, background: string): string => {
    if (calculateContrastRatio(color, background) >= MIN_GRAPHIC_CONTRAST) {
        return color;
    }
    const [hue, saturation, lightness] = convertRgbToHsl(parseHexChannels(color));
    const isDarkening = calculateRelativeLuminance(background) > MID_LUMINANCE;
    const formatAtLightness = (candidate: number): string => formatHex(convertHslToRgb([hue, saturation, candidate]));

    // The lightness furthest from the original (black or white) always passes; close in on the nearest one that does.
    let passing = isDarkening ? 0 : 1;
    let failing = lightness;
    for (let step = 0; step < LIGHTNESS_SEARCH_STEPS; step++) {
        const middle = (passing + failing) / 2;
        if (calculateContrastRatio(formatAtLightness(middle), background) >= MIN_GRAPHIC_CONTRAST) {
            passing = middle;
        } else {
            failing = middle;
        }
    }
    return formatAtLightness(passing);
};

const calculateRelativeLuminance = (hexColor: string): number => {
    const [red, green, blue] = parseHexChannels(hexColor).map(linearizeChannel);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** Each channel of a hex colour, from 0 to 1. */
const parseHexChannels = (hexColor: string): Rgb => {
    const match = HEX_COLOR_PATTERN.exec(hexColor);
    if (!match) {
        throw new Error(`Expected a #rgb or #rrggbb colour, got "${hexColor}"`);
    }
    const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1];
    const [red, green, blue] = [0, 2, 4].map(
        (start) => Number.parseInt(digits.slice(start, start + 2), 16) / CHANNEL_MAX,
    );
    return [red, green, blue];
};

const formatHex = (rgb: Rgb): string =>
    `#${rgb
        .map((channel) =>
            Math.round(channel * CHANNEL_MAX)
                .toString(16)
                .padStart(2, '0'),
        )
        .join('')}`;

/** Undoes the sRGB gamma curve, so channels add up in proportion to the light they give off. */
const linearizeChannel = (channel: number): number =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/** Hue in turns (0 to 1), saturation and lightness from 0 to 1. */
const convertRgbToHsl = ([red, green, blue]: Rgb): Hsl => {
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const lightness = (max + min) / 2;
    const chroma = max - min;
    if (chroma === 0) {
        return [0, 0, lightness];
    }
    const saturation = chroma / (1 - Math.abs(2 * lightness - 1));
    const sextant =
        max === red
            ? ((green - blue) / chroma + 6) % 6
            : max === green
              ? (blue - red) / chroma + 2
              : (red - green) / chroma + 4;
    return [sextant / 6, saturation, lightness];
};

const convertHslToRgb = ([hue, saturation, lightness]: Hsl): Rgb => {
    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const convertChannel = (offset: number): number => {
        const position = (offset + hue * 12) % 12;
        return lightness - (chroma / 2) * Math.max(-1, Math.min(position - 3, 9 - position, 1));
    };
    return [convertChannel(0), convertChannel(8), convertChannel(4)];
};
