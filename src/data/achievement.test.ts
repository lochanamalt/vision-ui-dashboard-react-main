import { describe, expect, it } from 'vitest';
import { achievements } from './achievement';

describe('achievements', () => {
    it('each have their own anchor', () => {
        const ids = achievements.map(({ id }) => id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it('list the awards and competition results newest first, then the certifications', () => {
        expect(achievements.map(({ id }) => id)).toEqual([
            'ae50-2026',
            'three-minute-thesis-2026',
            'ai-use-case-showdown-2025',
            'digital-agathon-2025',
            'gke-architecting',
            'ml-on-google-cloud',
            'dip-in-devops',
            'cryptography',
        ]);
    });
});
