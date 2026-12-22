import { describe, expect, it } from 'vitest';
import { INITIAL_ANIMAL_SCRIPT, pickAnimal } from './notFoundAnimal';

/** Runs the inline script against a stand-in root element and random source, returning the root's data attributes. */
const runInitialAnimalScript = (random: number): Record<string, string> => {
    const root = { dataset: {} as Record<string, string> };
    new Function('document', 'Math', INITIAL_ANIMAL_SCRIPT)({ documentElement: root }, { random: () => random });
    return root.dataset;
};

describe('pickAnimal', () => {
    it('picks the cat for the lower half of random numbers', () => {
        expect(pickAnimal(0)).toBe('cat');
        expect(pickAnimal(0.4999)).toBe('cat');
    });

    it('picks the dog for the upper half of random numbers', () => {
        expect(pickAnimal(0.5)).toBe('dog');
        expect(pickAnimal(0.9999)).toBe('dog');
    });

    it('rejects a number outside the range Math.random returns', () => {
        expect(() => pickAnimal(-0.1)).toThrow(RangeError);
        expect(() => pickAnimal(1)).toThrow(RangeError);
        expect(() => pickAnimal(Number.NaN)).toThrow(RangeError);
    });
});

describe('INITIAL_ANIMAL_SCRIPT', () => {
    it('sets the picked animal on the root element', () => {
        expect(runInitialAnimalScript(0.2)).toEqual({ animal: 'cat' });
        expect(runInitialAnimalScript(0.7)).toEqual({ animal: 'dog' });
    });
});
