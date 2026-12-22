import { describe, expect, it } from 'vitest';
import { formatSkillCategoryAnchorId, skillCategories } from './skill';

describe('skillCategories', () => {
    // Written out, as links and search results point at these anchors: renaming a category must not change them.
    it('each have their own id, in the rail’s order', () => {
        expect(skillCategories.map(({ id }) => id)).toEqual([
            'machine-learning-data',
            'sensor-fusion-hardware',
            'programming-languages',
            'cloud-native',
            'version-controlling',
            'databases',
            'concepts',
            'licenses',
        ]);
    });
});

describe('formatSkillCategoryAnchorId', () => {
    it('anchors a category’s panel on the Skills page by its id', () => {
        expect(formatSkillCategoryAnchorId('cloud-native')).toBe('skills-cloud-native');
    });
});
