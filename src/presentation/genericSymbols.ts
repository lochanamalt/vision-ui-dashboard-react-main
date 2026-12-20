// Generic line symbols drawn for the site, so none stands for any product. Shared where more than one part of the site
// draws the same idea.
import type { IconShape } from './iconShape';

export const LAPTOP_SYMBOL: IconShape = {
    path: 'M5 5h14a1 1 0 0 1 1 1v10H4V6a1 1 0 0 1 1-1zM2 19h20',
    isStroked: true,
};

export const SERVER_SYMBOL: IconShape = { path: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01', isStroked: true };

/** An eye inside viewfinder corners. */
export const COMPUTER_VISION_SYMBOL: IconShape = {
    path:
        'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M6 12s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4zM12 10.5a1.5 1.5 0 1 0 ' +
        '0 3 1.5 1.5 0 1 0 0-3z',
    isStroked: true,
};
