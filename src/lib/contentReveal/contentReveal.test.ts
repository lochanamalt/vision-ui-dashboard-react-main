import { describe, expect, it } from 'vitest';
import { calculateRevealDelay, REVEAL_STAGGER_CAP_MS, REVEAL_STAGGER_STEP_MS } from './contentReveal';

describe('calculateRevealDelay', () => {
    it('starts the first item at once', () => {
        expect(calculateRevealDelay(0)).toBe(0);
    });

    it('starts each item a step after the one before', () => {
        expect(calculateRevealDelay(1)).toBe(REVEAL_STAGGER_STEP_MS);
        expect(calculateRevealDelay(3)).toBe(3 * REVEAL_STAGGER_STEP_MS);
    });

    it('never waits longer than the cap, however many items enter together', () => {
        expect(calculateRevealDelay(Math.ceil(REVEAL_STAGGER_CAP_MS / REVEAL_STAGGER_STEP_MS))).toBe(
            REVEAL_STAGGER_CAP_MS,
        );
        expect(calculateRevealDelay(100)).toBe(REVEAL_STAGGER_CAP_MS);
    });

    it.each([-1, 1.5, Number.NaN])('rejects the position %s', (position) => {
        expect(() => calculateRevealDelay(position)).toThrow(RangeError);
    });
});
