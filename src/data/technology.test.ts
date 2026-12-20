import { describe, expect, it } from 'vitest';
import { skillCategories } from './skill';
import { TECHNOLOGY_CATEGORY } from './technology';

const skills = skillCategories.flatMap(({ skills: categorySkills }) => categorySkills);

// Each technology that is also a skill, paired with that skill as the Skills Section spells it.
const technologiesWithSkill = Object.keys(TECHNOLOGY_CATEGORY).flatMap((technology) => {
    const skill = skills.find((candidate) => candidate.toLowerCase() === technology.toLowerCase());
    return skill === undefined ? [] : [[technology, skill] as const];
});

describe('TECHNOLOGY_CATEGORY', () => {
    // A technology that is also a skill should read the same in a tech stack as it does in the Skills Section.
    it.each(technologiesWithSkill)('spells %s the way the Skills Section does', (technology, skill) => {
        expect(technology).toBe(skill);
    });
});
