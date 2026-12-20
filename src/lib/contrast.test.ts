import { describe, expect, it } from 'vitest';
import { adjustToContrast, calculateContrastRatio } from './contrast';

describe('calculateContrastRatio', () => {
    it('rates black on white at the maximum, 21:1', () => {
        expect(calculateContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 2);
    });

    it('rates a colour against itself at the minimum, 1:1', () => {
        expect(calculateContrastRatio('#0f766e', '#0f766e')).toBeCloseTo(1, 2);
    });

    it('gives the same ratio whichever colour is the background', () => {
        expect(calculateContrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
        expect(calculateContrastRatio('#ffffff', '#777777')).toBeCloseTo(4.48, 2);
    });

    it('reads three-digit and upper-case hex colours', () => {
        expect(calculateContrastRatio('#FFF', '#000')).toBeCloseTo(21, 2);
    });

    it('rejects a colour that is not hex', () => {
        expect(() => calculateContrastRatio('teal', '#ffffff')).toThrow('teal');
    });
});

describe('adjustToContrast', () => {
    const WHITE = '#ffffff';
    const NEAR_BLACK = '#121c1c';

    it('keeps a colour that already stands out at least 3:1 from the background', () => {
        expect(adjustToContrast('#e34f26', WHITE)).toBe('#e34f26');
    });

    it('darkens a pale colour on white, such as JavaScript yellow, until it stands out 3:1', () => {
        const adjusted = adjustToContrast('#f7df1e', WHITE);

        expect(calculateContrastRatio(adjusted, WHITE)).toBeGreaterThanOrEqual(3);
        expect(calculateContrastRatio(adjusted, WHITE)).toBeLessThan(3.2);
    });

    it('lightens a dark colour on near-black, such as Pandas navy, until it stands out 3:1', () => {
        const adjusted = adjustToContrast('#150458', NEAR_BLACK);

        expect(calculateContrastRatio(adjusted, NEAR_BLACK)).toBeGreaterThanOrEqual(3);
        expect(calculateContrastRatio(adjusted, NEAR_BLACK)).toBeLessThan(3.2);
    });

    it('keeps the hue, so a darkened pure yellow is still pure yellow: equal red and green, no blue', () => {
        const [red, green, blue] = adjustToContrast('#ffff00', WHITE)
            .slice(1)
            .match(/../g)!
            .map((channel) => Number.parseInt(channel, 16));

        expect(red).toBeLessThan(255);
        expect(green).toBe(red);
        expect(blue).toBe(0);
    });
});
