import { describe, expect, it } from 'vitest';
import { requireElement } from './requireElement';

describe('requireElement', () => {
    it('returns the element when the markup has it', () => {
        const element = {} as Element;

        expect(requireElement(element, 'Tag filter', 'its count')).toBe(element);
    });

    it('names the owner and what it is missing when the markup lacks it', () => {
        expect(() => requireElement(null, 'Tag filter', 'its count')).toThrow('Tag filter is missing its count.');
    });
});
