import { describe, expect, it } from 'vitest';
import { orderTechStack } from './techStackOrder';

describe('orderTechStack', () => {
    it('groups languages, then libraries, databases, cloud platforms and tools', () => {
        expect(orderTechStack(['Bitbucket', 'Google Cloud', 'MySQL', 'Spring Boot', 'Java'])).toEqual([
            'Java',
            'Spring Boot',
            'MySQL',
            'Google Cloud',
            'Bitbucket',
        ]);
    });

    it('keeps the order the content gives technologies in the same category', () => {
        expect(orderTechStack(['Angular', 'TypeScript', 'Java', 'AWS Lambda', 'Auth0'])).toEqual([
            'TypeScript',
            'Java',
            'Angular',
            'AWS Lambda',
            'Auth0',
        ]);
    });

    it('leaves the tech stack it is given unchanged', () => {
        const technologies = ['Arduino', 'Python'] as const;

        orderTechStack(technologies);

        expect(technologies).toEqual(['Arduino', 'Python']);
    });
});
