/** The animal the Not-found page shows in place of the missing content. */
export type Animal = 'cat' | 'dog';

/**
 * Returns the animal for a random number from `Math.random`: the cat for the lower half, the dog for the upper. It is
 * embedded in the inline script below, so it must not reference anything outside itself.
 *
 * @param random A number from 0 (inclusive) to 1 (exclusive).
 */
export const pickAnimal = (random: number): Animal => {
    if (!(random >= 0 && random < 1)) {
        throw new RangeError(`A random number must be from 0 up to but not including 1, not ${random}.`);
    }
    // Declared in here rather than beside it, as the function is copied into the inline script on its own.
    const CAT_SHARE = 0.5;
    return random < CAT_SHARE ? 'cat' : 'dog';
};

/**
 * Source of the inline `<head>` script that sets `data-animal` on the root element before first paint, so the
 * Not-found page never flashes the other animal. Without it, the page's CSS shows the cat.
 */
export const INITIAL_ANIMAL_SCRIPT = `(() => {
    const pickAnimal = ${pickAnimal};
    document.documentElement.dataset.animal = pickAnimal(Math.random());
})();`;
