import { describe, expect, it } from 'vitest';
import { orderTechStack } from './techStackOrder';

describe('orderTechStack', () => {
    it('groups languages, then libraries, databases, cloud platforms and tools', () => {
        expect(orderTechStack(['Docker', 'AWS', 'PostgreSQL', 'FastAPI', 'Python'])).toEqual([
            'Python',
            'FastAPI',
            'PostgreSQL',
            'AWS',
            'Docker',
        ]);
    });

    it('keeps the order the content gives technologies in the same category', () => {
        expect(orderTechStack(['React', 'TypeScript', 'Ballerina', 'Choreo', 'Asgardeo'])).toEqual([
            'TypeScript',
            'Ballerina',
            'React',
            'Choreo',
            'Asgardeo',
        ]);
    });

    it('leaves the tech stack it is given unchanged', () => {
        const technologies = ['Docker', 'Python'] as const;

        orderTechStack(technologies);

        expect(technologies).toEqual(['Docker', 'Python']);
    });
});
