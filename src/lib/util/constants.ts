/**
 * The media query that matches when the visitor prefers reduced motion. Scripts that check the preference pass this to
 * `matchMedia`, and inline scripts get it written in. CSS cannot import it, so `global.css` spells out the same query.
 */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
