import { describe, expect, it } from 'vitest';
import { calculateRevealRadius } from './themeReveal';

const VIEWPORT = { width: 300, height: 400 };

describe('calculateRevealRadius', () => {
    it('reaches the opposite corner from a corner', () => {
        expect(calculateRevealRadius({ x: 0, y: 0 }, VIEWPORT)).toBe(500);
    });

    it('reaches the furthest corner from a point off center', () => {
        // The bottom-left corner is furthest from a point near the top right.
        expect(calculateRevealRadius({ x: 270, y: 0 }, VIEWPORT)).toBe(Math.ceil(Math.hypot(270, 400)));
    });

    it('reaches every corner equally from the center', () => {
        expect(calculateRevealRadius({ x: 150, y: 200 }, VIEWPORT)).toBe(250);
    });

    it('rounds up so the circle never stops short of a corner', () => {
        expect(calculateRevealRadius({ x: 0, y: 0 }, { width: 1, height: 1 })).toBe(2);
    });
});
