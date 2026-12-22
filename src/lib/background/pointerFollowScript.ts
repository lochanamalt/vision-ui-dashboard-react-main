import { REDUCED_MOTION_QUERY } from '../util/constants';
import { readStoredValue } from '../util/storage';
import { parseSavedPointer, POINTER_STORAGE_KEY } from './pointerFollow';

// Kept out of pointerFollow so the client scripts importing it do not carry this script's source in their bundle.

/**
 * Source of the inline `<head>` script that starts the glow where it was heading when the last page in the tab closed,
 * before the first paint, so moving between Sections never throws it back to the start. With reduced motion it stays
 * at the start. It sets the start fractions `global.css` places the glow and the shadows from.
 */
export const INITIAL_POINTER_SCRIPT = `(() => {
    if (matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches) {
        return;
    }
    const parseSavedPointer = ${parseSavedPointer};
    const readStoredValue = ${readStoredValue};
    const fraction = parseSavedPointer(readStoredValue(() => sessionStorage, ${JSON.stringify(POINTER_STORAGE_KEY)}));
    if (fraction) {
        document.documentElement.style.setProperty('--pointer-start-x', String(fraction.x));
        document.documentElement.style.setProperty('--pointer-start-y', String(fraction.y));
    }
})();`;
