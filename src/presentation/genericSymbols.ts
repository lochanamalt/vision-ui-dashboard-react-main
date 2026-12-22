// Generic line symbols drawn for the site, so none stands for any product. Shared where more than one part of the site
// draws the same idea.
import type { IconShape } from './iconShape';

export const LAPTOP_SYMBOL: IconShape = {
    path: 'M5 5h14a1 1 0 0 1 1 1v10H4V6a1 1 0 0 1 1-1zM2 19h20',
    isStroked: true,
};

export const SERVER_SYMBOL: IconShape = { path: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01', isStroked: true };

/** An arrow pointing onward, to the right. */
export const ARROW_SYMBOL: IconShape = { path: 'M5 12h14M13 6l6 6-6 6', isStroked: true };

/** A magnifier, for the site search. */
export const SEARCH_SYMBOL: IconShape = {
    path: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM15.5 15.5L20 20',
    isStroked: true,
};

/** An arrow pointing down onto a line, for downloading the CV. */
export const DOWNLOAD_SYMBOL: IconShape = { path: 'M12 4v11M7 10l5 5 5-5M5 20h14', isStroked: true };

/** An eye inside viewfinder corners. */
export const COMPUTER_VISION_SYMBOL: IconShape = {
    path:
        'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M6 12s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4zM12 10.5a1.5 1.5 0 1 0 ' +
        '0 3 1.5 1.5 0 1 0 0-3z',
    isStroked: true,
};

/** A sprout: two leaves on a stem rising from the soil line. */
export const SPROUT_SYMBOL: IconShape = {
    path: 'M12 20v-8M12 12c0-3.5-2.5-6-7-6 0 3.5 2.5 6 7 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5zM6 20h12',
    isStroked: true,
};

/** Connected nodes: a hub linked to three devices. */
export const IOT_SYMBOL: IconShape = {
    path:
        'M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4zM5 3a2 2 0 1 0 0 4 2 2 0 1 0 0-4zM19 3a2 2 0 1 0 0 4 2 2 0 1 0 0-4z' +
        'M12 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4zM6.5 6.5l4 4M17.5 6.5l-4 4M12 14v3',
    isStroked: true,
};
