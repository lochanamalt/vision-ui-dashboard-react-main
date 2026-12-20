import { describe, expect, it } from 'vitest';
import { calculateRenderedWidths } from './imageWidths';

describe('calculateRenderedWidths', () => {
    it('renders an image for 1x, 1.5x and 2x screens', () => {
        expect(calculateRenderedWidths(320)).toEqual([320, 480, 640]);
    });
});
