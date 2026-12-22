import { REVEAL_ATTRIBUTE } from './contentReveal';
import { REDUCED_MOTION_QUERY } from '../util/constants';

// Kept out of contentReveal so the client scripts importing it do not carry this script's source in their bundle.

/** The inline <head> script that turns reveals on before the first paint, so content on screen can enter too. */
export const INITIAL_REVEAL_SCRIPT = `(() => {
    if (!matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches && 'IntersectionObserver' in window) {
        document.documentElement.setAttribute(${JSON.stringify(REVEAL_ATTRIBUTE.enabled)}, '');
    }
})();`;
